"use client";

import React, { useEffect, useRef, useImperativeHandle, forwardRef } from "react";
import { onFrame } from "@/lib/frame";
import { Renderer, Camera, Program, Mesh, Triangle } from "ogl";

export interface OglTransitionRef {
  setProgress: (p: number) => void;
}

const vertex = `
  attribute vec2 position;
  attribute vec2 uv;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

const fragment = `
  precision highp float;
  varying vec2 vUv;
  uniform float uProgress;
  uniform float uTime;
  uniform vec2 uResolution;

  // Simplex 2D noise
  vec3 permute(vec3 x) { return mod(((x*34.0)+1.0)*x, 289.0); }
  float snoise(vec2 v){
    const vec4 C = vec4(0.211324865405187, 0.366025403784439,
             -0.577350269189626, 0.024390243902439);
    vec2 i  = floor(v + dot(v, C.yy) );
    vec2 x0 = v -   i + dot(i, C.xx);
    vec2 i1;
    i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod(i, 289.0);
    vec3 p = permute( permute( i.y + vec3(0.0, i1.y, 1.0 ))
    + i.x + vec3(0.0, i1.x, 1.0 ));
    vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy),
      dot(x12.zw,x12.zw)), 0.0);
    m = m*m ;
    m = m*m ;
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * ( a0*a0 + h*h );
    vec3 g;
    g.x  = a0.x  * x0.x  + h.x  * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    vec2 shift = vec2(100.0);
    for (int i = 0; i < 4; ++i) {
      v += a * snoise(p);
      p = p * 2.05 + shift;
      a *= 0.5;
    }
    return v;
  }

  void main() {
      vec2 aspect = vec2(uResolution.x / uResolution.y, 1.0);
      vec2 uv = vUv * aspect;

      // Patchy, blotchy paper burn across the screen (multiple irregular spots ignite & merge)
      float blotch = fbm(uv * 1.45 + vec2(3.1, 1.7)) * 0.5 + 0.5;
      float baseWave = fbm(uv * 3.0 + vec2(uTime * 0.14, -uTime * 0.35));
      float crinkle = 1.0 - abs(snoise(uv * 8.5 + vec2(-uTime * 0.18, -uTime * 0.6)));
      float detail = (baseWave * 0.5 + 0.5) * 0.72 + crinkle * 0.28;

      float dissolveValue = blotch * 0.62 + detail * 0.38;
      // Calibrated to actual FBM [0.25..0.75] range so the entire duration visibly burns
      float threshold = mix(0.22, 0.82, uProgress);

      // Tight, sharp burning edge instead of wide blurry fade
      float alpha = smoothstep(threshold, threshold + 0.075, dissolveValue);
      float emberRim = smoothstep(threshold - 0.03, threshold + 0.015, dissolveValue)
                     - smoothstep(threshold + 0.015, threshold + 0.08, dissolveValue);

      vec3 baseColor = vec3(0.04, 0.04, 0.05);
      float heatFlicker = 0.85 + 0.55 * snoise(uv * 8.0 - vec2(0.0, uTime * 2.2));
      vec3 edgeColor = mix(
        vec3(0.95, 0.28, 0.02),
        vec3(1.0, 0.56, 0.08),
        clamp(emberRim * 1.4, 0.0, 1.0)
      ) * heatFlicker;

      vec3 finalColor = mix(baseColor, edgeColor, clamp(emberRim, 0.0, 1.0));

      // Rising orange ember sparks along the burning frontier
      float burnActive = smoothstep(0.02, 0.12, uProgress) * (1.0 - smoothstep(0.88, 0.99, uProgress));
      float ashZone = exp(-pow((dissolveValue - threshold) / 0.12, 2.0)) * burnActive;
      vec2 ashUv = uv * vec2(22.0, 18.0) + vec2(sin(uTime * 1.8 + uv.y * 8.0) * 0.6, -uTime * 2.6);
      float emberSpark = smoothstep(0.76, 0.92, snoise(ashUv * 1.35 + 7.3)) * ashZone;
      finalColor += vec3(1.0, 0.50, 0.08) * emberSpark * 1.1;

      if (uProgress < 0.01) {
          alpha = 1.0;
          finalColor = baseColor;
      }

      gl_FragColor = vec4(finalColor * alpha, alpha);
  }
`;

export interface OglTransitionOverlayProps {
  className?: string;
}

export const OglTransitionOverlay = forwardRef<OglTransitionRef, OglTransitionOverlayProps>(
  (_props, ref) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const rendererRef = useRef<Renderer | null>(null);
    const programRef = useRef<Program | null>(null);

    const currentProgress = useRef<number>(0);

    useImperativeHandle(ref, () => ({
      setProgress: (p: number) => {
        currentProgress.current = p;
        if (programRef.current) {
          programRef.current.uniforms.uProgress.value = p;
        }
      },
    }));

    useEffect(() => {
      if (!containerRef.current) return;

      // Initialize OGL Renderer with alpha enabled
      const renderer = new Renderer({
        alpha: true,
        premultipliedAlpha: true,
        dpr: Math.min(window.devicePixelRatio, 2),
      });
      const gl = renderer.gl;
      containerRef.current.appendChild(gl.canvas);
      rendererRef.current = renderer;

      const camera = new Camera(gl);
      camera.position.z = 1;

      // A single triangle that covers the full screen
      const geometry = new Triangle(gl);

      const program = new Program(gl, {
        vertex,
        fragment,
        uniforms: {
          uTime: { value: 0 },
          uProgress: { value: currentProgress.current }, // Initialize with the correct value
          uResolution: { value: [gl.canvas.width, gl.canvas.height] },
        },
        transparent: true,
        depthTest: false,
        depthWrite: false,
      });
      programRef.current = program;

      const mesh = new Mesh(gl, { geometry, program });

      // Handle Resize
      const resize = () => {
        renderer.setSize(window.innerWidth, window.innerHeight);
        if (programRef.current) {
          programRef.current.uniforms.uResolution.value = [gl.canvas.width, gl.canvas.height];
        }
      };
      window.addEventListener("resize", resize, false);
      resize();

      // At progress 0 the shader discards every pixel, so once the canvas has
      // been cleared there is nothing to draw until the next transition
      let idleDrawn = false;
      const stop = onFrame((time) => {
        const idle = currentProgress.current < 0.01;
        if (idle && idleDrawn) return;
        idleDrawn = idle;
        if (programRef.current) programRef.current.uniforms.uTime.value = time;
        renderer.render({ scene: mesh, camera });
      });

      return () => {
        window.removeEventListener("resize", resize);
        stop();
        if (gl.canvas && gl.canvas.parentNode) {
          gl.canvas.parentNode.removeChild(gl.canvas);
        }
      };
    }, []);

    return <div ref={containerRef} className="fixed inset-0 pointer-events-none z-[9999]" />;
  }
);

OglTransitionOverlay.displayName = "OglTransitionOverlay";

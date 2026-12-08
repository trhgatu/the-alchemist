"use client";

import { useEffect, useRef } from "react";
import { Mesh, Program, Renderer, Texture, Triangle } from "ogl";
import { reducedMotion } from "@/lib/quality";
import type { FlexCarouselRect } from "./FlexCarousel";

const VERTEX = `#version 300 es
in vec2 position;
in vec2 uv;
out vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const FRAGMENT = `#version 300 es
precision highp float;

uniform sampler2D uTex;
uniform vec2 uImageSize;
uniform vec2 uRes;        // viewport drawing-buffer px
uniform vec4 uBox;        // x, y, w, h in drawing-buffer px (origin top-left)
uniform vec4 uSlot;       // x, y, w, h in drawing-buffer px (origin top-left)
uniform float uHasSlot;
uniform float uExpand;    // 0 = carousel card, 1 = full mist-framed modal
uniform float uAlpha;
uniform float uTime;
uniform float uReady;
uniform float uDpr;

in vec2 vUv;
out vec4 fragColor;

vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i  = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289(i);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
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

float sdRoundedBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + vec2(r);
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}

vec2 getCoverUv(vec2 uv, vec2 imgSize, vec2 targetSize) {
  vec2 ratio = vec2(
    min((targetSize.x / max(targetSize.y, 1.0)) / (imgSize.x / max(imgSize.y, 1.0)), 1.0),
    min((targetSize.y / max(targetSize.x, 1.0)) / (imgSize.y / max(imgSize.x, 1.0)), 1.0)
  );
  return uv * ratio + (1.0 - ratio) * vec2(0.5, 1.0);
}

void main() {
  // Top-left pixel coordinates in drawing-buffer px
  vec2 frag = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);

  vec2 boxCenter = uBox.xy + uBox.zw * 0.5;
  float boxH = max(uBox.w, 1.0);
  vec2 boxUv = (frag - uBox.xy) / max(uBox.zw, vec2(1.0));

  float smoke1 = fbm(boxUv * vec2(2.6, 2.2) + vec2(uTime * 0.05, -uTime * 0.08));
  float smoke2 = fbm(boxUv * vec2(5.4, 4.6) + vec2(-uTime * 0.09, uTime * 0.12) + smoke1 * 0.4);

  // Outer MistFrame SDF for the entire modal sheet
  vec2 mistDisplace = vec2(smoke1, smoke2) * mix(0.055, 0.028, uExpand);
  vec2 boxP = (frag - boxCenter) / boxH + mistDisplace * vec2(uBox.z / boxH, 1.0);
  vec2 boxHalf = (uBox.zw * 0.5 / boxH) * mix(0.92, 0.985, uExpand);
  float boxDist = sdRoundedBox(boxP, boxHalf, 0.032);

  float boxAlpha = smoothstep(0.015, -0.032, boxDist) * uAlpha;
  if (boxAlpha <= 0.001) {
    fragColor = vec4(0.0);
    return;
  }

  // Deep forge-slate interior of the expanded mist sheet
  vec3 sheetColor = vec3(0.031, 0.035, 0.055);
  float internalSmoke = smoke1 * 0.5 + smoke2 * 0.5;
  sheetColor += vec3(internalSmoke) * 0.035;

  // Cover image rect morphs from full MistFrame box (uExpand=0) to uSlot (uExpand=1)
  vec4 imgRect = mix(uBox, uSlot, uExpand * uHasSlot);
  vec2 imgCenter = imgRect.xy + imgRect.zw * 0.5;
  float imgH = max(imgRect.w, 1.0);
  vec2 imgLocal = (frag - imgRect.xy) / max(imgRect.zw, vec2(1.0));
  vec2 imgGlUv = vec2(imgLocal.x, 1.0 - imgLocal.y);
  vec2 coverUv = getCoverUv(imgGlUv, uImageSize, imgRect.zw);
  vec4 texel = texture(uTex, clamp(coverUv, 0.001, 0.999));
  vec3 imgColor = mix(vec3(0.10, 0.09, 0.08), texel.rgb, texel.a * uReady);
  imgColor += vec3(internalSmoke) * 0.045;

  // Cover image morphs from MistFrame card (uExpand=0) to a clean crisp frame inside the modal (uExpand=1)
  vec2 imgP = (frag - imgCenter) / imgH + vec2(smoke1, smoke2) * 0.055 * (1.0 - uExpand);
  vec2 imgHalf = (imgRect.zw * 0.5 / imgH) * mix(0.92, 1.0, uExpand);
  float imgDist = sdRoundedBox(imgP, imgHalf, mix(0.032, 0.008, uExpand));
  float imgMask = smoothstep(mix(0.015, 0.004, uExpand), mix(-0.032, -0.004, uExpand), imgDist)
    * mix(1.0, uHasSlot, smoothstep(0.2, 0.8, uExpand));

  vec3 color = mix(sheetColor, imgColor, imgMask);

  // Luminous warm parchment mist rim around the outer modal MistFrame only
  vec3 mistColor = vec3(0.95, 0.89, 0.78);
  float rim = exp(-pow((boxDist + 0.006) * 42.0, 2.0)) * mix(0.42, 0.34, uExpand);
  color += mistColor * rim;

  fragColor = vec4(color * boxAlpha, boxAlpha);
}
`;

export interface ModalMistPortalProps {
  src: string;
  originRect: FlexCarouselRect | null;
  panelRef: React.RefObject<HTMLDivElement | null>;
  slotRef: React.RefObject<HTMLDivElement | null>;
  expandRef: React.MutableRefObject<{ value: number; alpha: number }>;
}

export function ModalMistPortal({
  src,
  originRect,
  panelRef,
  slotRef,
  expandRef,
}: ModalMistPortalProps) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const renderer = new Renderer({
      alpha: true,
      premultipliedAlpha: true,
      antialias: true,
      dpr: Math.min(window.devicePixelRatio || 1, 2),
      powerPreference: "high-performance",
    });
    const gl = renderer.gl;
    const canvas = gl.canvas as HTMLCanvasElement;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    host.appendChild(canvas);

    const texture = new Texture(gl, {
      generateMipmaps: false,
      minFilter: gl.LINEAR,
      magFilter: gl.LINEAR,
      wrapS: gl.CLAMP_TO_EDGE,
      wrapT: gl.CLAMP_TO_EDGE,
    });

    const program = new Program(gl, {
      vertex: VERTEX,
      fragment: FRAGMENT,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uTex: { value: texture },
        uImageSize: { value: [16, 9] },
        uRes: { value: [1, 1] },
        uBox: { value: [0, 0, 1, 1] },
        uSlot: { value: [0, 0, 1, 1] },
        uHasSlot: { value: 0 },
        uExpand: { value: 0 },
        uAlpha: { value: 1 },
        uTime: { value: 0 },
        uReady: { value: 0 },
        uDpr: { value: 1 },
      },
    });
    program.setBlendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });

    let alive = true;
    if (src) {
      const img = new window.Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        if (!alive) return;
        texture.image = img;
        texture.needsUpdate = true;
        program.uniforms.uImageSize.value = [img.naturalWidth || 16, img.naturalHeight || 9];
        program.uniforms.uReady.value = 1;
      };
      img.src = src;
    }

    const resize = () => {
      const w = Math.max(window.innerWidth, 1);
      const h = Math.max(window.innerHeight, 1);
      renderer.setSize(w, h);
      program.uniforms.uRes.value = [gl.drawingBufferWidth, gl.drawingBufferHeight];
      program.uniforms.uDpr.value = renderer.dpr;
    };
    resize();
    window.addEventListener("resize", resize);

    let raf = 0;
    const render = (now: number) => {
      if (!alive) return;
      const dpr = renderer.dpr;
      const expand = expandRef.current.value;
      const alpha = expandRef.current.alpha;

      const panelEl = panelRef.current;
      const panelRect = panelEl?.getBoundingClientRect();
      const pad = window.innerWidth < 640 ? 10 : 26;
      const targetBox = panelRect
        ? {
            left: panelRect.left - pad,
            top: panelRect.top - pad,
            width: panelRect.width + pad * 2,
            height: panelRect.height + pad * 2,
          }
        : {
            left: window.innerWidth * 0.1,
            top: window.innerHeight * 0.08,
            width: window.innerWidth * 0.8,
            height: window.innerHeight * 0.84,
          };

      const fromBox = originRect ?? {
        left: targetBox.left + targetBox.width * 0.04,
        top: targetBox.top + targetBox.height * 0.04,
        width: targetBox.width * 0.92,
        height: targetBox.height * 0.92,
      };

      const bx = (fromBox.left + (targetBox.left - fromBox.left) * expand) * dpr;
      const by = (fromBox.top + (targetBox.top - fromBox.top) * expand) * dpr;
      const bw = (fromBox.width + (targetBox.width - fromBox.width) * expand) * dpr;
      const bh = (fromBox.height + (targetBox.height - fromBox.height) * expand) * dpr;
      program.uniforms.uBox.value = [bx, by, bw, bh];

      const slotRect = slotRef.current?.getBoundingClientRect();
      if (slotRect && slotRect.width > 0 && slotRect.height > 0) {
        program.uniforms.uSlot.value = [
          slotRect.left * dpr,
          slotRect.top * dpr,
          slotRect.width * dpr,
          slotRect.height * dpr,
        ];
        program.uniforms.uHasSlot.value = 1;
      } else {
        program.uniforms.uHasSlot.value = 0;
      }

      program.uniforms.uExpand.value = expand;
      program.uniforms.uAlpha.value = alpha;
      program.uniforms.uTime.value = reducedMotion() ? 0 : now * 0.001;

      renderer.render({ scene: mesh });
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove();
    };
  }, [src, originRect, panelRef, slotRef, expandRef]);

  return <div ref={hostRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-0" />;
}

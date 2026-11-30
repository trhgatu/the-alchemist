"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Mesh, Program, Renderer, Texture, Triangle } from "ogl";
import { useAppStore } from "@/hooks/useAppStore";
import { useProgressLoader } from "@/hooks/useProgressLoader";
import { ScenePhase } from "@/constants/ScenePhase";
import { getLenis } from "@/lib/lenis";
import { onFrame } from "@/lib/frame";
import { getQuality, reducedMotion } from "@/lib/quality";

const VERTEX = /* glsl */ `#version 300 es
in vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }
`;

const FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
uniform sampler2D uMask;
uniform vec2 uRes;
uniform float uTime;
uniform float uFireAlpha;
uniform float uProgress;
out vec4 outColor;

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * .1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float noise(vec2 x) {
  vec2 i = floor(x), f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1, 0)), f.x),
    mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x),
    f.y
  );
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = p * 2.03 + 11.0;
    a *= 0.5;
  }
  return v;
}

vec3 fireRamp(float h) {
  vec3 c = mix(vec3(0.23, 0.06, 0.01), vec3(0.71, 0.25, 0.04), smoothstep(0.0, 0.4, h));
  c = mix(c, vec3(0.91, 0.44, 0.07), smoothstep(0.35, 0.65, h));
  c = mix(c, vec3(1.0, 0.77, 0.36), smoothstep(0.6, 0.85, h));
  return mix(c, vec3(1.0, 0.95, 0.76), smoothstep(0.85, 1.0, h));
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 uv = frag / uRes;

  // Same letter mask and fire-inside-strokes shader as WashiPortal
  float d = texture(uMask, uv).r;
  float w = max(fwidth(d) * 0.75, 1e-4);
  float letter = smoothstep(0.5 - w, 0.5 + w, d);

  vec2 fp = frag / uRes.y * 3.2;
  fp.y -= uTime * 0.55;
  float n = fbm(fp + vec2(0.0, fbm(fp * 0.6 + uTime * 0.15)));
  float heat = clamp(n * 1.25 - (uv.y - 0.5) * 0.9 + 0.05, 0.0, 1.0);
  vec3 fire = fireRamp(heat);

  // Patchy, organic paper burn: large irregular blotches + ragged fiber edges,
  // with only a gentle bias toward the center so multiple patches ignite and merge
  vec2 aspect = vec2(uRes.x / uRes.y, 1.0);
  vec2 auv = uv * aspect;
  float blotch = fbm(auv * 1.45 + vec2(3.1, 1.7));
  float warp = fbm(auv * 3.2 + blotch * 1.6 + vec2(uTime * 0.04, -uTime * 0.03));
  float fiber = fbm(auv * 8.5 + warp * 2.0);
  float dist = distance(uv, vec2(0.5));

  float burnField = blotch * 0.56 + warp * 0.24 + fiber * 0.12 + dist * 0.26;
  float threshold = mix(0.12, 0.96, uProgress);

  float alpha = smoothstep(threshold, threshold + 0.07, burnField);
  float ember = smoothstep(threshold - 0.03, threshold + 0.02, burnField)
              - smoothstep(threshold + 0.02, threshold + 0.08, burnField);
  float charRim = smoothstep(threshold + 0.05, threshold + 0.11, burnField)
                - smoothstep(threshold + 0.11, threshold + 0.18, burnField);

  vec3 baseColor = vec3(0.04, 0.04, 0.05);
  vec3 charColor = vec3(0.09, 0.035, 0.012);
  vec3 emberColor = vec3(1.0, 0.52, 0.08) * (1.35 + noise(auv * 18.0 + uTime * 2.5) * 0.65);

  vec3 bg = mix(baseColor, charColor, charRim * 0.9);
  bg = mix(bg, emberColor, clamp(ember * 1.4, 0.0, 1.0));

  if (uProgress < 0.005) {
    alpha = 1.0;
    bg = baseColor;
  }

  // Keep the fire burning inside the letters wherever the dark sheet hasn't
  // burned away yet; as alpha drops to 0, WashiPortal's identical fire
  // underneath takes over seamlessly with no black fade.
  float fireVisible = letter * uFireAlpha;
  vec3 col = mix(bg, fire, fireVisible);

  outColor = vec4(col, alpha);
}
`;

const FONT_VW = 0.22;

function drawMask(canvas: HTMLCanvasElement, w: number, h: number, dpr: number) {
  const fontFamily =
    getComputedStyle(document.documentElement).getPropertyValue("--font-kings").trim() || "serif";
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  const size = (w / dpr) * FONT_VW * dpr;
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, w, h);
  ctx.font = `bold ${size}px ${fontFamily}`;
  if ("letterSpacing" in ctx) {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing =
      `${-0.025 * size}px`;
  }
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  const m = ctx.measureText("trhgatu");
  const y = h / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
  ctx.filter = `blur(${Math.max(1, size * 0.004)}px)`;
  ctx.fillStyle = "#fff";
  ctx.fillText("trhgatu", w / 2, y);
}

export default function LoaderWithOverlay() {
  const [ready, setReady] = useState(false);
  useProgressLoader(() => setReady(true));

  const { setScenePhase } = useAppStore();
  const hostRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({ fireAlpha: 0, progress: 0 });
  const startedRef = useRef(false);

  // Persistence Check
  const [shouldRender, setShouldRender] = useState(true);

  useEffect(() => {
    const visited = sessionStorage.getItem("forge_visited");
    if (visited) {
      setShouldRender(false);
    }
  }, []);

  useEffect(() => {
    if (!shouldRender) return;

    document.body.style.overflow = "hidden";
    getLenis()?.stop();

    return () => {
      document.body.style.overflow = "";
      getLenis()?.start();
    };
  }, [shouldRender]);

  useEffect(() => {
    const host = hostRef.current;
    if (!shouldRender || !host) return;

    const dpr = getQuality() === "low" ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    const still = reducedMotion();
    const renderer = new Renderer({ alpha: true, premultipliedAlpha: false, dpr, webgl: 2 });
    const gl = renderer.gl;
    const canvas = gl.canvas as HTMLCanvasElement;
    canvas.className = "absolute inset-0 h-full w-full";
    host.appendChild(canvas);

    const maskCanvas = document.createElement("canvas");
    const mask = new Texture(gl, { generateMipmaps: false });

    const program = new Program(gl, {
      vertex: VERTEX,
      fragment: FRAGMENT,
      uniforms: {
        uMask: { value: mask },
        uRes: { value: [1, 1] },
        uTime: { value: 0 },
        uFireAlpha: { value: 0 },
        uProgress: { value: 0 },
      },
      transparent: true,
      depthTest: false,
    });
    const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });

    let alive = true;
    const rebuildMask = () => {
      drawMask(maskCanvas, gl.canvas.width, gl.canvas.height, dpr);
      mask.image = maskCanvas;
      mask.needsUpdate = true;
    };
    const resize = () => {
      const w = host.offsetWidth;
      const h = host.offsetHeight;
      if (!w || !h) return;
      renderer.setSize(w, h);
      program.uniforms.uRes.value = [gl.canvas.width, gl.canvas.height];
      rebuildMask();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    document.fonts.ready.then(() => alive && resize());

    const stop = onFrame((time) => {
      program.uniforms.uFireAlpha.value = stateRef.current.fireAlpha;
      program.uniforms.uProgress.value = stateRef.current.progress;
      program.uniforms.uTime.value = still ? 3 : time;
      renderer.render({ scene: mesh });
    });

    const intro = gsap.to(stateRef.current, {
      fireAlpha: 1,
      duration: 1.0,
      ease: "power2.out",
    });

    return () => {
      alive = false;
      intro.kill();
      stop();
      ro.disconnect();
      if (canvas.parentElement === host) host.removeChild(canvas);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [shouldRender]);

  useEffect(() => {
    if (!shouldRender || !ready || startedRef.current) return;
    startedRef.current = true;

    setScenePhase(ScenePhase.MODEL_ENTRY);

    const tl = gsap.timeline({
      onComplete: () => {
        document.cookie = "forge_visited=true; path=/; max-age=31536000";
        sessionStorage.setItem("forge_visited", "true");
        document.body.style.overflow = "";
        getLenis()?.start();
        setScenePhase(ScenePhase.DONE);
        setShouldRender(false);
      },
    });

    tl.call(
      () => {
        setScenePhase(ScenePhase.OVERLAY_ANIMATION);
      },
      [],
      0.2
    );

    tl.to(
      stateRef.current,
      {
        progress: 1.0,
        duration: 4.5,
        ease: "sine.inOut",
      },
      0.5
    );

    return () => {
      tl.kill();
    };
  }, [ready, setScenePhase, shouldRender]);

  if (!shouldRender) return null;

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="fixed inset-0 z-[9999] pointer-events-auto overscroll-none select-none"
    />
  );
}

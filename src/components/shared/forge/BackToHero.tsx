"use client";

import { useEffect, useRef, useState } from "react";
import { Mesh, Program, Renderer, Triangle } from "ogl";
import { useMotionValueEvent, useScroll } from "motion/react";
import { useLang } from "@/hooks/useLang";
import { getQuality, reducedMotion } from "@/lib/quality";
import { cn } from "@/lib/utils";

const VERTEX = /* glsl */ `#version 300 es
in vec2 position;
in vec2 uv;
out vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

// Ported directly from FlameStars: living teardrop flame that ignites from an ember,
// sways, flares on hover, and bends subtly with cursor wind.
const FRAGMENT = /* glsl */ `#version 300 es
precision highp float;

uniform float uTime;
uniform float uSparkTime;
uniform float uFire;
uniform float uWind;

in vec2 vUv;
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
  vec2 q = vec2((vUv.x - 0.5) * 1.8, vUv.y * 2.1 - 0.25);
  float t = uTime;

  float scale = mix(0.08, 1.08, smoothstep(0.0, 1.18, uFire));
  vec2 g = q / max(scale, 0.05);
  if (g.y < -0.35 || g.y > 2.0 || abs(g.x) > 0.9) {
    outColor = vec4(0.0);
    return;
  }
  float y = max(g.y, 0.0);

  vec2 sw = vec2(g.y * 1.3 - t * 1.6, 3.7);
  float sway = (noise(sw) * 0.67 + noise(sw * 2.03 + 11.0) * 0.33 - 0.5) * 0.52 * y;
  sway += uWind * y * y * 0.32;
  vec2 p = vec2(g.x - sway, g.y);

  float n = fbm(vec2(p.x * 5.0 + 3.7, p.y * 2.0 - t * 2.6));
  float width = 0.44 * pow(1.0 - smoothstep(0.0, 1.65, y), 0.75) * smoothstep(-0.35, 0.15, g.y);
  float f = width - abs(p.x) + (n - 0.5) * (0.22 + 0.4 * y);
  float body = smoothstep(0.0, 0.24, f) * (1.0 - smoothstep(1.35, 1.85, g.y));

  float strands = fbm(vec2(p.x * 8.0 + 3.7, p.y * 1.6 - t * 3.2));
  float h = body * mix(0.46, 1.1, strands * strands * 2.0);
  float core = smoothstep(0.48, 0.0, length(vec2(g.x * 1.2, g.y - 0.22)));
  h = clamp(h + core * 0.42 * uFire, 0.0, 1.0);

  float spark = 0.0;
  float hoverBoost = smoothstep(0.74, 1.12, uFire);
  for (int i = 0; i < 7; i++) {
    float fi = float(i);
    float age = fract(uSparkTime * 0.6 + fi * 0.143);
    vec2 sp = vec2(
      sin(fi * 5.1 + uSparkTime * 2.4) * (0.18 + 0.12 * hoverBoost) + uWind * age * 0.3,
      0.3 + age * (1.55 + 0.25 * hoverBoost)
    );
    // Slightly elongated vertical ember streak so flying sparks read clearly
    float d = length((g - sp) * vec2(1.35, 0.68));
    float life = 1.0 - smoothstep(0.55, 1.0, age);
    float activeMask = i < 3 ? 1.0 : hoverBoost;
    spark += smoothstep(0.075, 0.0, d) * life * uFire * activeMask;
  }

  float ignite = smoothstep(0.0, 0.18, uFire);
  float alpha = clamp(smoothstep(0.04, 0.42, h) + spark, 0.0, 1.0) * ignite;
  vec3 col = fireRamp(clamp(h + spark * 0.6, 0.0, 1.0));
  outColor = vec4(col * alpha, alpha);
}
`;

/**
 * Floating living flame in the bottom-right corner that ignites gradually from an ember
 * once the user scrolls past Hero, and triggers the paper-burn transition back to top.
 */
export function BackToHero() {
  const lang = useLang();
  const { scrollY } = useScroll();
  const [visible, setVisible] = useState(false);

  const canvasHostRef = useRef<HTMLDivElement>(null);
  const visibleRef = useRef(false);
  const hoverRef = useRef(false);
  const windTargetRef = useRef(0);

  useMotionValueEvent(scrollY, "change", (latest) => {
    const next = latest > (typeof window !== "undefined" ? window.innerHeight * 0.65 : 500);
    visibleRef.current = next;
    setVisible(next);
  });

  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    const dpr = getQuality() === "low" ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    const still = reducedMotion();
    const renderer = new Renderer({
      alpha: true,
      premultipliedAlpha: true,
      antialias: true,
      dpr,
    });
    const gl = renderer.gl;
    const canvas = gl.canvas as HTMLCanvasElement;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    host.appendChild(canvas);

    const program = new Program(gl, {
      vertex: VERTEX,
      fragment: FRAGMENT,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uSparkTime: { value: 0 },
        uFire: { value: 0 },
        uWind: { value: 0 },
      },
    });
    program.setBlendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });

    const resize = () => {
      renderer.setSize(Math.max(host.clientWidth, 1), Math.max(host.clientHeight, 1));
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(host);

    let alive = true;
    let raf = 0;
    let fire = 0;
    let wind = 0;
    let speed = 1;
    let sparkSpeed = 1;
    let simTime = 0;
    let sparkTime = 0;
    let lastNow = performance.now();

    const render = (now: number) => {
      if (!alive) return;
      const dt = Math.min(Math.max((now - lastNow) / 1000, 0), 0.05);
      lastNow = now;

      const fireTarget = !visibleRef.current ? 0 : hoverRef.current ? 1.18 : 0.72;
      // Ignite gradually on scroll, flare quickly when hovered
      const rate = !visibleRef.current ? 0.07 : hoverRef.current ? 0.14 : 0.045;
      fire += (fireTarget - fire) * rate;
      if (Math.abs(fireTarget - fire) < 0.002) fire = fireTarget;

      const speedTarget = hoverRef.current ? 2.8 : 1.0;
      const sparkSpeedTarget = hoverRef.current ? 4.8 : 1.0;
      speed += (speedTarget - speed) * 0.14;
      sparkSpeed += (sparkSpeedTarget - sparkSpeed) * 0.18;
      if (!still) {
        simTime += dt * speed;
        sparkTime += dt * sparkSpeed;
      }

      wind += (windTargetRef.current - wind) * 0.1;
      windTargetRef.current *= 0.94;

      if (fire > 0.002) {
        program.uniforms.uTime.value = simTime;
        program.uniforms.uSparkTime.value = sparkTime;
        program.uniforms.uFire.value = fire;
        program.uniforms.uWind.value = wind;
        renderer.render({ scene: mesh });
      } else {
        gl.clear(gl.COLOR_BUFFER_BIT);
      }

      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove();
    };
  }, []);

  useEffect(() => {
    return () => {
      window.dispatchEvent(new CustomEvent("alchemist-flame-hover", { detail: false }));
    };
  }, []);

  const handlePointerEnter = () => {
    hoverRef.current = true;
    window.dispatchEvent(new CustomEvent("alchemist-flame-hover", { detail: true }));
  };

  const handlePointerLeave = () => {
    hoverRef.current = false;
    window.dispatchEvent(new CustomEvent("alchemist-flame-hover", { detail: false }));
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
    windTargetRef.current = Math.max(-1, Math.min(1, nx * 1.4));
  };

  const handleClick = () => {
    window.dispatchEvent(new CustomEvent("alchemist-flame-hover", { detail: false }));
    window.dispatchEvent(new CustomEvent("alchemist-transition-to", { detail: { scrollY: 0 } }));
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onPointerMove={handlePointerMove}
      aria-label={lang === "vi" ? "Về đầu trang" : "Return to top"}
      title={lang === "vi" ? "Về đầu trang" : "Return to top"}
      className={cn(
        "fixed bottom-3 right-3 z-[60] cursor-pointer md:bottom-7 md:right-8",
        visible ? "pointer-events-auto" : "pointer-events-none"
      )}
    >
      <div ref={canvasHostRef} className="pointer-events-none h-24 w-20 md:h-44 md:w-32" />
    </button>
  );
}

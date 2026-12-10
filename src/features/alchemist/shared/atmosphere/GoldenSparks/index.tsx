"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface GoldenSparksProps {
  isIgnited?: boolean;
  activeColor?: string;
  idleColor?: string;
  count?: number;
  blending?: THREE.Blending;
  opacity?: number;
  visible?: boolean;
}

const SparkShaderMaterial = {
  uniforms: {
    uTime: { value: 0 },
    uIgnited: { value: 0 },
    uOpacity: { value: 1.0 },
  },
  vertexShader: `
    uniform float uTime;
    uniform float uIgnited;

    attribute float aScale;
    attribute float aSpeed;
    attribute float aRandom;
    attribute vec3 aOffset;

    varying float vProgress;
    varying float vRandom;
    varying float vFlicker;

    void main() {
      vRandom = aRandom;

      float speed = (0.035 + uIgnited * 0.055) * aSpeed;
      float progress = mod(uTime * speed + aRandom * 100.0, 1.0);
      vProgress = progress;

      vec3 pos = aOffset;
      pos.y = mix(-6.5, 6.5, progress);

      // Multi-frequency wind turbulence & gentle lateral breeze
      float phase = aRandom * 25.0;
      pos.x += sin(uTime * 0.55 + progress * 5.5 + phase) * 0.55
             + cos(uTime * 1.15 + phase * 1.7) * 0.22
             + (aRandom - 0.35) * progress * 0.8;
      pos.z += cos(uTime * 0.48 + progress * 4.2 + phase * 1.3) * 0.45
             + sin(uTime * 0.95 + phase) * 0.18;

      vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
      gl_Position = projectionMatrix * mvPosition;

      // Irregular cinder flicker (two non-harmonic waves)
      vFlicker = 0.58 + 0.42 * sin(uTime * 3.7 + aRandom * 43.0) * cos(uTime * 2.1 + aRandom * 19.0);

      float fade = sin(progress * 3.14159);
      gl_PointSize = aScale * 88.0 * fade * (0.85 + 0.25 * vFlicker) / max(-mvPosition.z, 0.5);
    }
  `,
  fragmentShader: `
    uniform float uTime;
    uniform float uOpacity;
    uniform float uIgnited;

    varying float vProgress;
    varying float vRandom;
    varying float vFlicker;

    float hash(vec2 p) {
      vec3 p3 = fract(vec3(p.xyx) * 0.1031);
      p3 += dot(p3, p3.yzx + 33.33);
      return fract((p3.x + p3.y) * p3.z);
    }

    float noise(vec2 x) {
      vec2 i = floor(x), f = fract(x);
      f = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
        f.y
      );
    }

    void main() {
      vec2 st = gl_PointCoord - vec2(0.5);

      // Gentle tumble as the ash flake drifts upward
      float spin = vRandom * 6.28318 + uTime * (0.35 + fract(vRandom * 11.3) * 0.65) * (vRandom > 0.5 ? 1.0 : -1.0);
      float cosA = cos(spin);
      float sinA = sin(spin);
      vec2 p = vec2(
        cosA * st.x - sinA * st.y,
        sinA * st.x + cosA * st.y
      );

      // Irregular torn ash flake silhouette using 2D noise (unique per particle)
      vec2 seed = vec2(vRandom * 37.0, fract(vRandom * 17.3) * 29.0);
      float n1 = noise(p * 5.2 + seed);
      float n2 = noise(p * 11.5 + seed * 1.7) * 0.45;
      float shape = (n1 * 0.68 + n2 * 0.32) - length(p * vec2(1.45, 0.95)) * 1.45;

      if (shape < 0.05) discard;

      // Crisp torn paper-ash edge
      float alpha = smoothstep(0.05, 0.09, shape);

      // Burning ember lives on the outer/lower rim and crevices, while the body is dark charred ash
      float rimHeat = smoothstep(0.24, 0.05, shape);
      float burnSide = smoothstep(-0.15, 0.22, p.y + (n1 - 0.5) * 0.25);
      float emberGlow = clamp(rimHeat * 0.85 + burnSide * 0.35, 0.0, 1.0) * vFlicker;
      // Younger embers burn hotter; older flakes cool to deep crimson-amber (never pitch black on washi)
      emberGlow *= mix(1.0, 0.52, smoothstep(0.35, 1.0, vProgress));

      vec3 deepCrimson = vec3(0.45, 0.10, 0.03);
      vec3 redEmber = mix(vec3(0.88, 0.20, 0.03), vec3(0.25, 0.55, 0.95), 1.0 - uIgnited);
      vec3 orangeEmber = vec3(1.0, 0.54, 0.08);
      vec3 hotTip = vec3(1.0, 0.90, 0.55);

      vec3 emberCol = mix(redEmber, orangeEmber, smoothstep(0.2, 0.68, emberGlow));
      emberCol = mix(emberCol, hotTip, smoothstep(0.72, 1.0, emberGlow));

      vec3 color = mix(deepCrimson, emberCol, smoothstep(0.05, 0.72, emberGlow));
      gl_FragColor = vec4(color, alpha * uOpacity * 0.85);
    }
  `,
};

export function GoldenSparks({
  isIgnited = false,
  count = 400,
  blending = THREE.NormalBlending,
  opacity = 0.95,
  visible = true,
}: GoldenSparksProps) {
  const shaderMaterialRef = useRef<THREE.ShaderMaterial>(null);
  const hoverBoostRef = useRef(false);
  const speedRef = useRef(1);
  const simTimeRef = useRef(0);

  useEffect(() => {
    const onFlameHover = (e: Event) => {
      hoverBoostRef.current = Boolean((e as CustomEvent<boolean>).detail);
    };
    window.addEventListener("alchemist-flame-hover", onFlameHover);
    return () => window.removeEventListener("alchemist-flame-hover", onFlameHover);
  }, []);

  const { positions, offsets, scales, speeds, randoms } = useMemo(() => {
    const posArr = new Float32Array(count * 3);
    const offsetsArr = new Float32Array(count * 3);
    const scalesArr = new Float32Array(count);
    const speedsArr = new Float32Array(count);
    const randomsArr = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      posArr[i * 3 + 0] = 0;
      posArr[i * 3 + 1] = 0;
      posArr[i * 3 + 2] = 0;

      offsetsArr[i * 3 + 0] = (Math.random() - 0.5) * 18;
      offsetsArr[i * 3 + 1] = 0;
      offsetsArr[i * 3 + 2] = (Math.random() - 0.5) * 10;

      // Mix of small cinder specks and larger torn ash flakes
      scalesArr[i] = 0.6 + Math.pow(Math.random(), 2.0) * 1.1;
      speedsArr[i] = 0.5 + Math.random() * 0.8;
      randomsArr[i] = Math.random();
    }

    return {
      positions: posArr,
      offsets: offsetsArr,
      scales: scalesArr,
      speeds: speedsArr,
      randoms: randomsArr,
    };
  }, [count]);

  useFrame((_, delta) => {
    if (!shaderMaterialRef.current) return;
    const safeDelta = Math.min(delta, 0.05);
    const targetSpeed = hoverBoostRef.current ? 3.2 : 1.0;
    speedRef.current = THREE.MathUtils.lerp(
      speedRef.current,
      targetSpeed,
      Math.min(safeDelta * 6, 1)
    );
    simTimeRef.current += safeDelta * speedRef.current;

    shaderMaterialRef.current.uniforms.uTime.value = simTimeRef.current;
    shaderMaterialRef.current.uniforms.uIgnited.value = THREE.MathUtils.lerp(
      shaderMaterialRef.current.uniforms.uIgnited.value,
      isIgnited ? 1 : 0,
      delta * 3
    );
    const targetOpacity = visible ? opacity : 0.0;
    shaderMaterialRef.current.uniforms.uOpacity.value = THREE.MathUtils.lerp(
      shaderMaterialRef.current.uniforms.uOpacity.value,
      targetOpacity,
      Math.min(delta * 8, 1)
    );
  });

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
          args={[positions, 3]}
        />
        <bufferAttribute
          attach="attributes-aOffset"
          count={count}
          array={offsets}
          itemSize={3}
          args={[offsets, 3]}
        />
        <bufferAttribute
          attach="attributes-aScale"
          count={count}
          array={scales}
          itemSize={1}
          args={[scales, 1]}
        />
        <bufferAttribute
          attach="attributes-aSpeed"
          count={count}
          array={speeds}
          itemSize={1}
          args={[speeds, 1]}
        />
        <bufferAttribute
          attach="attributes-aRandom"
          count={count}
          array={randoms}
          itemSize={1}
          args={[randoms, 1]}
        />
      </bufferGeometry>
      <shaderMaterial
        ref={shaderMaterialRef}
        args={[SparkShaderMaterial]}
        transparent={true}
        depthWrite={false}
        blending={blending}
      />
    </points>
  );
}

import React, { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { SKILLS } from "@/constants/Skills";

import { TechIcon } from "./TechIcon";
import {
  CONSTELLATION_LAYOUT,
  SCATTERED_POSITIONS,
  INITIAL_SPAWN,
  STAR_GLOW_CONFIG,
} from "../../constants";
import { PARTICLE_TIMING, PARTICLE_ANIMATION } from "../../constants";
import { createStarTexture } from "../../utils/starTexture";

export interface TechParticlesProps {
  scrollProgress: React.MutableRefObject<number>;
}

const SHOCKWAVE_VS = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SHOCKWAVE_FS = `
  uniform float uProgress;
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    if (r >= 1.0) discard;

    float angle = atan(p.y, p.x);
    float waveR = mix(0.04, 0.82, uProgress);
    float band = exp(-pow((r - waveR) * 11.0, 2.0));
    float corona = 0.82 + 0.18 * sin(angle * 6.0 + uTime * 1.5) * cos(angle * 4.0 - uTime);
    float coreBloom = exp(-r * 3.8) * (1.0 - uProgress * 0.4);
    float edgeFade = 1.0 - smoothstep(0.65, 1.0, r);
    float alpha = (band * corona * 0.55 + coreBloom * 0.45) * (1.0 - uProgress) * edgeFade;

    vec3 col = mix(vec3(0.95, 0.92, 0.86), vec3(1.0), band + coreBloom);
    gl_FragColor = vec4(col * alpha, alpha);
  }
`;

export function TechParticles({ scrollProgress }: TechParticlesProps) {
  const rootRef = useRef<THREE.Group>(null);
  const groupRef = useRef<THREE.Group>(null);
  const coreStarRef = useRef<THREE.Sprite>(null);
  const coreStarMatRef = useRef<THREE.SpriteMaterial>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const shockwaveMatRef = useRef<THREE.ShaderMaterial>(null);

  const shockwaveUniforms = useMemo(
    () => ({
      uProgress: { value: 0 },
      uTime: { value: 0 },
    }),
    []
  );

  const [starTexture, setStarTexture] = React.useState<THREE.Texture | null>(null);

  React.useEffect(() => {
    const texture = createStarTexture();
    if (texture) {
      setStarTexture(texture);
    }

    return () => {
      if (texture) texture.dispose();
    };
  }, []);

  const sortedSkills = useMemo(() => {
    const centerTechs = SKILLS.filter((s) => ["TypeScript", "JavaScript"].includes(s.name));
    const otherTechs = SKILLS.filter((s) => !["TypeScript", "JavaScript"].includes(s.name));
    centerTechs.sort((a) => (a.name === "TypeScript" ? -1 : 1));
    return [...centerTechs, ...otherTechs];
  }, []);

  const initialPositions = useMemo(() => {
    return sortedSkills.map(() => ({
      x: 0,
      y: INITIAL_SPAWN.Y_POSITION,
      z: 1.4,
    }));
  }, [sortedSkills]);

  const scatteredPositions = useMemo(() => {
    const positions: { x: number; y: number; z: number }[] = [];

    sortedSkills.forEach((_, idx) => {
      const goldenAngle = Math.PI * (3 - Math.sqrt(5));
      const theta = idx * goldenAngle;

      const h =
        SCATTERED_POSITIONS.VERTICAL_RANGE.min +
        (idx / sortedSkills.length) * SCATTERED_POSITIONS.VERTICAL_RANGE.max;
      const r =
        SCATTERED_POSITIONS.CYLINDER_RADIUS *
        (0.55 + 0.45 * Math.sqrt((idx + 1) / sortedSkills.length));

      const x = r * SCATTERED_POSITIONS.HORIZONTAL_MULTIPLIER * Math.cos(theta);
      const y = h * SCATTERED_POSITIONS.VERTICAL_MULTIPLIER;
      // Stay in front of the open book while remaining inside the camera frustum
      const z = 1.6 + 0.25 * Math.sin(theta);

      positions.push({ x, y, z });
    });
    return positions;
  }, [sortedSkills]);

  const finalPositions = useMemo(() => {
    return sortedSkills.map((_, i) => {
      if (i === 0) {
        return { x: -CONSTELLATION_LAYOUT.CORE_TECH_SPACING, y: 0, z: 0.9 };
      }
      if (i === 1) {
        return { x: CONSTELLATION_LAYOUT.CORE_TECH_SPACING, y: 0, z: 0.9 };
      }

      const idx = i - 2;

      const angle = idx * CONSTELLATION_LAYOUT.GOLDEN_ANGLE;

      const radius =
        CONSTELLATION_LAYOUT.ORBIT_RADIUS_MIN +
        Math.sqrt(idx / (sortedSkills.length - 2)) * CONSTELLATION_LAYOUT.ORBIT_RADIUS_MAX;

      const seed = idx * 1337;
      const pseudoRandomX = Math.sin(seed) * 0.5 + 0.5;
      const pseudoRandomY = Math.cos(seed * 0.7) * 0.5 + 0.5;

      const offsetX = (pseudoRandomX - 0.5) * CONSTELLATION_LAYOUT.RANDOM_OFFSET * 0.3;
      const offsetY = (pseudoRandomY - 0.5) * CONSTELLATION_LAYOUT.RANDOM_OFFSET * 0.3;
      const depthZ = (Math.sin(seed * 1.3) * 0.65 + Math.cos(angle * 2.0) * 0.35) * 2.2;

      return {
        x: radius * Math.cos(angle) * CONSTELLATION_LAYOUT.HORIZONTAL_MULTIPLIER + offsetX,
        y: radius * Math.sin(angle) * CONSTELLATION_LAYOUT.VERTICAL_MULTIPLIER + offsetY,
        z: depthZ,
      };
    });
  }, [sortedSkills]);

  const staggerDelays = useMemo(() => {
    return sortedSkills.map(() => Math.random() * PARTICLE_TIMING.MAX_STAGGER_DELAY);
  }, [sortedSkills]);

  const radialNorms = useMemo(() => {
    const dists = finalPositions.map((p) => Math.hypot(p.x, p.y, p.z));
    const maxD = Math.max(...dists, 1);
    return dists.map((d) => THREE.MathUtils.clamp(d / maxD, 0, 1));
  }, [finalPositions]);

  useFrame((state) => {
    if (!groupRef.current) return;

    const progress = scrollProgress.current;
    const collapse = THREE.MathUtils.smoothstep(progress, 0.88, 0.965);
    const burst = THREE.MathUtils.smoothstep(progress, 0.96, 1.0);
    const cs = { collapse, burst };
    if (rootRef.current) rootRef.current.visible = progress < 0.999;
    const convergeFactor = THREE.MathUtils.smoothstep(
      progress,
      PARTICLE_TIMING.CONVERGENCE.START,
      PARTICLE_TIMING.CONVERGENCE.END
    );

    groupRef.current.children.forEach((child: THREE.Object3D, i: number) => {
      if (child.type !== "Group") return;

      const initial = initialPositions[i];
      const scattered = scatteredPositions[i];
      const final = finalPositions[i];

      const delay = staggerDelays[i];
      const explosionStart = PARTICLE_TIMING.EXPLOSION.START + delay;
      const explosionEnd = PARTICLE_TIMING.EXPLOSION.END + delay;

      const particleExplosionFactor = THREE.MathUtils.smoothstep(
        progress,
        explosionStart,
        explosionEnd
      );

      const easePosition = 1 - Math.pow(1 - particleExplosionFactor, 2);

      const easeScale = 1 - Math.pow(1 - particleExplosionFactor, 5);

      const normDist = radialNorms[i] ?? 0;
      const starConverge = THREE.MathUtils.smoothstep(
        progress,
        PARTICLE_TIMING.CONVERGENCE.START - 0.015 + normDist * 0.02,
        PARTICLE_TIMING.CONVERGENCE.END + normDist * 0.015
      );
      const easeConverge = starConverge * starConverge * (3 - 2 * starConverge);

      let x = THREE.MathUtils.lerp(initial.x, scattered.x, easePosition);
      let y = THREE.MathUtils.lerp(initial.y, scattered.y, easePosition);
      let z = THREE.MathUtils.lerp(initial.z, scattered.z, easePosition);

      x = THREE.MathUtils.lerp(x, final.x, easeConverge);
      y = THREE.MathUtils.lerp(y, final.y, easeConverge);
      z = THREE.MathUtils.lerp(z, final.z, easeConverge);

      // 3D orbital arc while converging so stars sweep around in space rather than sliding straight
      if (starConverge > 0 && starConverge < 1) {
        const arc = Math.sin(starConverge * Math.PI);
        const sweepAngle = arc * (0.45 + normDist * 0.45) * (i % 2 === 0 ? 1 : -1);
        const cosS = Math.cos(sweepAngle);
        const sinS = Math.sin(sweepAngle);
        const ax = x * cosS - z * sinS;
        const az = x * sinS + z * cosS;
        x = ax;
        z = az;
      }

      // Organic 3D spiral vortex: inner stars pull & whip faster, outer stars trail into a 3D funnel
      const starStart = 0.88 + normDist * 0.025;
      const starEnd = 0.945 + normDist * 0.02;
      const starCollapse = THREE.MathUtils.smoothstep(progress, starStart, starEnd);

      if (starCollapse > 0) {
        const pull = 1 - Math.pow(starCollapse, 1.85);
        const angularAccel = Math.pow(starCollapse, 1.45);
        const angularSpeed = (1.6 + (1 - normDist) * 2.2) * Math.PI;
        const spin = angularAccel * angularSpeed;
        const cosA = Math.cos(spin);
        const sinA = Math.sin(spin);
        const rx = x * cosA - y * sinA;
        const ry = x * sinA + y * cosA;
        x = rx * pull;
        y = ry * pull;
        z = z * pull - Math.sin(starCollapse * Math.PI) * (0.9 + normDist * 0.8);
      }

      child.position.set(x, y, z);

      let scale = THREE.MathUtils.lerp(
        PARTICLE_ANIMATION.SCALE.MIN,
        PARTICLE_ANIMATION.SCALE.SCATTERED,
        easeScale
      );

      if (convergeFactor > 0.5) {
        const breath = Math.sin(state.clock.elapsedTime * 2.0 + i * 1.5) * 0.15;

        scale = THREE.MathUtils.lerp(
          scale,
          PARTICLE_ANIMATION.SCALE.FINAL * (1 + breath),
          convergeFactor
        );
      } else if (convergeFactor > 0) {
        scale = THREE.MathUtils.lerp(scale, PARTICLE_ANIMATION.SCALE.FINAL, convergeFactor);
      }

      if (cs.collapse > 0) {
        scale *= 1 - cs.collapse * 0.85;
      }

      if (progress < PARTICLE_TIMING.EXPLOSION.START) {
        scale = 0;
      }

      child.scale.setScalar(Math.max(scale, 0.0001));
      child.lookAt(state.camera.position);
      child.visible = progress >= PARTICLE_TIMING.EXPLOSION.START && cs.burst < 0.85;

      const combinedGroup = child;

      const iconMesh = combinedGroup.children.find(
        (c: THREE.Object3D) => c.type === "Mesh"
      ) as THREE.Mesh;
      // Atmospheric depth cue: farther stars dim slightly so near/far layers separate clearly
      const depthFade = THREE.MathUtils.clamp(0.55 + ((z + 2.2) / 4.4) * 0.45, 0.55, 1.0);
      if (iconMesh && iconMesh.material) {
        const iconMaterial = iconMesh.material as THREE.MeshBasicMaterial;

        let opacityFactor =
          THREE.MathUtils.smoothstep(progress, explosionStart, explosionStart + 0.05) *
          THREE.MathUtils.lerp(1.0, depthFade, convergeFactor);

        if (progress > PARTICLE_TIMING.DISPERSE.START) {
          const fadeOut = 1 - (progress - PARTICLE_TIMING.DISPERSE.START) / 0.02;
          opacityFactor *= THREE.MathUtils.clamp(fadeOut, 0, 1);
        }

        iconMaterial.opacity = opacityFactor;
      }

      const starSprite = combinedGroup.children.find(
        (c: THREE.Object3D) => c.type === "Sprite"
      ) as THREE.Sprite;
      if (starSprite && starSprite.material) {
        const opacityFactor = THREE.MathUtils.smoothstep(
          progress,
          explosionStart,
          explosionStart + 0.05
        );
        starSprite.material.opacity = opacityFactor * (1 + cs.collapse * 0.6);

        if (progress > PARTICLE_TIMING.EXPLOSION.START) {
          const flicker = Math.sin(state.clock.elapsedTime * 3 + i * 10) * 0.2 + 0.8;
          starSprite.material.opacity *= flicker * (1 - cs.burst * 0.9);

          const pulse = Math.sin(state.clock.elapsedTime * 2 + i * 5) * 0.1 + 1.0;
          starSprite.scale.setScalar(
            STAR_GLOW_CONFIG.SCALE.BASE * pulse * (1 + cs.collapse * 1.35)
          );
        }
      }
    });

    // Central Philosopher's Star & Shockwave Ring during burst
    if (coreStarRef.current && coreStarMatRef.current) {
      const starPower = cs.collapse * 0.4 + cs.burst * 1.4;
      coreStarRef.current.visible = starPower > 0.01;
      coreStarRef.current.scale.setScalar(0.4 + cs.collapse * 1.2 + cs.burst * 14);
      coreStarMatRef.current.opacity = THREE.MathUtils.clamp(
        cs.collapse * 0.6 + cs.burst * 1.5,
        0,
        1
      );
    }

    if (ringRef.current && shockwaveMatRef.current) {
      ringRef.current.visible = cs.burst > 0.01;
      shockwaveMatRef.current.uniforms.uProgress.value = cs.burst;
      shockwaveMatRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    }

    // Keep rootRef anchored at (0, 0, 0) so the bursting star never drifts up or down on screen
    if (progress > PARTICLE_TIMING.EXPLOSION.START) {
      const time = state.clock.elapsedTime;
      groupRef.current.children.forEach((child: THREE.Object3D, i: number) => {
        if (child.type !== "Group") return;
        const driftX =
          Math.sin(time * INITIAL_SPAWN.DRIFT.SPEED + i * 1.5) * INITIAL_SPAWN.DRIFT.AMPLITUDE;
        const driftY =
          Math.cos(time * INITIAL_SPAWN.DRIFT.SPEED * 0.8 + i * 2.1) *
          INITIAL_SPAWN.DRIFT.AMPLITUDE;
        child.position.x += driftX;
        child.position.y += driftY;
      });
    }

    const rotationStopFactor =
      1 -
      THREE.MathUtils.smoothstep(
        progress,
        PARTICLE_TIMING.ROTATION_STOP.START,
        PARTICLE_TIMING.ROTATION_STOP.END
      );
    const swayAngle = Math.PI / 12;
    const ambientStrength = 1 - cs.collapse;
    const targetRotX = Math.sin(state.clock.elapsedTime * 0.5) * 0.08 * ambientStrength;
    const targetRotY = Math.sin(state.clock.elapsedTime * 0.35) * 0.14 * ambientStrength;

    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      targetRotX,
      0.08
    );

    if (progress <= PARTICLE_TIMING.DISPERSE.START) {
      if (progress > PARTICLE_TIMING.EXPLOSION.START) {
        const swayProgress =
          (progress - PARTICLE_TIMING.EXPLOSION.START) / (1 - PARTICLE_TIMING.EXPLOSION.START);
        const baseY =
          THREE.MathUtils.lerp(-swayAngle * 0.5, swayAngle * 0.5, swayProgress) *
            rotationStopFactor +
          targetRotY;
        groupRef.current.rotation.y = THREE.MathUtils.lerp(
          groupRef.current.rotation.y,
          baseY,
          0.08
        );
      } else {
        groupRef.current.rotation.y = 0;
      }
    } else {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetRotY,
        0.08
      );
    }
  });

  return (
    <group ref={rootRef}>
      <group ref={groupRef}>
        {sortedSkills.map((skill) => (
          <group key={skill.name}>
            {starTexture && (
              <sprite
                scale={[
                  STAR_GLOW_CONFIG.SCALE.SPRITE,
                  STAR_GLOW_CONFIG.SCALE.SPRITE,
                  STAR_GLOW_CONFIG.SCALE.SPRITE,
                ]}
                renderOrder={-1}
                position={[0, 0, -0.1]}
              >
                <spriteMaterial
                  map={starTexture}
                  transparent
                  opacity={1.0}
                  blending={THREE.AdditiveBlending}
                  depthWrite={false}
                />
              </sprite>
            )}
            <TechIcon url={skill.iconPath} />
          </group>
        ))}
      </group>

      {starTexture && (
        <sprite ref={coreStarRef} visible={false} position={[0, 0, 0.05]}>
          <spriteMaterial
            ref={coreStarMatRef}
            map={starTexture}
            color="#ffffff"
            transparent
            opacity={0}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </sprite>
      )}

      <mesh ref={ringRef} visible={false} position={[0, 0, 0.02]} scale={16}>
        <planeGeometry args={[2, 2]} />
        <shaderMaterial
          ref={shockwaveMatRef}
          vertexShader={SHOCKWAVE_VS}
          fragmentShader={SHOCKWAVE_FS}
          uniforms={shockwaveUniforms}
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

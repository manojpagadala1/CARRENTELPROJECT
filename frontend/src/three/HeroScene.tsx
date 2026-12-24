import { useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { CarModel3D } from "./GLBCarModel";
import { StudioEnvironment } from "./StudioEnvironment";
import { WebGLErrorBoundary } from "./WebGLErrorBoundary";
import type { PerformanceTier } from "../hooks/usePerformanceTier";

interface SpeedStreaksProps {
  colorA: string;
  colorB: string;
  mouse: React.MutableRefObject<{ x: number; y: number }>;
  scrollProgress: React.MutableRefObject<number>;
  reducedMotion: boolean;
}

function SpeedLightStreaks({
  colorA,
  colorB,
  mouse,
  scrollProgress,
  reducedMotion,
}: SpeedStreaksProps) {
  const groupRef = useRef<THREE.Group>(null);
  const streaks = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => ({
        x: (Math.random() - 0.5) * 18,
        y: 0.35 + Math.random() * 3.6,
        z: -5.5 + Math.random() * 10,
        len: 1.4 + Math.random() * 2.4,
        speed: 4.5 + Math.random() * 7.5,
        isAlt: i % 3 === 0,
      })),
    []
  );

  useFrame((_state, rawDelta) => {
    if (reducedMotion || !groupRef.current) return;
    const delta = Math.min(rawDelta, 0.05);
    const boost = 1 + scrollProgress.current * 2.8 + Math.abs(mouse.current.x) * 0.9;
    groupRef.current.children.forEach((mesh, idx) => {
      const cfg = streaks[idx];
      mesh.position.x -= delta * cfg.speed * boost;
      if (mesh.position.x < -10) {
        mesh.position.x = 10;
      }
    });
  });

  return (
    <group ref={groupRef}>
      {streaks.map((s, idx) => (
        <mesh key={idx} position={[s.x, s.y, s.z]}>
          <boxGeometry args={[s.len, 0.018, 0.018]} />
          <meshBasicMaterial
            color={s.isAlt ? colorB : colorA}
            transparent
            opacity={0.42}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

function EnergyOrbitalRings({
  colorA,
  colorB,
  reducedMotion,
}: {
  colorA: string;
  colorB: string;
  reducedMotion: boolean;
}) {
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);

  useFrame((state, rawDelta) => {
    if (reducedMotion) return;
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += delta * 0.32;
      ring1Ref.current.rotation.x = Math.PI / 2.25 + Math.sin(t * 0.5) * 0.08;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z -= delta * 0.24;
      ring2Ref.current.rotation.y = Math.cos(t * 0.4) * 0.14;
    }
  });

  return (
    <group position={[0.45, 0.85, -0.35]}>
      <mesh ref={ring1Ref} rotation={[Math.PI / 2.25, 0, 0]}>
        <torusGeometry args={[3.4, 0.016, 12, 96, Math.PI * 1.25]} />
        <meshBasicMaterial
          color={colorA}
          transparent
          opacity={0.65}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh ref={ring2Ref} rotation={[Math.PI / 1.9, 0.25, 0]}>
        <torusGeometry args={[3.9, 0.014, 12, 96, Math.PI * 0.9]} />
        <meshBasicMaterial
          color={colorB}
          transparent
          opacity={0.5}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}

interface HeroRigProps {
  mouse: React.MutableRefObject<{ x: number; y: number }>;
  scrollProgress: React.MutableRefObject<number>;
  reducedMotion: boolean;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
}

function HeroCameraAndCar({
  mouse,
  scrollProgress,
  reducedMotion,
  primaryColor,
  secondaryColor,
  accentColor,
}: HeroRigProps) {
  const carGroupRef = useRef<THREE.Group>(null);
  const lightRef = useRef<THREE.PointLight>(null);
  const introProgress = useRef(reducedMotion ? 1 : 0);
  const { camera } = useThree();

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    if (introProgress.current < 1) {
      introProgress.current = Math.min(1, introProgress.current + delta * 0.55);
    }
    const ease = 1 - Math.pow(1 - introProgress.current, 3);

    const mx = reducedMotion ? 0 : mouse.current.x;
    const my = reducedMotion ? 0 : mouse.current.y;
    const sp = reducedMotion ? 0 : Math.min(1, scrollProgress.current * 4.5);

    // Dynamic scroll + mouse orbital camera choreography
    const baseAngle = THREE.MathUtils.lerp(0.68, 1.48, sp) + mx * 0.28;
    const radius = THREE.MathUtils.lerp(7.2, 6.2 - sp * 1.1, ease);
    const targetCamX = Math.cos(baseAngle) * radius;
    const targetCamZ = Math.sin(baseAngle) * radius;
    const targetCamY = THREE.MathUtils.lerp(2.8, 1.85 - my * 0.45 + sp * 0.75, ease);

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetCamX, delta * 3.0);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetCamY, delta * 3.0);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetCamZ, delta * 3.0);
    camera.lookAt(0.25, 0.65, -0.2);

    // Car glides in & dynamically pivots with mouse + scroll
    if (carGroupRef.current) {
      const slideX = THREE.MathUtils.lerp(-2.4, 0.45 - sp * 0.5, ease);
      const baseYaw = -0.62 - sp * 0.65;
      const idleYaw = reducedMotion ? 0 : Math.sin(state.clock.elapsedTime * 0.35) * 0.08;
      carGroupRef.current.position.x = THREE.MathUtils.lerp(
        carGroupRef.current.position.x,
        slideX,
        delta * 4
      );
      carGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        carGroupRef.current.rotation.y,
        baseYaw + mx * 0.34 + idleYaw,
        delta * 3.5
      );
    }

    // Dynamic mouse-following chromatic spotlight
    if (lightRef.current) {
      lightRef.current.position.x = THREE.MathUtils.lerp(
        lightRef.current.position.x,
        mx * 6,
        delta * 4.5
      );
      lightRef.current.position.y = THREE.MathUtils.lerp(
        lightRef.current.position.y,
        2.6 - my * 1.6,
        delta * 4.5
      );
    }
  });

  return (
    <>
      <pointLight
        ref={lightRef}
        position={[2, 2.5, 4]}
        intensity={2.8}
        color={secondaryColor}
        distance={14}
      />
      <EnergyOrbitalRings
        colorA={secondaryColor}
        colorB={accentColor}
        reducedMotion={reducedMotion}
      />
      <SpeedLightStreaks
        colorA={secondaryColor}
        colorB={accentColor}
        mouse={mouse}
        scrollProgress={scrollProgress}
        reducedMotion={reducedMotion}
      />
      <group ref={carGroupRef} position={[-2.4, 0, -0.35]} rotation={[0, -0.62, 0]}>
        <CarModel3D
          bodyType="suv"
          colorHex="#0f2552"
          accentColor={primaryColor}
          lightsOn
          idleMotion={!reducedMotion}
        />
      </group>
    </>
  );
}

interface HeroSceneProps {
  tier: PerformanceTier;
  reducedMotion: boolean;
  mouse: React.MutableRefObject<{ x: number; y: number }>;
  scrollProgress: React.MutableRefObject<number>;
  primaryColor?: string;
  secondaryColor?: string;
  accentColor?: string;
}

export function HeroScene({
  tier,
  reducedMotion,
  mouse,
  scrollProgress,
  primaryColor = "#0ea5e9",
  secondaryColor = "#38bdf8",
  accentColor = "#ef4444",
}: HeroSceneProps) {
  const highQuality = tier === "high";
  const fallback = (
    <div className="relative h-full w-full overflow-hidden">
      <img
        src="/images/hyundai-creta.jpg"
        alt="TN Self Drives Premium SUV"
        className="h-full w-full object-cover object-center opacity-70 mix-blend-lighten"
      />
    </div>
  );

  if (tier === "low") {
    return fallback;
  }

  return (
    <WebGLErrorBoundary fallback={fallback}>
      <Canvas
        shadows={highQuality}
        dpr={highQuality ? [1, 2] : [1, 1.5]}
        camera={{ position: [5.5, 2.8, 7.6], fov: 36, near: 0.1, far: 60 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.18,
        }}
        className="h-full w-full"
      >
        <StudioEnvironment
          highQuality={highQuality}
          particleCount={highQuality ? 95 : 40}
          ringColor={primaryColor}
          secondaryColor={secondaryColor}
          accentColor={accentColor}
          transparentBg
          animateLights={!reducedMotion}
        />
        <HeroCameraAndCar
          mouse={mouse}
          scrollProgress={scrollProgress}
          reducedMotion={reducedMotion}
          primaryColor={primaryColor}
          secondaryColor={secondaryColor}
          accentColor={accentColor}
        />
      </Canvas>
    </WebGLErrorBoundary>
  );
}

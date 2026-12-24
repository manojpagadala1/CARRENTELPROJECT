import { useEffect, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import type { Vehicle } from "../types";
import type { PerformanceTier } from "../hooks/usePerformanceTier";
import { CarModel3D } from "./GLBCarModel";
import { StudioEnvironment } from "./StudioEnvironment";
import { WebGLErrorBoundary } from "./WebGLErrorBoundary";

interface ShowroomSceneProps {
  vehicle: Vehicle;
  tier: PerformanceTier;
  reducedMotion: boolean;
  autoRotate: boolean;
  resetSignal: number;
  overrideColor?: string;
  themePrimary?: string;
  themeSecondary?: string;
  themeAccent?: string;
}

function ShowroomHalo({ color }: { color: string }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((_state, rawDelta) => {
    if (ref.current) {
      ref.current.rotation.z += Math.min(rawDelta, 0.05) * 0.45;
    }
  });
  return (
    <mesh ref={ref} rotation={[Math.PI / 2.2, 0.15, 0]} position={[0, 0.78, 0]}>
      <torusGeometry args={[3.35, 0.015, 10, 84, Math.PI * 1.1]} />
      <meshBasicMaterial color={color} transparent opacity={0.55} blending={THREE.AdditiveBlending} />
    </mesh>
  );
}

function ControlsWrapper({
  autoRotate,
  resetSignal,
}: {
  autoRotate: boolean;
  resetSignal: number;
}) {
  const controlsRef = useRef<any>(null);

  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.reset();
    }
  }, [resetSignal]);

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enablePan={false}
      enableDamping
      dampingFactor={0.06}
      autoRotate={autoRotate}
      autoRotateSpeed={1.45}
      minDistance={3.8}
      maxDistance={9.5}
      minPolarAngle={Math.PI * 0.16}
      maxPolarAngle={Math.PI * 0.48}
      target={[0, 0.72, 0]}
    />
  );
}

export function ShowroomScene({
  vehicle,
  tier,
  reducedMotion,
  autoRotate,
  resetSignal,
  overrideColor,
  themePrimary = "#0ea5e9",
  themeSecondary = "#38bdf8",
  themeAccent = "#ef4444",
}: ShowroomSceneProps) {
  const highQuality = tier === "high";
  const carColor = overrideColor || vehicle.color_hex || "#1e3a8a";
  const ringMain = carColor === "#dc2626" ? "#ef4444" : themePrimary;

  const fallback = (
    <div className="relative flex h-full w-full items-center justify-center bg-navy-950/60">
      <img
        src={vehicle.image_url || "/images/hyundai-creta.jpg"}
        alt={vehicle.name}
        className="h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-obsidian/80 via-transparent to-obsidian/20" />
    </div>
  );

  if (tier === "low") return fallback;

  return (
    <WebGLErrorBoundary fallback={fallback}>
      <Canvas
        shadows={highQuality}
        dpr={highQuality ? [1, 2] : [1, 1.5]}
        camera={{ position: [4.8, 2.05, 4.9], fov: 36 }}
        gl={{
          antialias: true,
          alpha: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.2,
        }}
        className="h-full w-full cursor-grab active:cursor-grabbing"
      >
        <StudioEnvironment
          highQuality={highQuality}
          particleCount={highQuality ? 65 : 25}
          ringColor={ringMain}
          secondaryColor={themeSecondary}
          accentColor={themeAccent}
          transparentBg
          animateLights={!reducedMotion}
        />
        {!reducedMotion && <ShowroomHalo color={themeSecondary} />}
        <group position={[0, 0, 0]} rotation={[0, -0.45, 0]}>
          <CarModel3D
            modelUrl={vehicle.model_3d_url}
            bodyType={vehicle.body_type_3d}
            colorHex={carColor}
            accentColor={ringMain}
            lightsOn
            idleMotion={!reducedMotion}
          />
        </group>
        <ControlsWrapper
          autoRotate={autoRotate && !reducedMotion}
          resetSignal={resetSignal}
        />
      </Canvas>
    </WebGLErrorBoundary>
  );
}

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  MeshReflectorMaterial,
  Sparkles,
} from "@react-three/drei";
import * as THREE from "three";

interface StudioEnvironmentProps {
  highQuality?: boolean;
  particleCount?: number;
  ringColor?: string;
  secondaryColor?: string;
  accentColor?: string;
  transparentBg?: boolean;
  animateLights?: boolean;
}

export function StudioEnvironment({
  highQuality = true,
  particleCount = 75,
  ringColor = "#0ea5e9",
  secondaryColor = "#38bdf8",
  accentColor = "#ef4444",
  transparentBg = false,
  animateLights = true,
}: StudioEnvironmentProps) {
  const outerRingRef = useRef<THREE.Mesh>(null);
  const haloRef = useRef<THREE.Mesh>(null);
  const orbitLightRef = useRef<THREE.Group>(null);
  const rimLightRef = useRef<THREE.SpotLight>(null);

  useFrame((state, rawDelta) => {
    if (!animateLights) return;
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;

    if (outerRingRef.current) {
      outerRingRef.current.rotation.z += delta * 0.25;
      const pulse = 1 + Math.sin(t * 2.1) * 0.025;
      outerRingRef.current.scale.set(pulse, pulse, 1);
    }
    if (haloRef.current) {
      haloRef.current.rotation.z -= delta * 0.35;
      haloRef.current.position.y = 5.1 + Math.sin(t * 1.1) * 0.16;
    }
    if (orbitLightRef.current) {
      orbitLightRef.current.rotation.y = t * 0.42;
    }
    if (rimLightRef.current) {
      rimLightRef.current.intensity = 2.1 + Math.sin(t * 1.6) * 0.45;
    }
  });

  return (
    <>
      {!transparentBg && <color attach="background" args={["#04070f"]} />}
      <fog attach="fog" args={[transparentBg ? "#050918" : "#04070f", 11, 28]} />

      {/* Base ambient & dramatic key lighting */}
      <ambientLight intensity={0.42} color="#e2e8f0" />
      <spotLight
        position={[6, 9, 6]}
        angle={0.5}
        penumbra={0.85}
        intensity={2.6}
        color="#f8fafc"
        castShadow={highQuality}
        shadow-mapSize={highQuality ? [2048, 2048] : [1024, 1024]}
        shadow-bias={-0.0002}
      />

      {/* Live theme-reactive rim & underglow lights */}
      <spotLight
        ref={rimLightRef}
        position={[-7.5, 5.2, -5.2]}
        angle={0.58}
        penumbra={1}
        intensity={2.2}
        color={secondaryColor}
      />
      <pointLight position={[0, 1.4, -5.5]} intensity={2.6} color={ringColor} distance={16} />
      <pointLight position={[4.5, 0.9, 3.6]} intensity={1.5} color={accentColor} distance={11} />

      {/* Orbiting chromatic sweep lights casting live paint reflections */}
      <group ref={orbitLightRef}>
        <pointLight position={[5.2, 1.6, 0]} intensity={2.1} color={secondaryColor} distance={12} />
        <pointLight position={[-5.2, 1.4, 0]} intensity={1.8} color={accentColor} distance={12} />
      </group>

      {/* Procedural Studio Softbox Environment Map */}
      <Environment resolution={highQuality ? 256 : 128} frames={1}>
        <Lightformer
          form="rect"
          intensity={3.6}
          color="#f8fafc"
          scale={[13, 2.2, 1]}
          position={[0, 6, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={3.2}
          color={secondaryColor}
          scale={[15, 1.6, 1]}
          position={[0, 2.4, -7]}
        />
        <Lightformer
          form="rect"
          intensity={2.1}
          color="#e2e8f0"
          scale={[14, 1.4, 1]}
          position={[0, 2.8, 7]}
          rotation={[0, Math.PI, 0]}
        />
        <Lightformer
          form="circle"
          intensity={2.8}
          color={ringColor}
          scale={5.5}
          position={[-8, 3, 2]}
          rotation={[0, Math.PI / 2, 0]}
        />
        <Lightformer
          form="circle"
          intensity={2.2}
          color={accentColor}
          scale={4}
          position={[8, 2, -2]}
          rotation={[0, -Math.PI / 2, 0]}
        />
      </Environment>

      {/* Reflective Showroom Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.005, 0]} receiveShadow>
        <planeGeometry args={[48, 48]} />
        {highQuality ? (
          <MeshReflectorMaterial
            blur={[260, 80]}
            resolution={512}
            mixBlur={0.9}
            mixStrength={36}
            roughness={0.48}
            depthScale={0.45}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.4}
            color="#060b18"
            metalness={0.68}
            mirror={0.42}
            transparent={transparentBg}
            opacity={transparentBg ? 0.68 : 1}
          />
        ) : (
          <meshStandardMaterial
            color="#060b18"
            roughness={0.3}
            metalness={0.72}
            transparent={transparentBg}
            opacity={transparentBg ? 0.7 : 1}
          />
        )}
      </mesh>

      {/* Glowing Theme-Reactive Concentric Turntable Rings */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
        <ringGeometry args={[3.02, 3.11, 96]} />
        <meshBasicMaterial color={secondaryColor} transparent opacity={0.85} />
      </mesh>
      <mesh ref={outerRingRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
        <ringGeometry args={[3.72, 3.82, 48, 1, 0, Math.PI * 1.45]} />
        <meshBasicMaterial color={ringColor} transparent opacity={0.55} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]}>
        <ringGeometry args={[4.45, 4.5, 96]} />
        <meshBasicMaterial color={accentColor} transparent opacity={0.38} />
      </mesh>

      {/* Animated Overhead Studio Halo */}
      <mesh ref={haloRef} rotation={[Math.PI / 2, 0, 0]} position={[0, 5.1, 0]}>
        <torusGeometry args={[3.8, 0.045, 14, 96]} />
        <meshBasicMaterial color={secondaryColor} transparent opacity={0.9} />
      </mesh>

      <ContactShadows
        position={[0, 0.006, 0]}
        opacity={0.78}
        scale={11.5}
        blur={2.0}
        far={3.5}
        color="#02050c"
      />

      {/* Multi-layer Atmospheric Floating Particles */}
      {particleCount > 0 && (
        <>
          <Sparkles
            count={particleCount}
            scale={[15, 5.5, 13]}
            size={2.1}
            speed={0.42}
            opacity={0.62}
            color={secondaryColor}
            position={[0, 2.3, 0]}
          />
          <Sparkles
            count={Math.round(particleCount * 0.5)}
            scale={[12, 4, 10]}
            size={1.8}
            speed={0.55}
            opacity={0.5}
            color={accentColor}
            position={[0, 1.8, 0]}
          />
        </>
      )}
    </>
  );
}

import { useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

interface RoadProps {
  primaryColor?: string;
  secondaryColor?: string;
  accentColor?: string;
  mouse?: React.MutableRefObject<{ x: number; y: number }>;
}

function AnimatedRoad({
  primaryColor = "#0ea5e9",
  secondaryColor = "#38bdf8",
  accentColor = "#ef4444",
  mouse,
}: RoadProps) {
  const dashesRef = useRef<THREE.Group>(null);
  const trailsRef = useRef<THREE.Group>(null);
  const gridRef = useRef<THREE.GridHelper>(null);
  const { camera } = useThree();

  useFrame((_state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    if (dashesRef.current) {
      dashesRef.current.children.forEach((child) => {
        child.position.z += delta * 22;
        if (child.position.z > 8) {
          child.position.z -= 52;
        }
      });
    }
    if (trailsRef.current) {
      trailsRef.current.children.forEach((child) => {
        child.position.z += delta * 28;
        if (child.position.z > 10) {
          child.position.z -= 56;
        }
      });
    }
    if (gridRef.current) {
      gridRef.current.position.z = (gridRef.current.position.z + delta * 14) % 2;
    }
    if (mouse) {
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, mouse.current.x * 1.4, delta * 3);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, 2.2 - mouse.current.y * 0.45, delta * 3);
      camera.lookAt(0, 0.2, -16);
    }
  });

  return (
    <>
      <fog attach="fog" args={["#04070f", 8, 46]} />

      {/* Highway ribbon */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -16]}>
        <planeGeometry args={[6.8, 64]} />
        <meshStandardMaterial color="#070d1b" roughness={0.6} metalness={0.4} transparent opacity={0.82} />
      </mesh>

      {/* Glowing outer neon rails */}
      {([-3.4, 3.4] as const).map((x) => (
        <mesh key={x} position={[x, 0.04, -16]}>
          <boxGeometry args={[0.09, 0.05, 64]} />
          <meshBasicMaterial color={secondaryColor} transparent opacity={0.95} />
        </mesh>
      ))}

      {/* Moving lane dashes */}
      <group ref={dashesRef}>
        {Array.from({ length: 13 }, (_, i) => (
          <mesh key={i} position={[0, 0.04, -44 + i * 4]}>
            <boxGeometry args={[0.16, 0.025, 2.0]} />
            <meshBasicMaterial color="#f8fafc" transparent opacity={0.85} />
          </mesh>
        ))}
      </group>

      {/* High-speed crimson & electric light trails */}
      <group ref={trailsRef}>
        {Array.from({ length: 10 }, (_, i) => {
          const isLeft = i % 2 === 0;
          return (
            <mesh
              key={i}
              position={[isLeft ? -1.8 : 1.8, 0.16, -46 + i * 5.6]}
            >
              <boxGeometry args={[0.08, 0.06, 3.4]} />
              <meshBasicMaterial
                color={isLeft ? accentColor : primaryColor}
                transparent
                opacity={0.75}
                blending={THREE.AdditiveBlending}
              />
            </mesh>
          );
        })}
      </group>

      {/* Perspective moving grid */}
      <gridHelper
        ref={gridRef}
        args={[64, 32, primaryColor, "#0f1e3f"]}
        position={[0, -0.04, -16]}
      />
    </>
  );
}

export function RoadJourneyScene(props: RoadProps) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 2.2, 6.4], fov: 52 }}
      gl={{ antialias: true, alpha: true }}
      className="h-full w-full"
    >
      <ambientLight intensity={0.45} />
      <AnimatedRoad {...props} />
    </Canvas>
  );
}

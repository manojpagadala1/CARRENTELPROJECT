import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { BodyType3D } from "../types";

interface ProceduralCar3DProps {
  bodyType?: BodyType3D;
  colorHex?: string;
  accentColor?: string;
  lightsOn?: boolean;
  idleMotion?: boolean;
  turntable?: boolean;
}

interface CarProfile {
  bodyLength: number;
  bodyWidth: number;
  wheelBase: number;
  wheelRadius: number;
  wheelWidth: number;
  groundClearance: number;
  roofHeight: number;
  roofRails: boolean;
  shapePoints: [number, number][];
  greenhousePoints: [number, number][];
  rearLightY: number;
  headLightY: number;
  spoiler: boolean;
}

function getProfile(bodyType: BodyType3D): CarProfile {
  switch (bodyType) {
    case "mpv":
      return {
        bodyLength: 4.55,
        bodyWidth: 1.88,
        wheelBase: 2.75,
        wheelRadius: 0.37,
        wheelWidth: 0.25,
        groundClearance: 0.28,
        roofHeight: 1.72,
        roofRails: true,
        rearLightY: 0.94,
        headLightY: 0.78,
        spoiler: true,
        shapePoints: [
          [-2.22, 0.32],
          [2.2, 0.3],
          [2.32, 0.56],
          [2.24, 0.86],
          [1.68, 1.02],
          [1.12, 1.08],
          [0.58, 1.66],
          [-1.58, 1.7],
          [-2.14, 1.5],
          [-2.28, 1.0],
          [-2.26, 0.55],
        ],
        greenhousePoints: [
          [1.06, 1.06],
          [0.54, 1.58],
          [-1.48, 1.61],
          [-1.96, 1.44],
          [-2.04, 1.08],
        ],
      };
    case "suv":
      return {
        bodyLength: 4.35,
        bodyWidth: 1.9,
        wheelBase: 2.66,
        wheelRadius: 0.39,
        wheelWidth: 0.27,
        groundClearance: 0.31,
        roofHeight: 1.62,
        roofRails: true,
        rearLightY: 0.95,
        headLightY: 0.82,
        spoiler: true,
        shapePoints: [
          [-2.12, 0.34],
          [2.1, 0.32],
          [2.22, 0.62],
          [2.16, 0.9],
          [1.62, 1.04],
          [0.98, 1.08],
          [0.44, 1.58],
          [-1.4, 1.6],
          [-1.95, 1.4],
          [-2.16, 0.96],
          [-2.15, 0.58],
        ],
        greenhousePoints: [
          [0.92, 1.08],
          [0.42, 1.5],
          [-1.32, 1.52],
          [-1.8, 1.35],
          [-1.92, 1.08],
        ],
      };
    case "hatchback":
      return {
        bodyLength: 3.9,
        bodyWidth: 1.78,
        wheelBase: 2.48,
        wheelRadius: 0.33,
        wheelWidth: 0.22,
        groundClearance: 0.24,
        roofHeight: 1.46,
        roofRails: false,
        rearLightY: 0.82,
        headLightY: 0.66,
        spoiler: true,
        shapePoints: [
          [-1.88, 0.26],
          [1.85, 0.24],
          [1.98, 0.48],
          [1.9, 0.72],
          [1.38, 0.88],
          [0.86, 0.94],
          [0.24, 1.42],
          [-1.22, 1.44],
          [-1.7, 1.24],
          [-1.94, 0.84],
          [-1.92, 0.46],
        ],
        greenhousePoints: [
          [0.78, 0.94],
          [0.22, 1.34],
          [-1.14, 1.36],
          [-1.56, 1.18],
          [-1.68, 0.94],
        ],
      };
    case "sedan":
    default:
      return {
        bodyLength: 4.45,
        bodyWidth: 1.84,
        wheelBase: 2.7,
        wheelRadius: 0.34,
        wheelWidth: 0.24,
        groundClearance: 0.24,
        roofHeight: 1.4,
        roofRails: false,
        rearLightY: 0.79,
        headLightY: 0.64,
        spoiler: true,
        shapePoints: [
          [-2.16, 0.26],
          [2.12, 0.24],
          [2.26, 0.46],
          [2.18, 0.7],
          [1.56, 0.86],
          [0.92, 0.92],
          [0.3, 1.38],
          [-0.95, 1.38],
          [-1.52, 1.0],
          [-2.08, 0.9],
          [-2.2, 0.54],
        ],
        greenhousePoints: [
          [0.82, 0.92],
          [0.28, 1.3],
          [-0.9, 1.3],
          [-1.4, 0.96],
        ],
      };
  }
}

function buildExtrudedShape(points: [number, number][], width: number, bevelSize = 0.08) {
  const shape = new THREE.Shape();
  shape.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const midX = (prev[0] + curr[0]) * 0.5;
    const midY = (prev[1] + curr[1]) * 0.5;
    shape.quadraticCurveTo(prev[0], prev[1], midX, midY);
  }
  const last = points[points.length - 1];
  shape.quadraticCurveTo(last[0], last[1], points[0][0], points[0][1]);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: width,
    bevelEnabled: true,
    bevelThickness: bevelSize,
    bevelSize: bevelSize,
    bevelSegments: 5,
    curveSegments: 20,
  });
  geo.center();
  return geo;
}

function WheelAssembly({
  position,
  radius,
  width,
  side,
  spinning = false,
}: {
  position: [number, number, number];
  radius: number;
  width: number;
  side: 1 | -1;
  spinning?: boolean;
}) {
  const wheelRef = useRef<THREE.Group>(null);
  const spokeAngles = useMemo(
    () => Array.from({ length: 10 }, (_, i) => (i * Math.PI * 2) / 10),
    []
  );

  useFrame((_state, delta) => {
    if (spinning && wheelRef.current) {
      wheelRef.current.rotation.z -= delta * 0.8;
    }
  });

  return (
    <group position={position}>
      <group ref={wheelRef} rotation={[Math.PI / 2, 0, 0]}>
        {/* Tire */}
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[radius, radius, width, 36]} />
          <meshStandardMaterial color="#0b0e14" roughness={0.85} metalness={0.05} />
        </mesh>
        {/* Outer sidewall bevel */}
        <mesh position={[0, side * (width / 2 - 0.01), 0]}>
          <torusGeometry args={[radius * 0.82, radius * 0.14, 14, 36]} />
          <meshStandardMaterial color="#11151e" roughness={0.78} />
        </mesh>
        {/* Inner dark barrel */}
        <mesh>
          <cylinderGeometry args={[radius * 0.7, radius * 0.7, width + 0.012, 28]} />
          <meshStandardMaterial color="#151c2c" metalness={0.85} roughness={0.28} />
        </mesh>
        {/* Machined rim lip */}
        <mesh position={[0, side * (width / 2 + 0.004), 0]}>
          <torusGeometry args={[radius * 0.69, 0.018, 12, 36]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.14} />
        </mesh>
        {/* 10 Spokes */}
        {spokeAngles.map((angle, idx) => (
          <mesh
            key={idx}
            position={[
              Math.cos(angle) * radius * 0.36,
              side * (width / 2 + 0.002),
              Math.sin(angle) * radius * 0.36,
            ]}
            rotation={[0, -angle, 0]}
          >
            <boxGeometry args={[radius * 0.62, 0.022, 0.032]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? "#dbeafe" : "#64748b"}
              metalness={0.92}
              roughness={0.18}
            />
          </mesh>
        ))}
        {/* Brake rotor */}
        <mesh position={[0, side * (width / 2 - 0.06), 0]}>
          <cylinderGeometry args={[radius * 0.5, radius * 0.5, 0.03, 28]} />
          <meshStandardMaterial color="#64748b" metalness={0.9} roughness={0.35} />
        </mesh>
        {/* Center cap */}
        <mesh position={[0, side * (width / 2 + 0.012), 0]}>
          <cylinderGeometry args={[radius * 0.14, radius * 0.16, 0.03, 20]} />
          <meshStandardMaterial color="#0ea5e9" metalness={0.9} roughness={0.2} />
        </mesh>
      </group>

      {/* Red brake caliper */}
      <mesh position={[-radius * 0.25, radius * 0.05, side * (width / 2 - 0.05)]}>
        <boxGeometry args={[0.13, 0.19, 0.07]} />
        <meshStandardMaterial color="#dc2626" metalness={0.5} roughness={0.3} />
      </mesh>
    </group>
  );
}

export function ProceduralCar3D({
  bodyType = "suv",
  colorHex = "#162d59",
  accentColor = "#38bdf8",
  lightsOn = true,
  idleMotion = true,
  turntable = false,
}: ProceduralCar3DProps) {
  const rootRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const profile = useMemo(() => getProfile(bodyType), [bodyType]);

  const { bodyGeo, glassGeo, bodyCenterY, glassCenterY } = useMemo(() => {
    const bGeo = buildExtrudedShape(profile.shapePoints, profile.bodyWidth - 0.16, 0.1);
    bGeo.computeBoundingBox();
    const bBox = bGeo.boundingBox!;
    const bHeight = bBox.max.y - bBox.min.y;

    const gGeo = buildExtrudedShape(profile.greenhousePoints, profile.bodyWidth - 0.28, 0.055);
    gGeo.computeBoundingBox();

    const maxBodyY = Math.max(...profile.shapePoints.map((p) => p[1]));
    const minBodyY = Math.min(...profile.shapePoints.map((p) => p[1]));
    const centerY = (maxBodyY + minBodyY) / 2;

    const maxGlassY = Math.max(...profile.greenhousePoints.map((p) => p[1]));
    const minGlassY = Math.min(...profile.greenhousePoints.map((p) => p[1]));
    const gCenterY = (maxGlassY + minGlassY) / 2;

    return {
      bodyGeo: bGeo,
      glassGeo: gGeo,
      bodyCenterY: centerY,
      glassCenterY: gCenterY,
      _bHeight: bHeight,
    };
  }, [profile]);

  const frontX = profile.wheelBase / 2;
  const rearX = -profile.wheelBase / 2;
  const wheelZ = profile.bodyWidth / 2 - 0.04;
  const frontNoseX = profile.bodyLength / 2 + 0.06;
  const rearTailX = -profile.bodyLength / 2 - 0.06;

  useFrame((state, delta) => {
    if (turntable && rootRef.current) {
      rootRef.current.rotation.y += delta * 0.28;
    }
    if (idleMotion && bodyRef.current) {
      const t = state.clock.elapsedTime;
      bodyRef.current.position.y = Math.sin(t * 1.4) * 0.008;
    }
  });

  // Orient the car facing toward +Z-ish/right three-quarter hero angle (car built facing +X)
  return (
    <group ref={rootRef} position={[0, 0, 0]}>
      <group ref={bodyRef}>
        {/* Main Sculpted Chassis */}
        <mesh
          geometry={bodyGeo}
          position={[0, bodyCenterY, 0]}
          castShadow
          receiveShadow
        >
          <meshPhysicalMaterial
            color={colorHex}
            metalness={0.72}
            roughness={0.18}
            clearcoat={1.0}
            clearcoatRoughness={0.07}
            reflectivity={1.0}
            envMapIntensity={1.4}
          />
        </mesh>

        {/* Tinted Cabin Greenhouse Glass */}
        <mesh
          geometry={glassGeo}
          position={[
            profile.greenhousePoints.reduce((s, p) => s + p[0], 0) /
              profile.greenhousePoints.length,
            glassCenterY + 0.01,
            0,
          ]}
        >
          <meshPhysicalMaterial
            color="#071121"
            metalness={0.35}
            roughness={0.06}
            clearcoat={1.0}
            clearcoatRoughness={0.03}
            reflectivity={1.0}
            envMapIntensity={1.9}
          />
        </mesh>

        {/* Lower dark aerodynamic skirt / underbody */}
        <mesh position={[0, profile.groundClearance + 0.06, 0]} castShadow>
          <boxGeometry args={[profile.bodyLength * 0.92, 0.14, profile.bodyWidth - 0.1]} />
          <meshStandardMaterial color="#070a12" roughness={0.6} metalness={0.4} />
        </mesh>

        {/* Electric blue subtle side accent sill strip */}
        {([-1, 1] as const).map((side) => (
          <mesh
            key={`sill-${side}`}
            position={[0, profile.groundClearance + 0.12, side * (profile.bodyWidth / 2 - 0.02)]}
          >
            <boxGeometry args={[profile.wheelBase * 0.62, 0.025, 0.025]} />
            <meshStandardMaterial
              color={accentColor}
              emissive={accentColor}
              emissiveIntensity={lightsOn ? 1.1 : 0.1}
              toneMapped={false}
            />
          </mesh>
        ))}

        {/* Wheel Arch Dark Cladding */}
        {(
          [
            [frontX, 1],
            [frontX, -1],
            [rearX, 1],
            [rearX, -1],
          ] as [number, 1 | -1][]
        ).map(([wx, side], i) => (
          <mesh
            key={`arch-${i}`}
            position={[wx, profile.wheelRadius + 0.03, side * (profile.bodyWidth / 2 - 0.13)]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <torusGeometry args={[profile.wheelRadius + 0.075, 0.06, 12, 24, Math.PI]} />
            <meshStandardMaterial color="#090d16" roughness={0.75} metalness={0.25} />
          </mesh>
        ))}

        {/* Front Grille & Splitter */}
        <mesh position={[frontNoseX - 0.04, profile.headLightY - 0.18, 0]}>
          <boxGeometry args={[0.14, 0.28, profile.bodyWidth * 0.56]} />
          <meshStandardMaterial color="#05080f" metalness={0.8} roughness={0.3} />
        </mesh>
        {/* Horizontal Chrome/Electric Grille Bars */}
        {[-0.08, 0, 0.08].map((dy, idx) => (
          <mesh key={`gbar-${idx}`} position={[frontNoseX + 0.02, profile.headLightY - 0.18 + dy, 0]}>
            <boxGeometry args={[0.04, 0.022, profile.bodyWidth * 0.52]} />
            <meshStandardMaterial
              color={idx === 1 ? accentColor : "#94a3b8"}
              metalness={0.9}
              roughness={0.18}
              emissive={idx === 1 && lightsOn ? accentColor : "#000000"}
              emissiveIntensity={idx === 1 && lightsOn ? 0.9 : 0}
            />
          </mesh>
        ))}
        {/* Front lower splitter */}
        <mesh position={[frontNoseX + 0.02, profile.groundClearance + 0.05, 0]}>
          <boxGeometry args={[0.24, 0.045, profile.bodyWidth * 0.88]} />
          <meshStandardMaterial color="#0a0f1d" metalness={0.65} roughness={0.3} />
        </mesh>

        {/* Signature LED Headlights + DRL Blades */}
        {([-1, 1] as const).map((side) => (
          <group key={`hl-${side}`}>
            {/* Main LED DRL strip */}
            <mesh
              position={[frontNoseX - 0.01, profile.headLightY, side * (profile.bodyWidth * 0.34)]}
              rotation={[0, side * -0.18, 0]}
            >
              <boxGeometry args={[0.09, 0.055, 0.42]} />
              <meshStandardMaterial
                color="#e0f2fe"
                emissive="#bae6fd"
                emissiveIntensity={lightsOn ? 3.2 : 0.2}
                toneMapped={false}
              />
            </mesh>
            {/* Projector beam */}
            <mesh
              position={[frontNoseX - 0.02, profile.headLightY - 0.09, side * (profile.bodyWidth * 0.34)]}
              rotation={[0, side * -0.18, 0]}
            >
              <boxGeometry args={[0.08, 0.045, 0.24]} />
              <meshStandardMaterial
                color="#ffffff"
                emissive="#38bdf8"
                emissiveIntensity={lightsOn ? 2.6 : 0.1}
                toneMapped={false}
              />
            </mesh>
            {/* Ground light pool cast by headlight */}
            {lightsOn && (
              <mesh
                position={[frontNoseX + 1.55, 0.012, side * (profile.bodyWidth * 0.36)]}
                rotation={[-Math.PI / 2, 0, -Math.PI / 2]}
              >
                <planeGeometry args={[1.25, 3.1]} />
                <meshBasicMaterial
                  color="#38bdf8"
                  transparent
                  opacity={0.075}
                  blending={THREE.AdditiveBlending}
                  depthWrite={false}
                />
              </mesh>
            )}
          </group>
        ))}

        {/* Full-Width Crimson LED Taillight Bar */}
        <mesh position={[rearTailX + 0.02, profile.rearLightY, 0]}>
          <boxGeometry args={[0.08, 0.05, profile.bodyWidth * 0.78]} />
          <meshStandardMaterial
            color="#ff4d4d"
            emissive="#ef4444"
            emissiveIntensity={lightsOn ? 3.0 : 0.2}
            toneMapped={false}
          />
        </mesh>
        {([-1, 1] as const).map((side) => (
          <mesh
            key={`tl-${side}`}
            position={[rearTailX + 0.03, profile.rearLightY - 0.055, side * (profile.bodyWidth * 0.34)]}
          >
            <boxGeometry args={[0.09, 0.075, 0.28]} />
            <meshStandardMaterial
              color="#ff3333"
              emissive="#dc2626"
              emissiveIntensity={lightsOn ? 2.4 : 0.15}
              toneMapped={false}
            />
          </mesh>
        ))}

        {/* Rear Diffuser + Dual Exhaust Tips */}
        <mesh position={[rearTailX + 0.06, profile.groundClearance + 0.08, 0]}>
          <boxGeometry args={[0.22, 0.16, profile.bodyWidth * 0.78]} />
          <meshStandardMaterial color="#090d16" roughness={0.5} metalness={0.5} />
        </mesh>
        {([-1, 1] as const).map((side) => (
          <mesh
            key={`ex-${side}`}
            position={[rearTailX - 0.02, profile.groundClearance + 0.07, side * 0.56]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.055, 0.055, 0.14, 18]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.18} />
          </mesh>
        ))}

        {/* Aerodynamic Side Mirrors */}
        {([-1, 1] as const).map((side) => (
          <group
            key={`mirror-${side}`}
            position={[0.62, profile.roofHeight - 0.44, side * (profile.bodyWidth / 2 + 0.07)]}
          >
            <mesh castShadow>
              <boxGeometry args={[0.22, 0.11, 0.18]} />
              <meshPhysicalMaterial
                color={colorHex}
                metalness={0.75}
                roughness={0.2}
                clearcoat={1}
              />
            </mesh>
            <mesh position={[0.08, 0, side * 0.02]}>
              <boxGeometry args={[0.07, 0.025, 0.16]} />
              <meshStandardMaterial
                color="#e0f2fe"
                emissive={accentColor}
                emissiveIntensity={lightsOn ? 1.5 : 0}
                toneMapped={false}
              />
            </mesh>
          </group>
        ))}

        {/* Roof Rails for SUV / MPV */}
        {profile.roofRails &&
          ([-1, 1] as const).map((side) => (
            <mesh
              key={`rail-${side}`}
              position={[-0.48, profile.roofHeight + 0.05, side * (profile.bodyWidth * 0.34)]}
              castShadow
            >
              <boxGeometry args={[1.62, 0.045, 0.055]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.92} roughness={0.22} />
            </mesh>
          ))}

        {/* Subtle Roof Spoiler */}
        {profile.spoiler && (
          <mesh position={[-profile.bodyLength * 0.42, profile.roofHeight - 0.02, 0]} castShadow>
            <boxGeometry args={[0.26, 0.045, profile.bodyWidth * 0.66]} />
            <meshPhysicalMaterial color="#0b1222" metalness={0.8} roughness={0.2} clearcoat={1} />
          </mesh>
        )}

        {/* Shark-fin Antenna */}
        <mesh position={[-profile.bodyLength * 0.25, profile.roofHeight + 0.06, 0]} rotation={[0, 0, -0.3]}>
          <coneGeometry args={[0.045, 0.16, 4]} />
          <meshStandardMaterial color="#090d16" metalness={0.8} roughness={0.25} />
        </mesh>

        {/* Flush Door Handles */}
        {([-1, 1] as const).map((side) =>
          [0.12, -0.68].map((hx, idx) => (
            <mesh
              key={`handle-${side}-${idx}`}
              position={[hx, profile.roofHeight - 0.56, side * (profile.bodyWidth / 2 + 0.005)]}
            >
              <boxGeometry args={[0.2, 0.032, 0.025]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
            </mesh>
          ))
        )}
      </group>

      {/* 4 Detailed Wheels */}
      <WheelAssembly
        position={[frontX, profile.wheelRadius, wheelZ]}
        radius={profile.wheelRadius}
        width={profile.wheelWidth}
        side={1}
        spinning={turntable}
      />
      <WheelAssembly
        position={[frontX, profile.wheelRadius, -wheelZ]}
        radius={profile.wheelRadius}
        width={profile.wheelWidth}
        side={-1}
        spinning={turntable}
      />
      <WheelAssembly
        position={[rearX, profile.wheelRadius, wheelZ]}
        radius={profile.wheelRadius}
        width={profile.wheelWidth}
        side={1}
        spinning={turntable}
      />
      <WheelAssembly
        position={[rearX, profile.wheelRadius, -wheelZ]}
        radius={profile.wheelRadius}
        width={profile.wheelWidth}
        side={-1}
        spinning={turntable}
      />
    </group>
  );
}

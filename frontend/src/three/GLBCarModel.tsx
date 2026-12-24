import { Suspense, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import type { BodyType3D } from "../types";
import { ProceduralCar3D } from "./ProceduralCar3D";
import { WebGLErrorBoundary } from "./WebGLErrorBoundary";

function GLBAsset({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  const normalized = useMemo(() => {
    const clone = scene.clone(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const scale = 4.3 / maxDim;
    clone.scale.setScalar(scale);
    clone.position.set(
      -center.x * scale,
      -box.min.y * scale,
      -center.z * scale
    );
    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    return clone;
  }, [scene]);

  return <primitive object={normalized} />;
}

interface CarModel3DProps {
  modelUrl?: string;
  bodyType?: BodyType3D;
  colorHex?: string;
  accentColor?: string;
  lightsOn?: boolean;
  idleMotion?: boolean;
  turntable?: boolean;
}

export function CarModel3D({
  modelUrl,
  bodyType = "suv",
  colorHex = "#162d59",
  accentColor = "#38bdf8",
  lightsOn = true,
  idleMotion = true,
  turntable = false,
}: CarModel3DProps) {
  const fallbackCar = (
    <ProceduralCar3D
      bodyType={bodyType}
      colorHex={colorHex}
      accentColor={accentColor}
      lightsOn={lightsOn}
      idleMotion={idleMotion}
      turntable={turntable}
    />
  );

  if (!modelUrl || !modelUrl.trim()) {
    return fallbackCar;
  }

  return (
    <WebGLErrorBoundary fallback={fallbackCar}>
      <Suspense fallback={fallbackCar}>
        <GLBAsset url={modelUrl} />
      </Suspense>
    </WebGLErrorBoundary>
  );
}

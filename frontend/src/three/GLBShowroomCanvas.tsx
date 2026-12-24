import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls, useGLTF } from "@react-three/drei";
import * as THREE from "three";

function LoadedGLB({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  const normalized = useMemo(() => {
    const clone = scene.clone(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const scale = 4.3 / (Math.max(size.x, size.y, size.z) || 1);
    clone.scale.setScalar(scale);
    clone.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
    return clone;
  }, [scene]);
  return <primitive object={normalized} />;
}

function OrbitWrap({ autoRotate, resetSignal }: { autoRotate: boolean; resetSignal: number }) {
  const ref = useRef<any>(null);
  useEffect(() => {
    ref.current?.reset();
  }, [resetSignal]);
  return (
    <OrbitControls
      ref={ref}
      makeDefault
      enablePan={false}
      autoRotate={autoRotate}
      autoRotateSpeed={1.2}
      minDistance={3.6}
      maxDistance={9}
      target={[0, 0.7, 0]}
    />
  );
}

export function GLBShowroomCanvas({
  modelUrl,
  autoRotate,
  resetSignal,
  ringColor,
}: {
  modelUrl: string;
  autoRotate: boolean;
  resetSignal: number;
  ringColor: string;
}) {
  return (
    <Canvas dpr={[1, 2]} camera={{ position: [4.8, 2.0, 4.9], fov: 36 }} gl={{ alpha: true, antialias: true }}>
      <ambientLight intensity={0.6} />
      <spotLight position={[6, 8, 6]} intensity={2.5} />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3} scale={[12, 2, 1]} position={[0, 6, 0]} rotation={[Math.PI / 2, 0, 0]} />
        <Lightformer form="rect" intensity={2} color={ringColor} scale={[12, 1.5, 1]} position={[0, 2, -6]} />
      </Environment>
      <Suspense fallback={null}>
        <LoadedGLB url={modelUrl} />
      </Suspense>
      <OrbitWrap autoRotate={autoRotate} resetSignal={resetSignal} />
    </Canvas>
  );
}

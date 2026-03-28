import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { useGameStore } from "./store";

export function FlowMeter() {
  const meshRef = useRef<THREE.Mesh>(null!);

  useFrame(() => {
    const flowScore = useGameStore.getState().flowScore;

    if (meshRef.current) {
      const mat = meshRef.current.material as THREE.MeshBasicMaterial;
      // Horizon glow tied to flow score
      mat.opacity = flowScore * 0.35;
      const timeOfDay = useGameStore.getState().timeOfDay;
      // Color shifts from golden to blue-white as time passes
      if (timeOfDay < 0.5) {
        mat.color.setRGB(
          THREE.MathUtils.lerp(1.0, 0.7, timeOfDay * 2),
          THREE.MathUtils.lerp(0.85, 0.85, timeOfDay * 2),
          THREE.MathUtils.lerp(0.3, 0.9, timeOfDay * 2),
        );
      } else {
        mat.color.setRGB(0.5, 0.6, 1.0);
      }
    }
  });

  return (
    <mesh
      ref={meshRef}
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, 0.15, -150]}
    >
      <planeGeometry args={[120, 60]} />
      <meshBasicMaterial
        color="#ffdd80"
        transparent
        opacity={0}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </mesh>
  );
}

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { useGameStore } from "./store";

export function Lighting() {
  const sunRef = useRef<THREE.DirectionalLight>(null!);
  const ambientRef = useRef<THREE.AmbientLight>(null!);

  useFrame(() => {
    const timeOfDay = useGameStore.getState().timeOfDay;

    if (sunRef.current) {
      // Sun color: warm amber at 0, dim grey at 0.5, almost off at 1.0
      if (timeOfDay < 0.5) {
        const t = timeOfDay * 2;
        sunRef.current.color.setRGB(
          THREE.MathUtils.lerp(1.0, 0.5, t),
          THREE.MathUtils.lerp(0.7, 0.5, t),
          THREE.MathUtils.lerp(0.2, 0.5, t),
        );
        sunRef.current.intensity = THREE.MathUtils.lerp(2.5, 0.8, t);
        sunRef.current.position.set(
          THREE.MathUtils.lerp(60, 20, t),
          THREE.MathUtils.lerp(40, 30, t),
          THREE.MathUtils.lerp(-50, -100, t),
        );
      } else {
        const t = (timeOfDay - 0.5) * 2;
        sunRef.current.color.setRGB(
          THREE.MathUtils.lerp(0.5, 0.1, t),
          THREE.MathUtils.lerp(0.5, 0.1, t),
          THREE.MathUtils.lerp(0.5, 0.2, t),
        );
        sunRef.current.intensity = THREE.MathUtils.lerp(0.8, 0.05, t);
      }
    }

    if (ambientRef.current) {
      if (timeOfDay < 0.5) {
        const t = timeOfDay * 2;
        ambientRef.current.color.setRGB(
          THREE.MathUtils.lerp(0.8, 0.5, t),
          THREE.MathUtils.lerp(0.6, 0.5, t),
          THREE.MathUtils.lerp(0.3, 0.5, t),
        );
        ambientRef.current.intensity = THREE.MathUtils.lerp(0.6, 0.3, t);
      } else {
        const t = (timeOfDay - 0.5) * 2;
        ambientRef.current.color.setRGB(
          THREE.MathUtils.lerp(0.5, 0.05, t),
          THREE.MathUtils.lerp(0.5, 0.05, t),
          THREE.MathUtils.lerp(0.5, 0.1, t),
        );
        ambientRef.current.intensity = THREE.MathUtils.lerp(0.3, 0.05, t);
      }
    }
  });

  return (
    <>
      <ambientLight ref={ambientRef} color="#cc9960" intensity={0.6} />
      <directionalLight
        ref={sunRef}
        position={[60, 40, -50]}
        color="#ffb060"
        intensity={2.5}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={0.5}
        shadow-camera-far={500}
        shadow-camera-left={-80}
        shadow-camera-right={80}
        shadow-camera-top={80}
        shadow-camera-bottom={-80}
      />
    </>
  );
}

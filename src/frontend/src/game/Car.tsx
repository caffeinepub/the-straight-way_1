import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { useGameStore } from "./store";

export function Car() {
  const groupRef = useRef<THREE.Group>(null!);
  const tailLightLeftRef = useRef<THREE.Mesh>(null!);
  const tailLightRightRef = useRef<THREE.Mesh>(null!);
  const headLightLeftRef = useRef<THREE.SpotLight>(null!);
  const headLightRightRef = useRef<THREE.SpotLight>(null!);

  const swayRef = useRef(0);
  const prevSpeedRef = useRef(0);

  useFrame((_, delta) => {
    const state = useGameStore.getState();
    const { speed, flowScore, timeOfDay, isAccelerating, isBraking } = state;

    // Sway based on acceleration changes
    const speedChange = speed - prevSpeedRef.current;
    prevSpeedRef.current = speed;
    swayRef.current = THREE.MathUtils.lerp(
      swayRef.current,
      speedChange * 0.02,
      delta * 3,
    );

    if (groupRef.current) {
      groupRef.current.rotation.z = THREE.MathUtils.lerp(
        groupRef.current.rotation.z,
        -swayRef.current * 0.3,
        delta * 4,
      );
      // Subtle pitch on brake/accelerate
      const pitchTarget = isAccelerating ? -0.02 : isBraking ? 0.03 : 0;
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        pitchTarget,
        delta * 3,
      );
    }

    // Tail light glow
    const glowIntensity = flowScore * 2.0;
    if (tailLightLeftRef.current) {
      const mat = tailLightLeftRef.current
        .material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 0.5 + glowIntensity;
    }
    if (tailLightRightRef.current) {
      const mat = tailLightRightRef.current
        .material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 0.5 + glowIntensity;
    }

    // Headlights at night
    const headlightIntensity = timeOfDay > 0.6 ? (timeOfDay - 0.6) / 0.4 : 0;
    if (headLightLeftRef.current) {
      headLightLeftRef.current.intensity = headlightIntensity * 3;
    }
    if (headLightRightRef.current) {
      headLightRightRef.current.intensity = headlightIntensity * 3;
    }

    // Speed vibration
    if (groupRef.current && speed > 10) {
      groupRef.current.position.y =
        0.6 + Math.sin(Date.now() * 0.02) * 0.002 * (speed / 120);
    }
  });

  return (
    <group ref={groupRef} position={[0, 0.6, 0]}>
      {/* Main body */}
      <mesh position={[0, 0, 0]} castShadow>
        <boxGeometry args={[2.0, 0.5, 4.2]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.3} metalness={0.7} />
      </mesh>

      {/* Cabin / roof */}
      <mesh position={[0, 0.5, -0.3]} castShadow>
        <boxGeometry args={[1.6, 0.5, 2.0]} />
        <meshStandardMaterial color="#161616" roughness={0.2} metalness={0.6} />
      </mesh>

      {/* Front bumper */}
      <mesh position={[0, -0.1, 2.2]}>
        <boxGeometry args={[1.9, 0.2, 0.2]} />
        <meshStandardMaterial color="#222222" roughness={0.5} metalness={0.5} />
      </mesh>

      {/* Rear bumper */}
      <mesh position={[0, -0.1, -2.2]}>
        <boxGeometry args={[1.9, 0.2, 0.2]} />
        <meshStandardMaterial color="#222222" roughness={0.5} metalness={0.5} />
      </mesh>

      {/* Windshield glint */}
      <mesh position={[0, 0.55, 0.72]} rotation={[0.35, 0, 0]}>
        <boxGeometry args={[1.5, 0.45, 0.04]} />
        <meshStandardMaterial
          color="#1a2a3a"
          roughness={0.0}
          metalness={0.9}
          transparent
          opacity={0.7}
        />
      </mesh>

      {/* Wheels */}
      {[
        { key: "wfl", pos: [-1.1, -0.25, 1.4] as [number, number, number] },
        { key: "wfr", pos: [1.1, -0.25, 1.4] as [number, number, number] },
        { key: "wrl", pos: [-1.1, -0.25, -1.4] as [number, number, number] },
        { key: "wrr", pos: [1.1, -0.25, -1.4] as [number, number, number] },
      ].map(({ key, pos }) => (
        <mesh key={key} position={pos} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.32, 0.32, 0.22, 12]} />
          <meshStandardMaterial color="#0a0a0a" roughness={0.9} />
        </mesh>
      ))}

      {/* Wheel rims */}
      {[
        { key: "rfl", pos: [-1.1, -0.25, 1.4] as [number, number, number] },
        { key: "rfr", pos: [1.1, -0.25, 1.4] as [number, number, number] },
        { key: "rrl", pos: [-1.1, -0.25, -1.4] as [number, number, number] },
        { key: "rrr", pos: [1.1, -0.25, -1.4] as [number, number, number] },
      ].map(({ key, pos }) => (
        <mesh key={key} position={pos} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.2, 0.2, 0.24, 8]} />
          <meshStandardMaterial
            color="#2a2a2a"
            roughness={0.2}
            metalness={0.8}
          />
        </mesh>
      ))}

      {/* Tail lights */}
      <mesh ref={tailLightLeftRef} position={[-0.7, 0.0, -2.12]}>
        <boxGeometry args={[0.3, 0.12, 0.04]} />
        <meshStandardMaterial
          color="#ff2020"
          emissive="#ff0000"
          emissiveIntensity={0.5}
          roughness={0.3}
          metalness={0.2}
        />
      </mesh>
      <mesh ref={tailLightRightRef} position={[0.7, 0.0, -2.12]}>
        <boxGeometry args={[0.3, 0.12, 0.04]} />
        <meshStandardMaterial
          color="#ff2020"
          emissive="#ff0000"
          emissiveIntensity={0.5}
          roughness={0.3}
          metalness={0.2}
        />
      </mesh>

      {/* Headlights */}
      <mesh position={[-0.6, 0.05, 2.12]}>
        <boxGeometry args={[0.3, 0.12, 0.04]} />
        <meshStandardMaterial
          color="#ffffee"
          emissive="#ffffcc"
          emissiveIntensity={0.3}
          roughness={0.1}
        />
      </mesh>
      <mesh position={[0.6, 0.05, 2.12]}>
        <boxGeometry args={[0.3, 0.12, 0.04]} />
        <meshStandardMaterial
          color="#ffffee"
          emissive="#ffffcc"
          emissiveIntensity={0.3}
          roughness={0.1}
        />
      </mesh>

      {/* Headlight spotlights */}
      <spotLight
        ref={headLightLeftRef}
        position={[-0.6, 0.05, 2.2]}
        target-position={[-0.6, -0.5, 20]}
        angle={0.3}
        penumbra={0.3}
        intensity={0}
        color="#ffffee"
        castShadow
      />
      <spotLight
        ref={headLightRightRef}
        position={[0.6, 0.05, 2.2]}
        target-position={[0.6, -0.5, 20]}
        angle={0.3}
        penumbra={0.3}
        intensity={0}
        color="#ffffee"
        castShadow
      />
    </group>
  );
}

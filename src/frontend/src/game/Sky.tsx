import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { useGameStore } from "./store";

// Sky colors at each phase
const SUNSET_TOP = new THREE.Color("#4a2810");
const SUNSET_HORIZON = new THREE.Color("#d4701a");
const MIST_TOP = new THREE.Color("#8a8a8a");
const MIST_HORIZON = new THREE.Color("#c8c8c8");
const NIGHT_TOP = new THREE.Color("#03030a");
const NIGHT_HORIZON = new THREE.Color("#0a0a1a");

function lerpColor(c1: THREE.Color, c2: THREE.Color, t: number): THREE.Color {
  return new THREE.Color().lerpColors(c1, c2, t);
}

interface SkyColors {
  top: THREE.Color;
  horizon: THREE.Color;
  fogColor: THREE.Color;
  fogNear: number;
  fogFar: number;
}

function getSkyColors(timeOfDay: number): SkyColors {
  if (timeOfDay < 0.5) {
    const t = timeOfDay * 2;
    return {
      top: lerpColor(SUNSET_TOP, MIST_TOP, t),
      horizon: lerpColor(SUNSET_HORIZON, MIST_HORIZON, t),
      fogColor: lerpColor(
        new THREE.Color("#c0601a"),
        new THREE.Color("#b0b0b0"),
        t,
      ),
      fogNear: THREE.MathUtils.lerp(80, 30, t),
      fogFar: THREE.MathUtils.lerp(300, 120, t),
    };
  }
  const t = (timeOfDay - 0.5) * 2;
  return {
    top: lerpColor(MIST_TOP, NIGHT_TOP, t),
    horizon: lerpColor(MIST_HORIZON, NIGHT_HORIZON, t),
    fogColor: lerpColor(
      new THREE.Color("#b0b0b0"),
      new THREE.Color("#05050f"),
      t,
    ),
    fogNear: THREE.MathUtils.lerp(30, 200, t),
    fogFar: THREE.MathUtils.lerp(120, 600, t),
  };
}

export function Sky() {
  const meshRef = useRef<THREE.Mesh>(null!);

  useFrame(({ scene }) => {
    const timeOfDay = useGameStore.getState().timeOfDay;
    const colors = getSkyColors(timeOfDay);

    // Update sky sphere color
    if (meshRef.current) {
      const mat = meshRef.current.material as THREE.MeshBasicMaterial;
      mat.color.set(colors.horizon);
    }

    // Update scene fog
    if (scene.fog instanceof THREE.Fog) {
      scene.fog.color.set(colors.fogColor);
      scene.fog.near = colors.fogNear;
      scene.fog.far = colors.fogFar;
    }
  });

  return (
    <mesh ref={meshRef} scale={[-1, 1, 1]}>
      <sphereGeometry args={[500, 16, 16]} />
      <meshBasicMaterial color={SUNSET_HORIZON} side={THREE.BackSide} />
    </mesh>
  );
}

export function SceneFog() {
  return <fog attach="fog" args={["#c0601a", 80, 300]} />;
}

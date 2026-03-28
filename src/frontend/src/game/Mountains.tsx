import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useGameStore } from "./store";

interface MountainLayerConfig {
  id: string;
  side: "left" | "right";
  xBase: number;
  zStart: number;
  count: number;
  heightRange: [number, number];
  radiusRange: [number, number];
  zSpacing: number;
  speed: number; // parallax multiplier
}

function lerpColor(c1: THREE.Color, c2: THREE.Color, t: number): THREE.Color {
  return new THREE.Color().lerpColors(c1, c2, t);
}

const SUNSET_COLOR = new THREE.Color("#5a3820");
const MIST_COLOR = new THREE.Color("#4a4a4a");
const NIGHT_COLOR = new THREE.Color("#0d0d15");

function getMountainColor(timeOfDay: number): THREE.Color {
  if (timeOfDay < 0.5) {
    return lerpColor(SUNSET_COLOR, MIST_COLOR, timeOfDay * 2);
  }
  return lerpColor(MIST_COLOR, NIGHT_COLOR, (timeOfDay - 0.5) * 2);
}

interface MountainPeakProps {
  position: [number, number, number];
  height: number;
  radius: number;
  colorIndex: number;
}

function MountainPeak({
  position,
  height,
  radius,
  colorIndex,
}: MountainPeakProps) {
  const timeOfDay = useGameStore((s) => s.timeOfDay);
  const meshRef = useRef<THREE.Mesh>(null!);

  useFrame(() => {
    if (meshRef.current) {
      const color = getMountainColor(timeOfDay);
      const darken = 1 - colorIndex * 0.12;
      const mat = meshRef.current.material as THREE.MeshStandardMaterial;
      mat.color.set(color).multiplyScalar(darken);
    }
  });

  const geo = useMemo(
    () => new THREE.ConeGeometry(radius, height, 5, 1),
    [radius, height],
  );

  return (
    <mesh ref={meshRef} geometry={geo} position={position} castShadow>
      <meshStandardMaterial
        color={getMountainColor(0)}
        roughness={0.95}
        metalness={0.0}
      />
    </mesh>
  );
}

const LAYER_CONFIGS: MountainLayerConfig[] = [
  {
    id: "near-left",
    side: "left",
    xBase: -18,
    zStart: -300,
    count: 8,
    heightRange: [30, 60],
    radiusRange: [8, 14],
    zSpacing: 70,
    speed: 0.3,
  },
  {
    id: "near-right",
    side: "right",
    xBase: 18,
    zStart: -280,
    count: 8,
    heightRange: [30, 60],
    radiusRange: [8, 14],
    zSpacing: 70,
    speed: 0.3,
  },
  {
    id: "mid-left",
    side: "left",
    xBase: -50,
    zStart: -400,
    count: 6,
    heightRange: [60, 100],
    radiusRange: [15, 25],
    zSpacing: 100,
    speed: 0.15,
  },
  {
    id: "mid-right",
    side: "right",
    xBase: 50,
    zStart: -380,
    count: 6,
    heightRange: [60, 100],
    radiusRange: [15, 25],
    zSpacing: 100,
    speed: 0.15,
  },
  {
    id: "far-left",
    side: "left",
    xBase: -100,
    zStart: -500,
    count: 5,
    heightRange: [90, 130],
    radiusRange: [25, 40],
    zSpacing: 130,
    speed: 0.05,
  },
  {
    id: "far-right",
    side: "right",
    xBase: 100,
    zStart: -480,
    count: 5,
    heightRange: [90, 130],
    radiusRange: [25, 40],
    zSpacing: 130,
    speed: 0.05,
  },
];

// Seeded pseudo-random for stable positions
function seededRandom(seed: number) {
  const x = Math.sin(seed + 1) * 10000;
  return x - Math.floor(x);
}

interface MountainLayerProps {
  config: MountainLayerConfig;
  layerIndex: number;
}

function MountainLayer({ config, layerIndex }: MountainLayerProps) {
  const groupRef = useRef<THREE.Group>(null!);
  const offsetRef = useRef(0);
  const speed = useGameStore((s) => s.speed);

  const peaks = useMemo(() => {
    return Array.from({ length: config.count }, (_, i) => {
      const seed = layerIndex * 100 + i;
      const r = (v: [number, number]) =>
        v[0] + seededRandom(seed * 3) * (v[1] - v[0]);
      const xJitter = (seededRandom(seed + 1) - 0.5) * 10;
      const sign = config.side === "left" ? -1 : 1;
      return {
        id: `l${layerIndex}-p${i}`,
        x: (config.xBase + xJitter) * sign,
        z: config.zStart - i * config.zSpacing + seededRandom(seed + 2) * 30,
        height: r(config.heightRange),
        radius: r(config.radiusRange),
      };
    });
  }, [config, layerIndex]);

  useFrame((_, delta) => {
    offsetRef.current += (speed / 3.6) * delta * config.speed;
    const wrap = config.count * config.zSpacing;
    if (offsetRef.current > wrap) offsetRef.current -= wrap;
    if (groupRef.current) {
      groupRef.current.position.z = offsetRef.current;
    }
  });

  return (
    <group ref={groupRef}>
      {peaks.map((p) => (
        <MountainPeak
          key={p.id}
          position={[p.x, p.height / 2 - 0.5, p.z]}
          height={p.height}
          radius={p.radius}
          colorIndex={layerIndex}
        />
      ))}
    </group>
  );
}

export function Mountains() {
  return (
    <>
      {LAYER_CONFIGS.map((config, i) => (
        <MountainLayer key={config.id} config={config} layerIndex={i} />
      ))}
    </>
  );
}

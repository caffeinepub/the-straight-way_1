import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import type * as THREE from "three";
import { useGameStore } from "./store";

const ROAD_WIDTH = 12;
const TILE_LENGTH = 80;
const NUM_TILES = 6;
const DASH_COUNT = 20;

function RoadTile({ zOffset }: { zOffset: number }) {
  return (
    <group position={[0, 0, zOffset]}>
      {/* Asphalt */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[ROAD_WIDTH, TILE_LENGTH]} />
        <meshStandardMaterial color="#111111" roughness={0.9} metalness={0.0} />
      </mesh>
      {/* Road edges — subtle lighter grey lines */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[ROAD_WIDTH / 2 - 0.15, 0.005, 0]}
      >
        <planeGeometry args={[0.3, TILE_LENGTH]} />
        <meshStandardMaterial color="#2a2a2a" roughness={1} />
      </mesh>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[-(ROAD_WIDTH / 2 - 0.15), 0.005, 0]}
      >
        <planeGeometry args={[0.3, TILE_LENGTH]} />
        <meshStandardMaterial color="#2a2a2a" roughness={1} />
      </mesh>
    </group>
  );
}

function DashMarkings() {
  const groupRef = useRef<THREE.Group>(null!);
  const speed = useGameStore((s) => s.speed);
  const offsetRef = useRef(0);
  const DASH_SPACING = 8;
  const DASH_HEIGHT = 3;
  const TOTAL_SPAN = DASH_COUNT * DASH_SPACING;

  useFrame((_, delta) => {
    offsetRef.current += (speed / 3.6) * delta;
    if (offsetRef.current > DASH_SPACING) {
      offsetRef.current -= DASH_SPACING;
    }
    if (groupRef.current) {
      groupRef.current.position.z = offsetRef.current;
    }
  });

  const dashPositions = useMemo(() => {
    return Array.from({ length: DASH_COUNT }, (_, i) => -i * DASH_SPACING);
  }, []);

  return (
    <group ref={groupRef}>
      {dashPositions.map((z) => (
        <mesh
          key={`dash-${z}`}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.006, z - TOTAL_SPAN / 2]}
        >
          <planeGeometry args={[0.12, DASH_HEIGHT]} />
          <meshStandardMaterial color="#888888" roughness={1} />
        </mesh>
      ))}
    </group>
  );
}

function GroundExtension() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, -200]}>
      <planeGeometry args={[600, 1000]} />
      <meshStandardMaterial color="#0d0d0d" roughness={1} />
    </mesh>
  );
}

export function Road() {
  const groupRef = useRef<THREE.Group>(null!);
  const speed = useGameStore((s) => s.speed);
  const offsetRef = useRef(0);

  useFrame((_, delta) => {
    // Move road tiles backward to simulate forward movement
    offsetRef.current += (speed / 3.6) * delta;
    if (offsetRef.current >= TILE_LENGTH) {
      offsetRef.current -= TILE_LENGTH;
    }
    if (groupRef.current) {
      groupRef.current.position.z = offsetRef.current;
    }
  });

  const tileOffsets = useMemo(() => {
    return Array.from(
      { length: NUM_TILES },
      (_, i) => i * TILE_LENGTH - (NUM_TILES / 2) * TILE_LENGTH,
    );
  }, []);

  return (
    <>
      <GroundExtension />
      <group ref={groupRef}>
        {tileOffsets.map((z) => (
          <RoadTile key={`tile-${z}`} zOffset={z} />
        ))}
      </group>
      <DashMarkings />
    </>
  );
}

import { Canvas, useFrame } from "@react-three/fiber";
import { CameraRig } from "./CameraRig";
import { Car } from "./Car";
import { FlowMeter } from "./FlowMeter";
import { Lighting } from "./Lighting";
import { Mountains } from "./Mountains";
import { Road } from "./Road";
import { SceneFog, Sky } from "./Sky";
import { useGameStore } from "./store";

function Ticker() {
  const tick = useGameStore((s) => s.tick);
  useFrame((_, delta) => {
    tick(Math.min(delta, 0.1));
  });
  return null;
}

export function GameCanvas() {
  return (
    <Canvas
      camera={{ position: [0, 3, 10], fov: 60, near: 0.1, far: 1000 }}
      shadows
      gl={{ antialias: true, alpha: false }}
      style={{ position: "fixed", inset: 0 }}
      dpr={[1, 2]}
    >
      <SceneFog />
      <Sky />
      <Lighting />
      <Road />
      <Mountains />
      <Car />
      <FlowMeter />
      <CameraRig />
      <Ticker />
    </Canvas>
  );
}

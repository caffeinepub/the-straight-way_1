import { useFrame, useThree } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { useGameStore } from "./store";

const CAM_NEAR_POS = new THREE.Vector3(0, 3, 10);
const CAM_FAR_POS = new THREE.Vector3(0, 7, 18);

export function CameraRig() {
  const { camera } = useThree();
  const targetPosRef = useRef(new THREE.Vector3(0, 3, 10));
  const targetLookRef = useRef(new THREE.Vector3(0, 0.5, -30));

  useFrame((_, delta) => {
    const speed = useGameStore.getState().speed;
    const t = speed / 120;

    // Target position lerp based on speed
    targetPosRef.current.lerpVectors(CAM_NEAR_POS, CAM_FAR_POS, t);

    // Camera position smoothly follows
    camera.position.lerp(targetPosRef.current, delta * 1.5);

    // FOV interpolation
    const perspCamera = camera as THREE.PerspectiveCamera;
    const targetFov = THREE.MathUtils.lerp(60, 75, t);
    perspCamera.fov = THREE.MathUtils.lerp(
      perspCamera.fov,
      targetFov,
      delta * 1.5,
    );
    perspCamera.updateProjectionMatrix();

    // Look at smooth target
    const lookTarget = new THREE.Vector3(
      THREE.MathUtils.lerp(0, 0, t),
      THREE.MathUtils.lerp(0.5, 1.5, t),
      THREE.MathUtils.lerp(-20, -40, t),
    );
    targetLookRef.current.lerp(lookTarget, delta * 2);
    camera.lookAt(targetLookRef.current);
  });

  return null;
}

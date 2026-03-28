import { useEffect, useRef } from "react";
import { useGameStore } from "./store";

export function Controls() {
  const touchZoneRef = useRef<{ left: boolean; right: boolean }>({
    left: false,
    right: false,
  });

  useEffect(() => {
    const {
      setAccelerating,
      setBraking,
      startSession,
      togglePhotoMode,
      cycleRadio,
    } = useGameStore.getState();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      switch (e.code) {
        case "Space":
        case "ArrowUp":
          e.preventDefault();
          startSession();
          setAccelerating(true);
          break;
        case "ArrowDown":
        case "KeyS":
          e.preventDefault();
          setBraking(true);
          break;
        case "KeyP":
          togglePhotoMode();
          break;
        case "KeyR":
          cycleRadio();
          break;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      switch (e.code) {
        case "Space":
        case "ArrowUp":
          setAccelerating(false);
          break;
        case "ArrowDown":
        case "KeyS":
          setBraking(false);
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    // Touch controls
    const handleTouchStart = (e: TouchEvent) => {
      const { setAccelerating, setBraking, startSession } =
        useGameStore.getState();
      startSession();
      for (let i = 0; i < e.changedTouches.length; i++) {
        const touch = e.changedTouches[i];
        const isLeft = touch.clientX < window.innerWidth / 2;
        if (isLeft) {
          touchZoneRef.current.left = true;
          setBraking(true);
        } else {
          touchZoneRef.current.right = true;
          setAccelerating(true);
        }
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      const { setAccelerating, setBraking } = useGameStore.getState();
      for (let i = 0; i < e.changedTouches.length; i++) {
        const touch = e.changedTouches[i];
        const isLeft = touch.clientX < window.innerWidth / 2;
        if (isLeft) {
          touchZoneRef.current.left = false;
          setBraking(false);
        } else {
          touchZoneRef.current.right = false;
          setAccelerating(false);
        }
      }
    };

    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchend", handleTouchEnd, { passive: true });

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchend", handleTouchEnd);
    };
  }, []);

  return null;
}

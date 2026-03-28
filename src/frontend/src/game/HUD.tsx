import { useEffect, useRef } from "react";
import { useGameStore } from "./store";

const CHANNEL_NAMES = ["silence", "valley mist", "night wind", "travelers"];

export function HUD() {
  const isPhotoMode = useGameStore((s) => s.isPhotoMode);
  const speed = useGameStore((s) => s.speed);
  const flowScore = useGameStore((s) => s.flowScore);
  const radioChannel = useGameStore((s) => s.radioChannel);
  const sessionStarted = useGameStore((s) => s.sessionStarted);
  const dotRef = useRef<HTMLSpanElement>(null!);

  // Pulse the flow dot
  useEffect(() => {
    let rafId: number;
    const animate = () => {
      if (dotRef.current && flowScore > 0.7) {
        const scale = 1 + Math.sin(Date.now() * 0.004) * 0.3;
        dotRef.current.style.transform = `scale(${scale})`;
        dotRef.current.style.opacity = String(0.3 + (flowScore - 0.7) * 1.5);
      } else if (dotRef.current) {
        dotRef.current.style.opacity = "0";
      }
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, [flowScore]);

  if (isPhotoMode) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        pointerEvents: "none",
        zIndex: 10,
        fontFamily: "'Fraunces', Georgia, serif",
      }}
    >
      {/* Speed indicator — bottom center */}
      <div
        style={{
          position: "absolute",
          bottom: "2.5rem",
          left: "50%",
          transform: "translateX(-50%)",
          color: "rgba(255,255,255,0.40)",
          fontSize: "0.875rem",
          letterSpacing: "0.15em",
          fontWeight: 300,
          userSelect: "none",
        }}
      >
        {Math.round(speed)} km/h
      </div>

      {/* Radio channel — top right */}
      {sessionStarted && (
        <div
          style={{
            position: "absolute",
            top: "1.5rem",
            right: "2rem",
            color: "rgba(255,255,255,0.25)",
            fontSize: "0.7rem",
            letterSpacing: "0.2em",
            textTransform: "lowercase",
            userSelect: "none",
          }}
          data-ocid="hud.panel"
        >
          {CHANNEL_NAMES[radioChannel]}
        </div>
      )}

      {/* Flow dot — center */}
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
        }}
      >
        <span
          ref={dotRef}
          style={{
            color: "rgba(255,220,120,0.0)",
            fontSize: "1.2rem",
            display: "inline-block",
            transition: "opacity 0.5s ease",
          }}
        >
          ·
        </span>
      </div>

      {/* Photo mode hint — very faint */}
      {!sessionStarted && (
        <div
          style={{
            position: "absolute",
            bottom: "5rem",
            left: "50%",
            transform: "translateX(-50%)",
            color: "rgba(255,255,255,0.15)",
            fontSize: "0.65rem",
            letterSpacing: "0.3em",
            textTransform: "uppercase",
            userSelect: "none",
          }}
        >
          P — photo mode · R — radio
        </div>
      )}

      {/* Distance — very faint, bottom left */}
      {sessionStarted && (
        <div
          style={{
            position: "absolute",
            bottom: "2.5rem",
            left: "2.5rem",
            color: "rgba(255,255,255,0.18)",
            fontSize: "0.65rem",
            letterSpacing: "0.2em",
            userSelect: "none",
          }}
        >
          {useGameStore.getState().distanceKm.toFixed(1)} km
        </div>
      )}
    </div>
  );
}

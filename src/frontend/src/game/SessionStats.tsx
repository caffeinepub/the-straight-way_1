import { createActorWithConfig } from "@/config";
import { useEffect, useRef } from "react";
import { useGameStore } from "./store";

const IDLE_THRESHOLD = 10; // seconds before showing end screen

export function SessionStats() {
  const idleTime = useGameStore((s) => s.idleTime);
  const distanceKm = useGameStore((s) => s.distanceKm);
  const flowStreak = useGameStore((s) => s.flowStreak);
  const bestStreak = useGameStore((s) => s.bestStreak);
  const sessionStarted = useGameStore((s) => s.sessionStarted);
  const sessionRecorded = useGameStore((s) => s.sessionRecorded);
  const markSessionRecorded = useGameStore((s) => s.markSessionRecorded);
  const resetSession = useGameStore((s) => s.resetSession);
  const recordedRef = useRef(false);

  const showEndScreen = sessionStarted && idleTime >= IDLE_THRESHOLD;

  // Record session when idle threshold hit
  useEffect(() => {
    if (showEndScreen && !sessionRecorded && !recordedRef.current) {
      recordedRef.current = true;
      markSessionRecorded();
      const flowTimeSec = BigInt(Math.floor(flowStreak));
      const bestStreakSec = BigInt(Math.floor(bestStreak));
      createActorWithConfig()
        .then((actor) =>
          actor.recordSession(distanceKm, flowTimeSec, bestStreakSec),
        )
        .catch(() => {
          // Silent fail — offline or not authenticated
        });
    }
  }, [
    showEndScreen,
    sessionRecorded,
    distanceKm,
    flowStreak,
    bestStreak,
    markSessionRecorded,
  ]);

  // Also record on page unload
  useEffect(() => {
    const handleUnload = () => {
      const state = useGameStore.getState();
      if (
        state.sessionStarted &&
        !state.sessionRecorded &&
        state.distanceKm > 0
      ) {
        const flowTimeSec = BigInt(Math.floor(state.flowStreak));
        const bestStreakSec = BigInt(Math.floor(state.bestStreak));
        createActorWithConfig()
          .then((actor) =>
            actor.recordSession(state.distanceKm, flowTimeSec, bestStreakSec),
          )
          .catch(() => {});
      }
    };
    window.addEventListener("beforeunload", handleUnload);
    return () => window.removeEventListener("beforeunload", handleUnload);
  }, []);

  if (!showEndScreen) return null;

  return (
    <div
      data-ocid="session.panel"
      style={{
        position: "fixed",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(0,0,0,0.6)",
        zIndex: 30,
        fontFamily: "'Fraunces', Georgia, serif",
        pointerEvents: "auto",
      }}
    >
      <div
        style={{
          textAlign: "center",
          color: "rgba(255,255,255,0.7)",
          display: "flex",
          flexDirection: "column",
          gap: "1.5rem",
          alignItems: "center",
        }}
      >
        <div
          style={{
            fontSize: "0.6rem",
            letterSpacing: "0.4em",
            textTransform: "uppercase",
            color: "rgba(255,255,255,0.3)",
          }}
        >
          the road continues
        </div>

        <div style={{ display: "flex", gap: "4rem" }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "0.3rem",
              alignItems: "center",
            }}
          >
            <span
              style={{
                fontSize: "2.5rem",
                fontWeight: 300,
                color: "rgba(255,220,120,0.8)",
              }}
            >
              {distanceKm.toFixed(1)}
            </span>
            <span
              style={{
                fontSize: "0.6rem",
                letterSpacing: "0.3em",
                textTransform: "uppercase",
                color: "rgba(255,255,255,0.25)",
              }}
            >
              km traveled
            </span>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "0.3rem",
              alignItems: "center",
            }}
          >
            <span
              style={{
                fontSize: "2.5rem",
                fontWeight: 300,
                color: "rgba(180,220,255,0.8)",
              }}
            >
              {Math.floor(bestStreak)}
            </span>
            <span
              style={{
                fontSize: "0.6rem",
                letterSpacing: "0.3em",
                textTransform: "uppercase",
                color: "rgba(255,255,255,0.25)",
              }}
            >
              s in flow
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            recordedRef.current = false;
            resetSession();
          }}
          data-ocid="session.primary_button"
          style={{
            background: "transparent",
            border: "1px solid rgba(255,255,255,0.15)",
            color: "rgba(255,255,255,0.4)",
            padding: "0.75rem 2.5rem",
            fontFamily: "'Fraunces', Georgia, serif",
            fontSize: "0.75rem",
            letterSpacing: "0.3em",
            textTransform: "uppercase",
            cursor: "pointer",
            marginTop: "1rem",
          }}
        >
          drive again
        </button>
      </div>
    </div>
  );
}

import { useEffect, useState } from "react";
import { Controls } from "./game/Controls";
import { GameCanvas } from "./game/GameCanvas";
import { HUD } from "./game/HUD";
import { RadioPanel } from "./game/RadioPanel";
import { SessionStats } from "./game/SessionStats";
import { SoundEngine } from "./game/SoundEngine";
import { useGameStore } from "./game/store";

function StartScreen() {
  const sessionStarted = useGameStore((s) => s.sessionStarted);
  const startSession = useGameStore((s) => s.startSession);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (sessionStarted && !fading) {
      setFading(true);
    }
  }, [sessionStarted, fading]);

  const handleStart = () => {
    startSession();
  };

  return (
    <div
      data-ocid="start.panel"
      style={{
        position: "fixed",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        gap: "1.5rem",
        zIndex: 50,
        pointerEvents: sessionStarted ? "none" : "auto",
        opacity: fading ? 0 : 1,
        transition: "opacity 2.5s ease",
        background: "transparent",
        fontFamily: "'Fraunces', Georgia, serif",
      }}
    >
      <h1
        style={{
          color: "rgba(255,255,255,0.82)",
          fontSize: "clamp(2rem, 5vw, 3.5rem)",
          fontWeight: 300,
          letterSpacing: "0.15em",
          margin: 0,
          textAlign: "center",
        }}
      >
        The Straight Way
      </h1>

      <p
        style={{
          color: "rgba(255,255,255,0.28)",
          fontSize: "0.75rem",
          letterSpacing: "0.35em",
          textTransform: "lowercase",
          margin: 0,
        }}
      >
        press space to begin
      </p>

      <button
        type="button"
        onClick={handleStart}
        data-ocid="start.primary_button"
        style={{
          marginTop: "2rem",
          background: "transparent",
          border: "1px solid rgba(255,255,255,0.12)",
          color: "rgba(255,255,255,0.3)",
          padding: "0.75rem 3rem",
          fontFamily: "'Fraunces', Georgia, serif",
          fontSize: "0.7rem",
          letterSpacing: "0.35em",
          textTransform: "lowercase",
          cursor: "pointer",
          transition: "all 0.3s ease",
        }}
        onMouseEnter={(e) => {
          (e.target as HTMLButtonElement).style.color = "rgba(255,255,255,0.7)";
          (e.target as HTMLButtonElement).style.borderColor =
            "rgba(255,255,255,0.35)";
        }}
        onMouseLeave={(e) => {
          (e.target as HTMLButtonElement).style.color = "rgba(255,255,255,0.3)";
          (e.target as HTMLButtonElement).style.borderColor =
            "rgba(255,255,255,0.12)";
        }}
      >
        begin
      </button>

      <div
        style={{
          position: "absolute",
          bottom: "3rem",
          left: "50%",
          transform: "translateX(-50%)",
          display: "flex",
          gap: "3rem",
          color: "rgba(255,255,255,0.15)",
          fontSize: "0.6rem",
          letterSpacing: "0.25em",
          textTransform: "uppercase",
        }}
      >
        <span>space / ↑ — accelerate</span>
        <span>↓ / s — brake</span>
        <span>r — radio</span>
        <span>p — photo</span>
      </div>
    </div>
  );
}

function Footer() {
  const isPhotoMode = useGameStore((s) => s.isPhotoMode);
  const year = new Date().getFullYear();
  const hostname =
    typeof window !== "undefined" ? window.location.hostname : "";

  if (isPhotoMode) return null;

  return (
    <footer
      style={{
        position: "fixed",
        bottom: "1rem",
        right: "2rem",
        zIndex: 10,
        pointerEvents: "none",
        fontFamily: "'Fraunces', Georgia, serif",
        fontSize: "0.55rem",
        letterSpacing: "0.15em",
        color: "rgba(255,255,255,0.12)",
      }}
    >
      <a
        href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(hostname)}`}
        target="_blank"
        rel="noopener noreferrer"
        style={{
          color: "inherit",
          textDecoration: "none",
          pointerEvents: "auto",
        }}
      >
        © {year}. built with ♥ using caffeine.ai
      </a>
    </footer>
  );
}

export default function App() {
  const sessionStarted = useGameStore((s) => s.sessionStarted);

  return (
    <div
      style={{
        width: "100vw",
        height: "100vh",
        overflow: "hidden",
        background: "#050508",
      }}
    >
      <GameCanvas />
      <Controls />
      <SoundEngine />
      {!sessionStarted && <StartScreen />}
      <HUD />
      <RadioPanel />
      <SessionStats />
      <Footer />
    </div>
  );
}

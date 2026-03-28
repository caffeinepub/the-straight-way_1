import { useCallback, useEffect, useRef, useState } from "react";
import { useGameStore } from "./store";

const CHANNEL_NAMES = ["silence", "valley mist", "night wind", "travelers"];
const CHANNEL_DESCRIPTIONS = [
  "the road, the wind, nothing more",
  "soft mist rolling across the ridge",
  "the dark hum of mountain air",
  "faint whispers of those who came before",
];

export function RadioPanel() {
  const [isVisible, setIsVisible] = useState(false);
  const radioChannel = useGameStore((s) => s.radioChannel);
  const setRadioChannel = useGameStore((s) => s.setRadioChannel);
  const isPhotoMode = useGameStore((s) => s.isPhotoMode);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showPanel = useCallback(() => {
    setIsVisible(true);
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => setIsVisible(false), 3000);
  }, []);

  const handleChannelSelect = (ch: number) => {
    setRadioChannel(ch);
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => setIsVisible(false), 2000);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "KeyR") {
        showPanel();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
  }, [showPanel]);

  if (isPhotoMode) return null;

  return (
    <>
      {/* Radio toggle button — top left */}
      <button
        type="button"
        onClick={showPanel}
        data-ocid="radio.open_modal_button"
        style={{
          position: "fixed",
          top: "1.5rem",
          left: "2rem",
          background: "transparent",
          border: "none",
          color: "rgba(255,255,255,0.2)",
          fontSize: "0.65rem",
          letterSpacing: "0.3em",
          fontFamily: "'Fraunces', Georgia, serif",
          cursor: "pointer",
          padding: "0.5rem",
          zIndex: 20,
          textTransform: "uppercase",
          pointerEvents: "auto",
        }}
      >
        radio
      </button>

      {/* Radio panel overlay */}
      <div
        data-ocid="radio.panel"
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          padding: "3rem 2rem 4rem",
          background:
            "linear-gradient(to top, rgba(0,0,0,0.85) 0%, transparent 100%)",
          transform: isVisible ? "translateY(0)" : "translateY(100%)",
          transition: "transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)",
          zIndex: 20,
          pointerEvents: isVisible ? "auto" : "none",
          fontFamily: "'Fraunces', Georgia, serif",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "0.75rem",
            maxWidth: "360px",
            margin: "0 auto",
          }}
        >
          {CHANNEL_NAMES.map((name, i) => (
            <button
              // biome-ignore lint/suspicious/noArrayIndexKey: stable static list
              key={i}
              type="button"
              onClick={() => handleChannelSelect(i)}
              data-ocid="radio.tab"
              style={{
                background: "transparent",
                border: "none",
                cursor: "pointer",
                textAlign: "left",
                padding: "0.5rem 0",
                display: "flex",
                flexDirection: "column",
                gap: "0.1rem",
              }}
            >
              <span
                style={{
                  color:
                    radioChannel === i
                      ? "rgba(255,220,120,0.9)"
                      : "rgba(255,255,255,0.4)",
                  fontSize: "0.875rem",
                  letterSpacing: "0.1em",
                  transition: "color 0.3s ease",
                  textTransform: "lowercase",
                }}
              >
                {i === radioChannel ? "▸ " : "  "}
                {name}
              </span>
              <span
                style={{
                  color: "rgba(255,255,255,0.2)",
                  fontSize: "0.65rem",
                  letterSpacing: "0.05em",
                  paddingLeft: "1rem",
                }}
              >
                {CHANNEL_DESCRIPTIONS[i]}
              </span>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

import { useEffect, useRef } from "react";
import { useGameStore } from "./store";

const RADIO_CHANNELS = [
  null, // silence
  { freq: 60, type: "sine" as OscillatorType, name: "valley mist" },
  { freq: 40, type: "sawtooth" as OscillatorType, name: "night wind" },
  { freq: 80, type: "triangle" as OscillatorType, name: "travelers" },
];

export function SoundEngine() {
  const audioCtxRef = useRef<AudioContext | null>(null);
  const engineOscRef = useRef<OscillatorNode | null>(null);
  const engineGainRef = useRef<GainNode | null>(null);
  const windGainRef = useRef<GainNode | null>(null);
  const ambientOscRef = useRef<OscillatorNode | null>(null);
  const ambientGainRef = useRef<GainNode | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const initializedRef = useRef(false);

  useEffect(() => {
    const initAudio = () => {
      if (initializedRef.current) return;
      initializedRef.current = true;

      const ctx = new AudioContext();
      audioCtxRef.current = ctx;

      masterGainRef.current = ctx.createGain();
      masterGainRef.current.gain.value = 0.5;
      masterGainRef.current.connect(ctx.destination);

      // Engine: sawtooth oscillator
      const engineOsc = ctx.createOscillator();
      engineOsc.type = "sawtooth";
      engineOsc.frequency.value = 60;
      const engineGain = ctx.createGain();
      engineGain.gain.value = 0.0;
      // Low-pass filter for muffled engine sound
      const engineFilter = ctx.createBiquadFilter();
      engineFilter.type = "lowpass";
      engineFilter.frequency.value = 400;
      engineOsc.connect(engineFilter);
      engineFilter.connect(engineGain);
      engineGain.connect(masterGainRef.current);
      engineOsc.start();
      engineOscRef.current = engineOsc;
      engineGainRef.current = engineGain;

      // Wind: white noise
      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const windSource = ctx.createBufferSource();
      windSource.buffer = noiseBuffer;
      windSource.loop = true;
      const windFilter = ctx.createBiquadFilter();
      windFilter.type = "highpass";
      windFilter.frequency.value = 800;
      const windGain = ctx.createGain();
      windGain.gain.value = 0.0;
      windSource.connect(windFilter);
      windFilter.connect(windGain);
      windGain.connect(masterGainRef.current);
      windSource.start();
      windGainRef.current = windGain;

      // Ambient drone
      const ambientOsc = ctx.createOscillator();
      ambientOsc.type = "sine";
      ambientOsc.frequency.value = 60;
      const ambientGain = ctx.createGain();
      ambientGain.gain.value = 0.0;
      const ambientFilter = ctx.createBiquadFilter();
      ambientFilter.type = "lowpass";
      ambientFilter.frequency.value = 200;
      ambientOsc.connect(ambientFilter);
      ambientFilter.connect(ambientGain);
      ambientGain.connect(masterGainRef.current);
      ambientOsc.start();
      ambientOscRef.current = ambientOsc;
      ambientGainRef.current = ambientGain;

      // Animate audio parameters
      const animateAudio = () => {
        const state = useGameStore.getState();
        const { speed, radioChannel, sessionStarted } = state;
        const t = speed / 120;

        if (!sessionStarted) {
          if (engineGainRef.current) engineGainRef.current.gain.value = 0;
          if (windGainRef.current) windGainRef.current.gain.value = 0;
          animFrameRef.current = requestAnimationFrame(animateAudio);
          return;
        }

        // Engine hum
        if (engineOscRef.current && engineGainRef.current) {
          engineOscRef.current.frequency.value = 55 + t * 30;
          engineOscRef.current.detune.value = Math.sin(Date.now() * 0.002) * 8;
          engineGainRef.current.gain.value = 0.03 + t * 0.12;
        }

        // Wind
        if (windGainRef.current) {
          windGainRef.current.gain.value = t ** 2 * 0.15;
        }

        // Ambient channel
        if (ambientOscRef.current && ambientGainRef.current) {
          const channel = RADIO_CHANNELS[radioChannel];
          if (channel) {
            ambientOscRef.current.frequency.value = channel.freq;
            ambientOscRef.current.type = channel.type;
            ambientGainRef.current.gain.value = 0.04;
          } else {
            ambientGainRef.current.gain.value = 0;
          }
        }

        animFrameRef.current = requestAnimationFrame(animateAudio);
      };
      animFrameRef.current = requestAnimationFrame(animateAudio);

      // Handle tab visibility
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
          ctx.suspend();
        } else {
          ctx.resume();
        }
      });
    };

    // Init on first user interaction
    const handler = () => {
      if (audioCtxRef.current) {
        audioCtxRef.current.resume();
      } else {
        initAudio();
      }
    };
    document.addEventListener("keydown", handler, { once: false });
    document.addEventListener("pointerdown", handler, { once: false });

    return () => {
      document.removeEventListener("keydown", handler);
      document.removeEventListener("pointerdown", handler);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      if (audioCtxRef.current) audioCtxRef.current.close();
    };
  }, []);

  return null;
}

import { create } from "zustand";

export interface GameState {
  speed: number;
  targetSpeed: number;
  flowScore: number;
  flowStreak: number;
  bestStreak: number;
  distanceKm: number;
  timeOfDay: number;
  sessionStarted: boolean;
  isPhotoMode: boolean;
  radioChannel: number;
  isAccelerating: boolean;
  isBraking: boolean;
  lastSpeedSample: number;
  idleTime: number;
  sessionRecorded: boolean;
}

export interface GameActions {
  setAccelerating: (value: boolean) => void;
  setBraking: (value: boolean) => void;
  tick: (dt: number) => void;
  togglePhotoMode: () => void;
  cycleRadio: () => void;
  setRadioChannel: (channel: number) => void;
  startSession: () => void;
  resetSession: () => void;
  markSessionRecorded: () => void;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const useGameStore = create<GameState & GameActions>((set, get) => ({
  speed: 0,
  targetSpeed: 0,
  flowScore: 0,
  flowStreak: 0,
  bestStreak: 0,
  distanceKm: 0,
  timeOfDay: 0,
  sessionStarted: false,
  isPhotoMode: false,
  radioChannel: 0,
  isAccelerating: false,
  isBraking: false,
  lastSpeedSample: 0,
  idleTime: 0,
  sessionRecorded: false,

  setAccelerating: (value) => set({ isAccelerating: value }),
  setBraking: (value) => set({ isBraking: value }),

  togglePhotoMode: () => set((state) => ({ isPhotoMode: !state.isPhotoMode })),

  cycleRadio: () =>
    set((state) => ({ radioChannel: (state.radioChannel + 1) % 4 })),
  setRadioChannel: (channel) => set({ radioChannel: channel }),

  startSession: () => set({ sessionStarted: true, sessionRecorded: false }),
  resetSession: () =>
    set({
      speed: 0,
      targetSpeed: 0,
      flowScore: 0,
      flowStreak: 0,
      distanceKm: 0,
      timeOfDay: 0,
      sessionStarted: false,
      isPhotoMode: false,
      radioChannel: 0,
      isAccelerating: false,
      isBraking: false,
      lastSpeedSample: 0,
      idleTime: 0,
      sessionRecorded: false,
    }),

  markSessionRecorded: () => set({ sessionRecorded: true }),

  tick: (dt) => {
    const state = get();
    if (!state.sessionStarted) return;

    let {
      targetSpeed,
      speed,
      flowScore,
      flowStreak,
      bestStreak,
      distanceKm,
      timeOfDay,
      lastSpeedSample,
      idleTime,
    } = state;

    // Acceleration / braking
    if (state.isAccelerating) {
      targetSpeed = Math.min(targetSpeed + 15 * dt, 120);
    } else if (state.isBraking) {
      targetSpeed = Math.max(targetSpeed - 30 * dt, 0);
    } else {
      targetSpeed = Math.max(targetSpeed - 5 * dt, 0);
    }

    // Smooth speed
    speed = lerp(speed, targetSpeed, dt * 2);

    // Distance
    distanceKm += (speed / 3600) * dt;

    // Time of day — 5 min full cycle
    timeOfDay = Math.min(timeOfDay + dt / 300, 1.0);

    // Flow detection
    const speedDelta = Math.abs(speed - lastSpeedSample);
    if (speedDelta < 2 && speed > 20) {
      flowScore = Math.min(flowScore + dt * 0.1, 1.0);
      flowStreak += dt;
    } else {
      flowScore = Math.max(flowScore - dt * 0.3, 0);
      if (speedDelta >= 2) {
        flowStreak = 0;
      }
    }
    bestStreak = Math.max(bestStreak, flowStreak);

    // Idle time tracking
    if (speed < 1) {
      idleTime += dt;
    } else {
      idleTime = 0;
    }

    set({
      speed,
      targetSpeed,
      flowScore,
      flowStreak,
      bestStreak,
      distanceKm,
      timeOfDay,
      lastSpeedSample: speed,
      idleTime,
    });
  },
}));

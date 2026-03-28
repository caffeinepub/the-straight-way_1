# The Straight Way

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- A 3D browser game built with React Three Fiber
- Procedurally generated infinite straight mountain road
- A car that moves forward automatically; player controls only acceleration (Space/Up Arrow) and braking (Down Arrow / S)
- Dynamic third-person camera that pulls back and rises with speed
- Day-to-night time cycle: golden afternoon → mountain mist → quiet night
- "Flow Meter" system: tracks smooth consistent speed; grows as glow on car tail lights and horizon aura; resets on jagged input
- Web Audio API engine hum, wind sound (pitch/volume tied to speed), ambient environmental sounds
- Radio interaction: cycles through ambient soundscape channels (mist, night, valley, silence)
- Photo Mode: hides all UI for a clean screenshot moment
- Minimal HUD: only speed shown subtly at bottom; no score, no timers
- Backend: persists photo mode snapshots count and session statistics (distance traveled, flow time, best flow streak)

### Modify
- N/A (new project)

### Remove
- N/A (new project)

## Implementation Plan

### Backend (Motoko)
- `recordSession(distanceKm: Float, flowSeconds: Nat, bestStreak: Nat)` — saves session stats per user
- `getSessions()` — returns list of past sessions for the calling user
- `getStats()` — returns aggregate stats (total distance, total flow time, best streak)

### Frontend (React Three Fiber)
- `GameCanvas` — main R3F Canvas with scene, lighting, fog
- `Road` — infinite tiling road mesh (black tarmac geometry, road markings), procedural infinite scroll
- `Mountains` — instanced mountain geometry on both sides; imposing, layered depth
- `Car` — simple low-poly car mesh with emissive tail lights; flow glow effect on lights
- `CameraRig` — useFrame-driven camera that interpolates position/FOV based on speed
- `TimeOfDay` — manages sky color, ambient light, directional light, fog density across three phases
- `FlowMeter` — tracks speed smoothness; emits glow intensity value consumed by Car and horizon
- `SoundEngine` — Web Audio API nodes: engine oscillator, wind noise node, ambient one-shot sounds
- `RadioPanel` — subtle slide-up panel; cycles 4 ambient channels; R key or on-screen button
- `PhotoMode` — P key or button hides all UI overlays; shows "capture" hint
- `HUD` — minimal bottom-center speed display using monospace font; fades when in flow
- `SessionTracker` — on unmount/pause calls backend to record session data

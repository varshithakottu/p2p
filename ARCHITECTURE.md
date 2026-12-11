# Architecture Specification — SignBridge Omni

## 1. System Overview
SignBridge Omni employs a **browser-first, privacy-centric architecture** designed to run without mandatory cloud dependencies.

```
       +-----------------------------------------------------------+
       |               SignBridge Omni Client Runtime              |
       |                                                           |
       |   +-------------------+          +--------------------+   |
       |   | DOM Page Scanner  |          | Air-Touch Vision   |   |
       |   | (Safe Inspection) |          | (Local WebCam/WASM)|   |
       |   +---------+---------+          +---------+----------+   |
       |             |                              |              |
       |             v                              v              |
       |   +-------------------+          +--------------------+   |
       |   | Privacy Firewall  | <======> | Gesture Classifier |   |
       |   |  & Local Vault    |          |  & Cursor Engine   |   |
       |   +---------+---------+          +--------------------+   |
       |             |                                             |
       |      [Privacy Gate]                                       |
       |     /              \                                      |
       |  (Sensitive)     (Public)                                 |
       |   /                  \                                    |
       |  v                    v                                   |
       | Local Engine    Optional Cloud Proxy                      |
       | + ISL Avatar    (Express /api/explain)                    |
       | + Speech Synth                                            |
       +-----------------------------------------------------------+
```

## 2. Module Boundaries

### Module A — DOM Page Scanner (`src/modules/scanner/`)
- Traverses visible DOM elements on active page.
- Resolves inputs to nearest labels, `aria-labelledby`, and `aria-label`.
- Sanitizes and limits string lengths to avoid denial-of-service memory allocations.
- Never inspects, logs, or stores values inside password or sensitive credential inputs.

### Module B & C — Language Processing & Audio (`src/modules/language/` & `src/modules/audio/`)
- Pre-populated with verified regional translations for common administrative terminology.
- Supports Telugu (`te`), Hindi (`hi`), Tamil (`ta`), and English (`en`).
- Coordinates browser `speechSynthesis` with word boundary callbacks to power synchronized subtitle highlighting.
- Native `SpeechRecognition` hooks enable regional voice dictation directly into form inputs.

### Module D — 3D Signing Avatar (`src/modules/avatar/`)
- Implemented with **React Three Fiber** and **Three.js**.
- Rigged procedural mesh consisting of torso, head, eyes, shoulders, forearms, and hands.
- Uses normalized Euler angle target poses interpolated via smooth exponential decay (`lerp`) during frame loops.
- Fallback mode allows high-contrast 2D representation for hardware without WebGL support.

### Module E & F — Vision, Gestures & Air-Touch (`src/modules/vision/`, `src/modules/gestures/`, `src/modules/cursor/`)
- Real-time video frame loop with MediaPipe Tasks Vision / deterministic local fallback.
- **Privacy Boundary:** Frames stay strictly inside HTML `<video>` and `<canvas>` elements.
- Gestures are classified using relative finger extensions and Euclidean distance checks between thumb and index tips.
- Virtual cursor maps normalized coordinates through an Exponential Moving Average (EMA) smoothing filter to prevent hand tremor jitter.

### Module I — Privacy Firewall (`src/modules/privacy/`)
- Centralized policy function: `evaluatePrivacyPolicy(category, content, cloudRequested)`.
- Enforces strict rule:
  - `password`, `otp`: Mode is `blocked`.
  - `aadhaar`, `financial`: Mode is `local` (forced deterministic fallback; cloud transmission prevented).
  - `phone`, `email`: Redacted prior to transmission.
  - Public text: Permitted.
- Maintains in-memory non-sensitive audit ledger accessible by users and judges.

## 3. Known Limitations
- Indian Sign Language (ISL) consists of hundreds of regional variations and rich facial grammar. The current MVP provides a verified 12-sign core vocabulary with fingerspelling; it is an assistance prototype, not an unrestricted universal translator.
- Speech synthesis voices depend on user operating system language packs. When an OS lacks Telugu or Tamil speech engines, the application gracefully alerts the user and utilizes system voice fallbacks.
- MediaPipe Tasks Vision requires WebGL/WASM acceleration in production; a synthetic simulator is bundled to guarantee demonstration repeatability.

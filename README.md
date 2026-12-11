# SignBridge Omni 🌉
### Privacy-First AI Accessibility & Navigation Co-Pilot for Complex Digital Services

**SignBridge Omni** empowers Deaf and Hard-of-Hearing users, elderly citizens, and regional-language or rural users to navigate complicated websites—such as government scholarship portals, banking platforms, and public benefit systems.

---

## 🌟 Core Pillars & Capabilities

1. **DOM-Based Webpage Scanner**
   - Automatically parses web elements (headings, inputs, buttons, descriptions, and legal warnings).
   - Generates stable selectors and extracts label relationships without leaking sensitive values.

2. **AI Jargon Buster & Plain Language Engine**
   - Translates dense administrative jargon (e.g., *"furnish an indemnity bond prior to disbursement"*) into simple, plain English (*"sign a document promising to take responsibility before the money is released"*).
   - Provides instant translations in **Telugu (తెలుగు)**, **Hindi (हिन्दी)**, **Tamil (தமிழ்)**, and **English**.
   - Backed by both cloud LLMs (Gemini / OpenAI) and a **100% deterministic local fallback engine** that requires zero API keys.

3. **Regional Voice Audio with Subtitle Sync**
   - High-contrast, word-by-word visual karaoke subtitle tracking.
   - Native browser `speechSynthesis` matching regional accents (`te-IN`, `hi-IN`, `ta-IN`, `en-IN`).
   - Browser `SpeechRecognition` for voice-to-field dictation in native languages.

4. **3D Signing Avatar & Synchronized ISL Gloss Registry**
   - High-contrast 3D avatar built with **React Three Fiber** and **Three.js**.
   - Procedural articulators for arms, elbows, head, and eyes displaying verified **Indian Sign Language (ISL)** gloss gestures (`APPLICANT`, `SIGN`, `MONEY`, `DOCUMENT`, `PROMISE`, `AADHAAR`, `CHECKBOX`, `HELLO`, `HELP`, `SUBMIT`).
   - Graceful 2D fallback for low-power devices or WebGL-restricted browsers.

5. **Webcam Hand Tracking & Air-Touch Virtual Cursor**
   - Real-time hand landmark classification powered by MediaPipe / deterministic local vision.
   - **Guaranteed Client-Side Privacy Boundary**: No camera frames or video buffers are ever transmitted across the network or stored to disk.
   - Intuitive gesture set:
     - ✋ **Open Palm:** Pause gesture interaction.
     - ✊ **Closed Fist:** Pause cursor movement.
     - 👍 **Thumbs Up:** Confirm prompt or modal.
     - 👆 **Index Point:** Move Air-Touch virtual cursor.
     - 🤏 **Pinch:** Dwell click with visual progress indicator.
     - ✌️ **Two Fingers:** Navigate to next wizard field.
   - Built-in **Judge Simulation Suite** to trigger all gestures via one-click simulation buttons.

6. **Guided Form Wizard with Field Spotlight**
   - Darkens the surrounding page and shines an illuminated spotlight on the current required field.
   - Step-by-step guidance with plain language instructions, voice dictation, and review.
   - Explicit confirmation gates before any consequential action (submission).

7. **Zero-Knowledge Privacy Firewall & Vault Mode**
   - Automatic classification of sensitive fields (Aadhaar, passwords, OTPs, CVVs, phone numbers).
   - Strict block on cloud transmission for credentials; automatic local diversion for government IDs.
   - Verifiable real-time audit ledger for transparency.

8. **Chrome Extension (Manifest V3)**
   - Pre-packaged Manifest V3 extension ready to unpack into Google Chrome.
   - Injects spotlight overlays and communicates with the demo portal via secure messaging.

---

## 🚀 Quick Start Guide

### Prerequisites
- **Node.js**: v18.0.0 or higher (v24 LTS verified)
- **npm**: v9.0.0 or higher

### Installation & Launch

1. Clone or navigate to the repository directory:
   ```bash
   cd c:/Users/Abhi/Desktop/p2p
   ```

2. Start the interactive demo application:
   ```bash
   npm run dev
   ```
   Open your browser to: **`http://localhost:5173`**

3. (Optional) Start the backend AI proxy:
   ```bash
   npm run server
   ```
   *Note: SignBridge Omni runs 100% deterministically with local knowledge bases if no API keys are supplied.*

---

## 🧪 Automated Testing

Execute the Vitest test suite covering privacy policies, gesture classification, and language pipelines:

```bash
npm test
```

Expected output:
```text
✓ tests/privacy.test.ts (6 tests)
✓ tests/gestures.test.ts (3 tests)
✓ tests/language.test.ts (3 tests)
Test Files  3 passed (3)
Tests       12 passed (12)
```

---

## 🧩 Installing the Chrome Extension

1. Open Google Chrome and navigate to: `chrome://extensions/`
2. Enable **Developer mode** (toggle in the top-right corner).
3. Click **Load unpacked**.
4. Select the `extension/` folder in this repository:
   `c:\Users\Abhi\Desktop\p2p\extension`
5. The **SignBridge Omni** extension icon will appear in your Chrome toolbar!

---

## 📂 Project Architecture

```text
signbridge-omni/
├── src/
│   ├── components/            # SignBridgeAssistant sidebar & layout
│   ├── demo-portal/           # Synthetic National Merit Scholarship demo portal
│   ├── modules/
│   │   ├── audio/             # Regional speech synthesis & voice input
│   │   ├── avatar/            # React Three Fiber 3D avatar & ISL registry
│   │   ├── cursor/            # Air-Touch virtual cursor & HUD
│   │   ├── form-wizard/       # Spotlight guided form wizard
│   │   ├── gestures/          # Hand gesture rules & debounce state machine
│   │   ├── language/          # AI Jargon Buster & local translation engine
│   │   ├── privacy/           # Privacy Firewall, PII redaction & Vault mode
│   │   ├── scanner/           # DOM scanner & element classifier
│   │   └── vision/            # Local webcam & hand landmark pipeline
│   ├── types/                 # Shared TypeScript interfaces
│   ├── App.tsx                # Main application workspace
│   ├── index.css              # Custom styling & dark palette
│   └── main.tsx               # Application entrypoint
├── server/
│   └── index.js               # Express proxy with PII rejection
├── extension/                 # Manifest V3 Chrome Extension
│   ├── manifest.json
│   ├── background.js
│   ├── content.js
│   ├── content.css
│   ├── popup.html
│   └── popup.js
├── tests/                     # Automated Vitest test suite
│   ├── gestures.test.ts
│   ├── language.test.ts
│   └── privacy.test.ts
├── .env.example
├── ARCHITECTURE.md
├── SECURITY.md
├── DEMO_GUIDE.md
├── TESTING.md
└── package.json
```

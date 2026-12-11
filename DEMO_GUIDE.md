# Hackathon Judge Demonstration Script (3-Minute Walkthrough)

Follow this exact sequence for a repeatable, judge-ready live demonstration of **SignBridge Omni**.

---

### Step 1: The Problem (0:00 – 0:25)
1. Launch the application:
   ```bash
   npm run dev
   ```
2. Open `http://localhost:5173`.
3. Introduce the scenario to judges:
   > *"Millions of Deaf, elderly, and rural citizens struggle with bureaucratic portals like government scholarships and banking forms due to complex jargon, small fonts, and language barriers. SignBridge Omni is their privacy-first AI accessibility co-pilot."*
4. Point out the synthetic scholarship portal with its legal notices.

---

### Step 2: Understand the Page & AI Jargon Buster (0:25 – 0:55)
1. In the **Statutory Instructions** box, click the sentence:
   > *"The applicant must furnish an indemnity bond prior to disbursement."*
2. Observe the SignBridge Co-Pilot immediately produce:
   - **Plain English:** *"You must sign a document promising to take responsibility before the money is released."*
3. Click the **Scan Page DOM** button:
   - Notice how all visible inputs, headings, and buttons are cataloged with privacy annotations.

---

### Step 3: Regional Language Accessibility & 3D ISL Avatar (0:55 – 1:20)
1. In the language selector at the top of the sidebar, click **తెలుగు (Telugu)**.
2. Note the verified Telugu translation:
   > *"డబ్బులు విడుదల చేయడానికి ముందు, బాధ్యత తీసుకుంటామని తెలిపే పత్రంపై మీరు సంతకం చేయాలి."*
3. Click **Listen** to trigger regional speech synthesis with live word-by-word highlighted subtitles.
4. Point to the **3D SignBridge Avatar**:
   - The avatar animates verified ISL signs: `APPLICANT` -> `PROMISE` -> `DOCUMENT` -> `SIGN` -> `BEFORE` -> `MONEY` -> `RELEASE`.
   - Point out the synchronized gloss caption pill showing verified status.

---

### Step 4: Hands-Free Air-Touch Navigation (1:20 – 1:55)
1. On the floating **Air-Touch Tracking HUD** (bottom-right):
   - Click **Start Air-Touch Camera** (or use the simulation buttons: **Point**, **Pinch**, **ThumbsUp**).
2. Move your hand to guide the glowing virtual cursor across the screen.
3. Pinch your thumb and index finger together:
   - Watch the radial dwell progress circle fill up and dispatch an air click on a button!
4. Highlight safety: Closed fist halts movement, thumbs-up confirms actions.

---

### Step 5: Guided Form Wizard & Voice Input (1:55 – 2:25)
1. Click the glowing **Guided Form Wizard** (or "Guide Me") button.
2. The page dims into a spotlight focusing on **Step 1: Full Legal Name**.
3. Click **Speak Now**:
   - Speak *"Ramesh Kumar"*.
   - Click **Insert** to automatically populate the field.
4. Click **Next Field** to advance through the fields.

---

### Step 6: Privacy Firewall & Zero Leakage Demonstration (2:25 – 2:45)
1. In the portal, navigate to the **Aadhaar Number** field.
2. Notice the prominent **VAULT PROTECTED FIELD** badge.
3. Click the **Privacy Vault Active** button in the top navigation bar.
4. In the **Privacy Firewall Inspector**:
   - Show judges the real-time cryptographic / local action ledger.
   - Show that Aadhaar numbers and passwords are diverted to local vault processing.
   - Run the live test: type `2345 6789 0123` and click **Evaluate Policy** to prove that the cloud request is rejected and PII is redacted.

---

### Step 7: Closing & Consequential Action Safety (2:45 – 3:00)
1. Click **Submit Application**.
2. Notice that SignBridge Omni triggers an **Explicit User Confirmation Modal** rather than blindly submitting.
3. Click **Yes, Submit Form** to see the synthetic confirmation screen (`SB-2026-9482-MERIT`).
4. Click **Reset Demo** to restore all defaults for the next set of judges.

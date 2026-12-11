# Security & Privacy Model — SignBridge Omni

## 1. Zero-Knowledge Principle
SignBridge Omni operates under the premise that **web accessibility tools must never become attack vectors or conduits for personal identity theft**.

## 2. Data Classification Matrix

| Data Classification | Examples | Handling Policy | Outbound Cloud Policy |
| :--- | :--- | :--- | :--- |
| **Protected Credentials** | Passwords, PINs, OTP codes, CVVs | Strict local exclusion | **HARD BLOCKED**. Never sent to any endpoint. |
| **Government Identifiers** | Aadhaar numbers (12-digit), PAN cards | Local Vault Mode | **DIVERTED TO LOCAL ENGINE**. Outbound calls halted. |
| **Direct PII** | Mobile phone numbers, email addresses | Sanitized / Masked | Replaced with `[PROTECTED_PHONE_NUMBER]` tokens before LLM request. |
| **General Form Labels** | "Full Name", "Category", "State" | Standard Local/Cloud | Transmitted with user consent when cloud AI is active. |
| **Public Webpage Text** | Legal clauses, scholarship instructions | Public Explanatory | Transmitted for plain language simplification. |

## 3. Privacy Firewall Guarantees
1. **No Raw Camera Frame Transmission:** All webcam inference occurs locally inside browser memory. Video elements are never piped to canvas `toDataURL('image/jpeg')` or sent over WebSocket/HTTP.
2. **Deterministic Fallbacks:** The system functions with 100% offline local templates, preventing denial-of-service when connectivity drops or privacy blocks fire.
3. **Audit Ledger Transparency:** Every evaluation by the privacy engine is timestamped and recorded in an in-memory ledger accessible via the **Privacy Vault Inspector**.
4. **Consequential Action Confirmation:** Air-Touch gestures and voice input cannot directly execute consequential operations (e.g., submitting an application or deleting records) without an explicit modal confirmation step.

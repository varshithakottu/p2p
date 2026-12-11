// Shared types for VARANASI — AI Accessibility & Dual-Hand Vision Platform

export type PageElementType =
  | 'heading'
  | 'paragraph'
  | 'button'
  | 'input'
  | 'select'
  | 'checkbox'
  | 'radio'
  | 'link';

export type SensitiveCategory =
  | 'aadhaar'
  | 'password'
  | 'otp'
  | 'financial'
  | 'phone'
  | 'email'
  | 'personal_id'
  | 'none';

export interface ScannedElement {
  id: string;
  type: PageElementType;
  label: string;
  description?: string;
  required?: boolean;
  sensitive: boolean;
  sensitiveCategory: SensitiveCategory;
  disabled?: boolean;
  selector?: string;
  value?: string;
  tag: string;
  rect?: {
    top: number;
    left: number;
    width: number;
    height: number;
  };
}

export interface PageScan {
  title: string;
  url: string;
  elements: ScannedElement[];
  scannedAt: number;
  source: 'demo' | 'extension';
}

export type SupportedLanguage = 'en' | 'te' | 'hi' | 'ta';

export interface LanguageOption {
  code: SupportedLanguage;
  name: string;
  nativeName: string;
  speechVoiceLang: string;
}

export interface AccessibilityExplanation {
  originalText: string;
  simplifiedEnglish: string;
  regionalTranslation?: string;
  languageCode: SupportedLanguage;
  islGloss?: string[];
  source: 'llm' | 'local';
  confidence?: number;
  explanationNote?: string;
}

export interface SignAnimation {
  id: string;
  gloss: string;
  type: 'verified_isl' | 'fingerspelling' | 'fallback';
  durationMs: number;
  description: string;
}

export interface SigningSequence {
  text: string;
  items: SignAnimation[];
  language: 'ISL';
}

export type GestureType =
  | 'open_palm'
  | 'closed_fist'
  | 'thumbs_up'
  | 'index_point'
  | 'pinch'
  | 'two_finger'
  | 'none';

export type TwoHandCommandId =
  | 'both_palms_open'
  | 'both_fists_closed'
  | 'left_pinch'
  | 'right_pinch'
  | 'hands_moving_apart'
  | 'hands_moving_together'
  | 'left_point'
  | 'right_point'
  | 'left_thumbs_up'
  | 'right_thumbs_up'
  | 'none';

export interface HandLandmark {
  x: number;
  y: number;
  z: number;
}

export interface SingleHandState {
  detected: boolean;
  handedness: 'Left' | 'Right';
  landmarks: HandLandmark[];
  gesture: GestureType;
  confidence: number;
  isPinching: boolean;
  pinchDistance: number;
  cursorX?: number;
  cursorY?: number;
}

export interface DualHandDetectionResult {
  leftHand: SingleHandState;
  rightHand: SingleHandState;
  handsCount: number;
  activeCommand: TwoHandCommandId;
  commandName: string;
  commandDescription: string;
  commandConfidence: number;
  handDistance?: number;
  handDistanceDelta?: number;
  fps: number;
  timestamp: number;
}

export interface GestureDetectionResult {
  gesture: GestureType;
  confidence: number;
  landmarks: HandLandmark[];
  handedness: 'Left' | 'Right';
  cursorX?: number;
  cursorY?: number;
  isPinching?: boolean;
  pinchDistance?: number;
}

export interface GestureCommandConfig {
  id: TwoHandCommandId;
  name: string;
  description: string;
  enabled: boolean;
  category: 'two_hand' | 'left_hand' | 'right_hand';
  cooldownMs: number;
}

export interface CommandEventLog {
  id: string;
  timestamp: number;
  commandId: TwoHandCommandId;
  commandName: string;
  actionTriggered: string;
  accepted: boolean;
  confidence: number;
}

export interface PrivacyDecision {
  allowed: boolean;
  mode: 'local' | 'cloud' | 'blocked';
  reason: string;
  sensitiveCategory: SensitiveCategory;
  redactedText?: string;
}

export interface PrivacyAuditEvent {
  id: string;
  timestamp: number;
  action: string;
  classification: SensitiveCategory;
  decision: 'BLOCKED' | 'LOCAL_VAULT' | 'CLOUD_ALLOWED';
  reason: string;
}

export interface FormFieldState {
  fullName: string;
  dob: string;
  category: string;
  phone: string;
  aadhaar: string;
  state: string;
  declaration: boolean;
}

export interface FormFieldValidation {
  isValid: boolean;
  errors: Partial<Record<keyof FormFieldState, string>>;
}

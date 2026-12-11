import { SensitiveCategory, PrivacyDecision, PrivacyAuditEvent } from '../../types';

// Sensitive pattern detectors
const AADHAAR_REGEX = /\b[2-9]{1}[0-9]{3}\s?[0-9]{4}\s?[0-9]{4}\b/;
const PHONE_REGEX = /\b(?:\+91[-\s]?)?[6-9]\d{9}\b/;
const EMAIL_REGEX = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/;
const CARD_REGEX = /\b(?:\d{4}[-\s]?){3}\d{4}\b/;
const OTP_REGEX = /\b(?:otp|one[- ]time[- ]password|code)[:\s]*\d{4,6}\b/i;

// Keyword lists for attribute inspection
const SENSITIVE_KEYWORDS = {
  aadhaar: ['aadhaar', 'uidai', 'aadhar', 'national id', 'uid'],
  password: ['password', 'passwd', 'pwd', 'secret'],
  otp: ['otp', 'one time password', 'verification code', 'pin', 'mpin', 'cvv', 'cvc'],
  financial: ['bank', 'account number', 'ifsc', 'card', 'credit', 'debit', 'income', 'salary'],
  phone: ['phone', 'mobile', 'cell', 'contact number'],
  email: ['email', 'e-mail', 'mail address']
};

class PrivacyFirewallService {
  private auditLogs: PrivacyAuditEvent[] = [];
  private listeners: Array<(logs: PrivacyAuditEvent[]) => void> = [];

  /**
   * Classify text and element metadata to determine privacy category.
   */
  classifyElement(
    type?: string,
    name?: string,
    id?: string,
    label?: string,
    value?: string
  ): { sensitive: boolean; category: SensitiveCategory } {
    const combinedMeta = `${type || ''} ${name || ''} ${id || ''} ${label || ''}`.toLowerCase();

    // 1. Password elements are always sensitive
    if (type === 'password' || SENSITIVE_KEYWORDS.password.some(kw => combinedMeta.includes(kw))) {
      return { sensitive: true, category: 'password' };
    }

    // 2. OTP / PIN elements
    if (SENSITIVE_KEYWORDS.otp.some(kw => combinedMeta.includes(kw))) {
      return { sensitive: true, category: 'otp' };
    }

    // 3. Aadhaar / Govt ID
    if (SENSITIVE_KEYWORDS.aadhaar.some(kw => combinedMeta.includes(kw))) {
      return { sensitive: true, category: 'aadhaar' };
    }

    // 4. Financial / Bank data
    if (SENSITIVE_KEYWORDS.financial.some(kw => combinedMeta.includes(kw))) {
      return { sensitive: true, category: 'financial' };
    }

    // 5. Phone number
    if (SENSITIVE_KEYWORDS.phone.some(kw => combinedMeta.includes(kw))) {
      return { sensitive: true, category: 'phone' };
    }

    // 6. Email address
    if (SENSITIVE_KEYWORDS.email.some(kw => combinedMeta.includes(kw))) {
      return { sensitive: true, category: 'email' };
    }

    // 7. Value pattern matching if user input is provided
    if (value && value.trim().length > 0) {
      if (AADHAAR_REGEX.test(value)) return { sensitive: true, category: 'aadhaar' };
      if (CARD_REGEX.test(value)) return { sensitive: true, category: 'financial' };
      if (PHONE_REGEX.test(value)) return { sensitive: true, category: 'phone' };
      if (EMAIL_REGEX.test(value)) return { sensitive: true, category: 'email' };
    }

    return { sensitive: false, category: 'none' };
  }

  /**
   * Classify arbitrary free-form text.
   */
  classifyText(text: string): { sensitive: boolean; category: SensitiveCategory } {
    if (!text || typeof text !== 'string') {
      return { sensitive: false, category: 'none' };
    }

    if (OTP_REGEX.test(text)) return { sensitive: true, category: 'otp' };
    if (AADHAAR_REGEX.test(text)) return { sensitive: true, category: 'aadhaar' };
    if (CARD_REGEX.test(text)) return { sensitive: true, category: 'financial' };
    if (PHONE_REGEX.test(text)) return { sensitive: true, category: 'phone' };
    if (EMAIL_REGEX.test(text)) return { sensitive: true, category: 'email' };

    return { sensitive: false, category: 'none' };
  }

  /**
   * Sanitize text by redacting sensitive values before any outbound processing.
   */
  sanitizeText(text: string): string {
    if (!text) return '';
    return text
      .replace(AADHAAR_REGEX, '[PROTECTED_AADHAAR_NUMBER]')
      .replace(CARD_REGEX, '[PROTECTED_CARD_NUMBER]')
      .replace(PHONE_REGEX, '[PROTECTED_PHONE_NUMBER]')
      .replace(EMAIL_REGEX, '[PROTECTED_EMAIL]')
      .replace(OTP_REGEX, '[PROTECTED_OTP]');
  }

  /**
   * Evaluate whether a request can be transmitted to cloud AI or must remain local.
   */
  evaluatePrivacyPolicy(
    category: SensitiveCategory,
    content: string,
    cloudAiRequested: boolean
  ): PrivacyDecision {
    const textClassification = this.classifyText(content);
    const activeCategory = category !== 'none' ? category : textClassification.category;

    // Hard boundary: Passwords and OTPs are NEVER permitted to leave the browser under any condition
    if (activeCategory === 'password' || activeCategory === 'otp') {
      this.recordAudit({
        action: 'EXTERNAL_TRANSMISSION_ATTEMPT',
        classification: activeCategory,
        decision: 'BLOCKED',
        reason: `Strict Firewall Block: ${activeCategory.toUpperCase()} fields cannot be transmitted outside local runtime.`
      });
      return {
        allowed: false,
        mode: 'blocked',
        reason: `Protected credential (${activeCategory}) blocked by local privacy gate.`,
        sensitiveCategory: activeCategory
      };
    }

    // Aadhaar and Financial information: Force local vault mode
    if (activeCategory === 'aadhaar' || activeCategory === 'financial' || activeCategory === 'personal_id') {
      this.recordAudit({
        action: 'CLOUD_AI_REQUEST_DIVERTED',
        classification: activeCategory,
        decision: 'LOCAL_VAULT',
        reason: `Privacy Guard diverted ${activeCategory} request to local deterministic processor.`
      });
      return {
        allowed: true,
        mode: 'local',
        reason: `Sensitive data (${activeCategory}) handled locally. Outbound network transmission prevented.`,
        sensitiveCategory: activeCategory,
        redactedText: this.sanitizeText(content)
      };
    }

    // Phone / Email: If cloud is requested, redact values first
    if (activeCategory === 'phone' || activeCategory === 'email') {
      if (cloudAiRequested) {
        this.recordAudit({
          action: 'PII_REDACTION_APPLIED',
          classification: activeCategory,
          decision: 'CLOUD_ALLOWED',
          reason: `Outbound request sanitized with PII mask for ${activeCategory}.`
        });
        return {
          allowed: true,
          mode: 'cloud',
          reason: `Content sanitized. PII tokens redacted prior to transmission.`,
          sensitiveCategory: activeCategory,
          redactedText: this.sanitizeText(content)
        };
      }
    }

    // Public / non-sensitive content
    this.recordAudit({
      action: cloudAiRequested ? 'CLOUD_PROCESSING' : 'LOCAL_PROCESSING',
      classification: 'none',
      decision: cloudAiRequested ? 'CLOUD_ALLOWED' : 'LOCAL_VAULT',
      reason: 'Public form label or instruction text. Standard policy passed.'
    });

    return {
      allowed: true,
      mode: cloudAiRequested ? 'cloud' : 'local',
      reason: 'No sensitive data detected.',
      sensitiveCategory: 'none',
      redactedText: content
    };
  }

  /**
   * Internal audit recorder. Only logs non-sensitive metadata.
   */
  private recordAudit(event: Omit<PrivacyAuditEvent, 'id' | 'timestamp'>) {
    const auditEvent: PrivacyAuditEvent = {
      ...event,
      id: `audit-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      timestamp: Date.now()
    };
    this.auditLogs.unshift(auditEvent);
    if (this.auditLogs.length > 50) {
      this.auditLogs.pop();
    }
    this.listeners.forEach(fn => fn([...this.auditLogs]));
  }

  getAuditLogs(): PrivacyAuditEvent[] {
    return [...this.auditLogs];
  }

  subscribe(listener: (logs: PrivacyAuditEvent[]) => void): () => void {
    this.listeners.push(listener);
    listener([...this.auditLogs]);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }
}

export const privacyFirewall = new PrivacyFirewallService();

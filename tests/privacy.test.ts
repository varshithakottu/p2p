import { describe, it, expect } from 'vitest';
import { privacyFirewall } from '../src/modules/privacy/privacyFirewall';

describe('Privacy Firewall & Vault Mode', () => {
  it('correctly classifies password and OTP elements as strictly protected', () => {
    const pwdRes = privacyFirewall.classifyElement('password', 'user_pass', 'pwd', 'Enter Password');
    expect(pwdRes.sensitive).toBe(true);
    expect(pwdRes.category).toBe('password');

    const otpRes = privacyFirewall.classifyElement('text', 'otp_code', 'verification_code', 'Enter OTP');
    expect(otpRes.sensitive).toBe(true);
    expect(otpRes.category).toBe('otp');
  });

  it('detects Aadhaar number patterns in user input', () => {
    const aadhaarInput = '2345 6789 0123';
    const classification = privacyFirewall.classifyText(aadhaarInput);
    expect(classification.sensitive).toBe(true);
    expect(classification.category).toBe('aadhaar');
  });

  it('redacts sensitive PII from outbound text', () => {
    const rawText = 'My Aadhaar is 2345 6789 0123 and phone is 9848022338';
    const sanitized = privacyFirewall.sanitizeText(rawText);
    expect(sanitized).not.toContain('2345 6789 0123');
    expect(sanitized).not.toContain('9848022338');
    expect(sanitized).toContain('[PROTECTED_AADHAAR_NUMBER]');
    expect(sanitized).toContain('[PROTECTED_PHONE_NUMBER]');
  });

  it('strictly blocks cloud AI transmission for passwords and OTPs', () => {
    const decision = privacyFirewall.evaluatePrivacyPolicy('password', 'secretPass123', true);
    expect(decision.allowed).toBe(false);
    expect(decision.mode).toBe('blocked');
    expect(decision.reason).toContain('Protected credential');
  });

  it('diverts Aadhaar and financial data into local vault mode without cloud transmission', () => {
    const decision = privacyFirewall.evaluatePrivacyPolicy('aadhaar', '2345 6789 0123', true);
    expect(decision.allowed).toBe(true);
    expect(decision.mode).toBe('local');
    expect(decision.reason).toContain('handled locally');
  });

  it('allows public non-sensitive content through standard policy', () => {
    const decision = privacyFirewall.evaluatePrivacyPolicy('none', 'The applicant must furnish an indemnity bond', true);
    expect(decision.allowed).toBe(true);
    expect(decision.mode).toBe('cloud');
    expect(decision.sensitiveCategory).toBe('none');
  });
});

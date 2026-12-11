import { describe, it, expect } from 'vitest';
import { languageService } from '../src/modules/language/languageService';
import { buildSigningSequence, VERIFIED_ISL_REGISTRY } from '../src/modules/avatar/islGlossRegistry';

describe('Language Service & ISL Gloss Registry', () => {
  it('deterministically simplifies known bureaucratic phrases into plain language', () => {
    const text = 'The applicant must furnish an indemnity bond prior to disbursement.';
    const res = languageService.explainLocally(text, 'te');

    expect(res.simplifiedEnglish).toContain('sign a document promising to take responsibility');
    expect(res.regionalTranslation).toContain('బాధ్యత తీసుకుంటామని');
    expect(res.islGloss).toEqual(['APPLICANT', 'PROMISE', 'DOCUMENT', 'SIGN', 'BEFORE', 'MONEY', 'RELEASE']);
  });

  it('maps gloss tokens to verified ISL animations', () => {
    const tokens = ['APPLICANT', 'SIGN', 'MONEY', 'UNKNOWNWORD'];
    const sequence = buildSigningSequence(tokens);

    expect(sequence).toHaveLength(4);
    expect(sequence[0].type).toBe('verified_isl');
    expect(sequence[0].gloss).toBe('APPLICANT');
    expect(sequence[1].type).toBe('verified_isl');
    expect(sequence[1].gloss).toBe('SIGN');
    expect(sequence[2].type).toBe('verified_isl');
    expect(sequence[2].gloss).toBe('MONEY');
    // Unknown words fallback cleanly to fingerspelling without throwing
    expect(sequence[3].type).toBe('fingerspelling');
    expect(sequence[3].gloss).toBe('UNKNOWNWORD');
  });

  it('applies plain language rules to simplify arbitrary bureaucratic terms', () => {
    const customJargon = 'The applicant must furnish particulars forthwith.';
    const res = languageService.explainLocally(customJargon, 'en');

    expect(res.simplifiedEnglish).toContain('provide');
    expect(res.simplifiedEnglish).toContain('details');
  });
});

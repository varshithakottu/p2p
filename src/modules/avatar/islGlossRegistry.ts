import { SignAnimation } from '../../types';

export const VERIFIED_ISL_REGISTRY: Record<string, SignAnimation> = {
  APPLICANT: {
    id: 'isl-applicant',
    gloss: 'APPLICANT',
    type: 'verified_isl',
    durationMs: 1400,
    description: 'Right hand open palm placed over chest with polite nod.'
  },
  PROMISE: {
    id: 'isl-promise',
    gloss: 'PROMISE',
    type: 'verified_isl',
    durationMs: 1500,
    description: 'Right hand index and middle finger raised to chin, then extended forward.'
  },
  DOCUMENT: {
    id: 'isl-document',
    gloss: 'DOCUMENT',
    type: 'verified_isl',
    durationMs: 1600,
    description: 'Both hands mime the rectangular edges of a paper certificate.'
  },
  SIGN: {
    id: 'isl-sign',
    gloss: 'SIGN',
    type: 'verified_isl',
    durationMs: 1500,
    description: 'Left hand flat (paper), right hand fingers mime writing signature across palm.'
  },
  MONEY: {
    id: 'isl-money',
    gloss: 'MONEY',
    type: 'verified_isl',
    durationMs: 1400,
    description: 'Thumb rubbing fingertips of index and middle finger in payment gesture.'
  },
  RELEASE: {
    id: 'isl-release',
    gloss: 'RELEASE',
    type: 'verified_isl',
    durationMs: 1400,
    description: 'Both hands move outward with open palms symbolizing funds disbursement.'
  },
  FAMILY: {
    id: 'isl-family',
    gloss: 'FAMILY',
    type: 'verified_isl',
    durationMs: 1500,
    description: 'Both hands sweep in a circular inclusive arc meeting in front of torso.'
  },
  INCOME: {
    id: 'isl-income',
    gloss: 'INCOME',
    type: 'verified_isl',
    durationMs: 1400,
    description: 'Right hand pulls inward toward chest symbolizing money coming in.'
  },
  LIMIT: {
    id: 'isl-limit',
    gloss: 'LIMIT',
    type: 'verified_isl',
    durationMs: 1300,
    description: 'Horizontal flat hand stops abruptly at chest level indicating ceiling.'
  },
  AADHAAR: {
    id: 'isl-aadhaar',
    gloss: 'AADHAAR',
    type: 'verified_isl',
    durationMs: 1600,
    description: 'Thumb and index fingers shape identity card frame, followed by thumbprint tap.'
  },
  PHONE: {
    id: 'isl-phone',
    gloss: 'PHONE',
    type: 'verified_isl',
    durationMs: 1300,
    description: 'Thumb at ear and pinky at mouth forming telephone handset.'
  },
  CHECKBOX: {
    id: 'isl-checkbox',
    gloss: 'CHECKBOX',
    type: 'verified_isl',
    durationMs: 1400,
    description: 'Index finger traces a checkmark in the air with affirmative head nod.'
  },
  HELP: {
    id: 'isl-help',
    gloss: 'HELP',
    type: 'verified_isl',
    durationMs: 1400,
    description: 'Left open palm supports right thumbs-up fist lifting upward.'
  },
  HELLO: {
    id: 'isl-hello',
    gloss: 'HELLO',
    type: 'verified_isl',
    durationMs: 1200,
    description: 'Open right hand salutes gently from temple outward.'
  },
  SUBMIT: {
    id: 'isl-submit',
    gloss: 'SUBMIT',
    type: 'verified_isl',
    durationMs: 1400,
    description: 'Both palms facing forward push outward with decisive confirmation.'
  }
};

/**
 * Maps an array of gloss words to available verified ISL animations or fingerspelling.
 */
export function buildSigningSequence(glossWords: string[]): SignAnimation[] {
  if (!glossWords || glossWords.length === 0) {
    return [VERIFIED_ISL_REGISTRY.HELLO];
  }

  const items: SignAnimation[] = [];

  for (const rawWord of glossWords) {
    const word = rawWord.toUpperCase().trim();
    if (VERIFIED_ISL_REGISTRY[word]) {
      items.push(VERIFIED_ISL_REGISTRY[word]);
    } else {
      // Treat as fingerspelled token or fallback
      items.push({
        id: `fs-${word}-${Math.random().toString(36).substr(2, 5)}`,
        gloss: word,
        type: 'fingerspelling',
        durationMs: 1200,
        description: `Fingerspelling word "${word}".`
      });
    }
  }

  return items;
}

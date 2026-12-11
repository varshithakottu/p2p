import { AccessibilityExplanation, SupportedLanguage, LanguageOption } from '../../types';
import { privacyFirewall } from '../privacy/privacyFirewall';

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', name: 'English', nativeName: 'English', speechVoiceLang: 'en-IN' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', speechVoiceLang: 'te-IN' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', speechVoiceLang: 'hi-IN' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', speechVoiceLang: 'ta-IN' }
];

interface PredefinedEntry {
  patterns: string[];
  simplified: string;
  translations: Record<SupportedLanguage, string>;
  islGloss: string[];
}

const LOCAL_KNOWLEDGE_BASE: PredefinedEntry[] = [
  {
    patterns: [
      'furnish an indemnity bond prior to disbursement',
      'indemnity bond',
      'disbursement'
    ],
    simplified: 'You must sign a document promising to take responsibility before the money is released.',
    translations: {
      en: 'You must sign a document promising to take responsibility before the money is released.',
      te: 'డబ్బులు విడుదల చేయడానికి ముందు, బాధ్యత తీసుకుంటామని తెలిపే పత్రంపై మీరు సంతకం చేయాలి.',
      hi: 'पैसे जारी करने से पहले, आपको एक दस्तावेज़ पर हस्ताक्षर करना होगा जिसमें आप ज़िम्मेदारी लेते हैं।',
      ta: 'பணம் விடுவிக்கப்படுவதற்கு முன்பு, பொறுப்பேற்பதாக உறுதியளிக்கும் ஆவணத்தில் நீங்கள் கையெழுத்திட வேண்டும்.'
    },
    islGloss: ['APPLICANT', 'PROMISE', 'DOCUMENT', 'SIGN', 'BEFORE', 'MONEY', 'RELEASE']
  },
  {
    patterns: [
      'parental gross annual ceiling must not exceed',
      'tahsildar income certificate',
      'gross annual ceiling'
    ],
    simplified: 'Your family income must be less than ₹2,50,000 per year, proven with an official Tahsildar certificate.',
    translations: {
      en: 'Your family income must be less than ₹2,50,000 per year, proven with an official Tahsildar certificate.',
      te: 'తహశీల్దార్ ఆదాయ ధృవీకరణ పత్రం ప్రకారం మీ కుటుంబ వార్షిక ఆదాయం ₹2,50,000 మించకూడదు.',
      hi: 'तहसीलदार आय प्रमाण पत्र के अनुसार आपकी पारिवारिक वार्षिक आय ₹2,50,000 से अधिक नहीं होनी चाहिए।',
      ta: 'தாசில்தார் வருமானச் சான்றிதழின்படி உங்கள் குடும்பத்தின் ஆண்டு வருமானம் ₹2,50,000-க்கு மிகாமல் இருக்க வேண்டும்.'
    },
    islGloss: ['FAMILY', 'INCOME', 'LIMIT', 'MAXIMUM', 'DOCUMENT', 'PROVE']
  },
  {
    patterns: [
      'aadhaar identification card for mandatory direct benefit transfer',
      'direct benefit transfer',
      'aadhaar number'
    ],
    simplified: 'Enter your 12-digit Aadhaar card number so government scholarship money can be sent straight to your bank.',
    translations: {
      en: 'Enter your 12-digit Aadhaar card number so government scholarship money can be sent straight to your bank.',
      te: 'స్కాలర్‌షిప్ నగదు నేరుగా మీ బ్యాంక్ ఖాతాకు జమ కావడానికి మీ 12 అంకెల ఆధార్ నంబర్‌ను నమోదు చేయండి.',
      hi: 'छात्रवृत्ति का पैसा सीधे आपके बैंक खाते में भेजने के लिए अपना 12 अंकों का आधार नंबर दर्ज करें।',
      ta: 'உதவித்தொகை உங்கள் வங்கிக் கணக்கிற்கு நேரடியாக வர உங்கள் 12 இலக்க ஆதார் எண்ணை உள்ளிடவும்.'
    },
    islGloss: ['AADHAAR', 'CARD', '12', 'NUMBER', 'BANK', 'MONEY', 'TRANSFER']
  },
  {
    patterns: [
      'non-creamy layer obc certificates issued prior to the current financial year',
      'non-creamy layer',
      'stand invalidated'
    ],
    simplified: 'Your OBC certificate must be fresh from this current financial year; old certificates are not accepted.',
    translations: {
      en: 'Your OBC certificate must be fresh from this current financial year; old certificates are not accepted.',
      te: 'మీ బీసీ/ఓబీసీ ధృవీకరణ పత్రం ప్రస్తుత ఆర్థిక సంవత్సరానికి చెందినదై ఉండాలి. పాతవి చెల్లవు.',
      hi: 'आपका ओबीसी प्रमाण पत्र चालू वित्तीय वर्ष का नया होना चाहिए; पुराने प्रमाण पत्र स्वीकार नहीं होंगे।',
      ta: 'உங்கள் ஓபிசி சான்றிதழ் இந்த நடப்பு நிதியாண்டில் பெறப்பட்டதாக இருக்க வேண்டும்; பழையவை செல்லாது.'
    },
    islGloss: ['OBC', 'CERTIFICATE', 'NEW', 'REQUIRED', 'OLD', 'REJECT']
  },
  {
    patterns: [
      'full name as per official secondary school leaving certificate',
      'full name'
    ],
    simplified: 'Type your full legal name exactly as it is printed on your 10th standard mark sheet.',
    translations: {
      en: 'Type your full legal name exactly as it is printed on your 10th standard mark sheet.',
      te: 'మీ 10వ తరగతి మార్కుల పత్రంలో ఉన్న విధంగానే మీ పూర్తి పేరును ఖచ్చితంగా నమోదు చేయండి.',
      hi: '10वीं कक्षा की मार्कशीट पर लिखे अनुसार ही अपना पूरा नाम दर्ज करें।',
      ta: 'உங்கள் 10-ஆம் வகுப்பு மதிப்பெண் சான்றிதழில் உள்ளவாறே உங்கள் முழுப் பெயரை உள்ளிடவும்.'
    },
    islGloss: ['NAME', 'WRITE', 'SCHOOL', 'CERTIFICATE', 'SAME']
  },
  {
    patterns: [
      'date of birth in dd/mm/yyyy format',
      'date of birth',
      'municipal birth certificate'
    ],
    simplified: 'Choose the day, month, and year you were born as recorded in your birth certificate.',
    translations: {
      en: 'Choose the day, month, and year you were born as recorded in your birth certificate.',
      te: 'మీ జనన ధృవీకరణ పత్రంలో ఉన్న విధంగా మీ పుట్టిన రోజు, నెల మరియు సంవత్సరాన్ని ఎంచుకోండి.',
      hi: 'अपने जन्म प्रमाण पत्र के अनुसार अपनी जन्म तिथि (दिन, माह, वर्ष) चुनें।',
      ta: 'உங்கள் பிறப்புச் சான்றிதழில் உள்ளபடி பிறந்த நாள், மாதம் மற்றும் ஆண்டைத் தேர்ந்தெடுக்கவும்.'
    },
    islGloss: ['BIRTH', 'DATE', 'SELECT', 'CALENDAR']
  },
  {
    patterns: [
      'permanent mobile number for two-factor authentication',
      'mobile number',
      'phone number'
    ],
    simplified: 'Provide an active 10-digit mobile number that you carry with you to receive login OTP codes.',
    translations: {
      en: 'Provide an active 10-digit mobile number that you carry with you to receive login OTP codes.',
      te: 'లాగిన్ ఓటీపీ సందేశాలు అందుకోవడానికి మీరు ఎల్లప్పుడూ ఉపయోగించే 10 అంకెల మొబైల్ నంబర్ ఇవ్వండి.',
      hi: 'लॉगिन ओटीपी कोड प्राप्त करने के लिए अपना 10 अंकों का सक्रिय मोबाइल नंबर दर्ज करें।',
      ta: 'உள்நுழைவு ஓடிபி பெற எப்போதும் உங்களிடம் இருக்கும் 10 இலக்க மொபைல் எண்ணை வழங்கவும்.'
    },
    islGloss: ['PHONE', 'NUMBER', '10', 'DIGIT', 'OTP', 'RECEIVE']
  },
  {
    patterns: [
      'solemnly affirm that the particulars furnished above are authentic',
      'declaration',
      'solemnly affirm'
    ],
    simplified: 'Check this box to confirm all information you entered is true and you take legal responsibility.',
    translations: {
      en: 'Check this box to confirm all information you entered is true and you take legal responsibility.',
      te: 'మీరు అందించిన సమాచారం అంతా నిజమైనదని నిర్ధారిస్తూ ఈ బాక్స్‌ను టిక్ చేయండి.',
      hi: 'इस बॉक्स को चेक करके पुष्टि करें कि आपके द्वारा दर्ज की गई सभी जानकारी सही है।',
      ta: 'நீங்கள் உள்ளிட்ட அனைத்து தகவல்களும் உண்மை என்பதை உறுதிப்படுத்த இந்த பெட்டியைத் தேர்ந்தெடுக்கவும்.'
    },
    islGloss: ['PROMISE', 'INFORMATION', 'TRUE', 'CONFIRM', 'CHECKBOX']
  }
];

export class LanguageService {
  /**
   * Explain and translate complex text into simplified English and selected regional language.
   */
  async explainText(
    rawText: string,
    targetLang: SupportedLanguage = 'te',
    useCloud: boolean = false
  ): Promise<AccessibilityExplanation> {
    if (!rawText || !rawText.trim()) {
      return {
        originalText: '',
        simplifiedEnglish: 'No text selected.',
        regionalTranslation: '',
        languageCode: targetLang,
        islGloss: [],
        source: 'local',
        confidence: 1.0
      };
    }

    const cleaned = rawText.trim().replace(/\s+/g, ' ');

    // 1. Privacy Firewall Evaluation
    const privacyCheck = privacyFirewall.evaluatePrivacyPolicy('none', cleaned, useCloud);

    // If cloud requested and allowed, attempt backend proxy call
    if (privacyCheck.allowed && privacyCheck.mode === 'cloud') {
      try {
        const response = await this.fetchBackendExplanation(cleaned, targetLang);
        if (response) {
          return {
            ...response,
            source: 'llm',
            confidence: 0.94
          };
        }
      } catch (err) {
        // Fallback safely to local engine without failing
        console.warn('Backend LLM proxy unavailable; using deterministic local engine.', err);
      }
    }

    // 2. Deterministic Local Simplifier
    return this.explainLocally(cleaned, targetLang);
  }

  /**
   * Deterministic local knowledge base & NLP rule simplifier.
   */
  explainLocally(text: string, targetLang: SupportedLanguage): AccessibilityExplanation {
    const lower = text.toLowerCase();

    // Check exact or partial matches in the predefined knowledge base
    for (const entry of LOCAL_KNOWLEDGE_BASE) {
      if (entry.patterns.some(p => lower.includes(p.toLowerCase()))) {
        return {
          originalText: text,
          simplifiedEnglish: entry.simplified,
          regionalTranslation: entry.translations[targetLang] || entry.simplified,
          languageCode: targetLang,
          islGloss: entry.islGloss,
          source: 'local',
          confidence: 0.98,
          explanationNote: 'Verified deterministic accessibility guidance'
        };
      }
    }

    // Generic rule-based simplifier for arbitrary administrative text
    const genericSimplified = this.applyJargonRules(text);
    const genericGloss = this.generateISLGloss(genericSimplified);

    return {
      originalText: text,
      simplifiedEnglish: genericSimplified,
      regionalTranslation: this.mockTranslate(genericSimplified, targetLang),
      languageCode: targetLang,
      islGloss: genericGloss,
      source: 'local',
      confidence: 0.85,
      explanationNote: 'Local rule-based plain language simplification'
    };
  }

  /**
   * Applies plain language rules to simplify common legal/bureaucratic terms.
   */
  private applyJargonRules(text: string): string {
    const replacements: Array<[RegExp, string]> = [
      [/\bfurnish\b/gi, 'provide'],
      [/\bprior to\b/gi, 'before'],
      [/\bdisbursement\b/gi, 'payment release'],
      [/\bindemnity bond\b/gi, 'legal guarantee document'],
      [/\bmandatory\b/gi, 'required'],
      [/\bcommence\b/gi, 'start'],
      [/\bterminate\b/gi, 'end'],
      [/\bin lieu of\b/gi, 'instead of'],
      [/\bforthwith\b/gi, 'immediately'],
      [/\bsolemnly affirm\b/gi, 'promise and confirm'],
      [/\bstand invalidated\b/gi, 'are no longer accepted'],
      [/\bceiling\b/gi, 'maximum limit'],
      [/\bparticulars\b/gi, 'details'],
      [/\bauthentic\b/gi, 'true and genuine'],
      [/\baforesaid\b/gi, 'mentioned earlier']
    ];

    let simplified = text;
    replacements.forEach(([pattern, repl]) => {
      simplified = simplified.replace(pattern, repl);
    });

    return simplified;
  }

  /**
   * Generates basic ISL gloss tokens from text.
   */
  private generateISLGloss(text: string): string[] {
    const words = text
      .toUpperCase()
      .replace(/[^A-Z0-9\s]/g, '')
      .split(/\s+/)
      .filter(w => w.length > 2);

    const commonStopWords = new Set(['THE', 'AND', 'FOR', 'THAT', 'THIS', 'WITH', 'YOU', 'ARE']);
    const gloss = words.filter(w => !commonStopWords.has(w)).slice(0, 7);
    return gloss.length > 0 ? gloss : ['HELP', 'DOCUMENT', 'UNDERSTAND'];
  }

  private mockTranslate(text: string, targetLang: SupportedLanguage): string {
    if (targetLang === 'en') return text;
    if (targetLang === 'te') {
      return `దయచేసి ఈ సమాచారాన్ని గమనించండి: ${text}`;
    }
    if (targetLang === 'hi') {
      return `कृपया इस जानकारी पर ध्यान दें: ${text}`;
    }
    if (targetLang === 'ta') {
      return `தயவுசெய்து இந்த தகவலை கவனியுங்கள்: ${text}`;
    }
    return text;
  }

  /**
   * Optional backend LLM proxy caller with safe timeout.
   */
  private async fetchBackendExplanation(
    text: string,
    targetLang: SupportedLanguage
  ): Promise<AccessibilityExplanation | null> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    try {
      const res = await fetch('/api/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, targetLang }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!res.ok) return null;
      const data = await res.json();
      if (data && data.simplifiedEnglish) {
        return data as AccessibilityExplanation;
      }
      return null;
    } catch {
      clearTimeout(timeoutId);
      return null;
    }
  }
}

export const languageService = new LanguageService();

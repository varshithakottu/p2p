import { SupportedLanguage } from '../../types';

export interface AudioPlaybackState {
  isPlaying: boolean;
  isPaused: boolean;
  currentWordIndex: number;
  totalWords: number;
  highlightedText: string;
  hasVoiceForLanguage: boolean;
}

export type AudioStateListener = (state: AudioPlaybackState) => void;

class AudioService {
  private synth: SpeechSynthesis | null = null;
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private stateListeners: AudioStateListener[] = [];
  private recognition: any = null;
  private isListening: boolean = false;

  private state: AudioPlaybackState = {
    isPlaying: false,
    isPaused: false,
    currentWordIndex: -1,
    totalWords: 0,
    highlightedText: '',
    hasVoiceForLanguage: true
  };

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.synth = window.speechSynthesis;
      if (this.synth.onvoiceschanged !== undefined) {
        this.synth.onvoiceschanged = () => {
          this.getVoices();
        };
      }
    }
  }

  public subscribe(listener: AudioStateListener): () => void {
    this.stateListeners.push(listener);
    listener({ ...this.state });
    return () => {
      this.stateListeners = this.stateListeners.filter(l => l !== listener);
    };
  }

  private updateState(partial: Partial<AudioPlaybackState>) {
    this.state = { ...this.state, ...partial };
    this.stateListeners.forEach(listener => listener({ ...this.state }));
  }

  /**
   * Returns available speech synthesis voices.
   */
  public getVoices(): SpeechSynthesisVoice[] {
    if (!this.synth) return [];
    return this.synth.getVoices();
  }

  /**
   * Find matching voice for the target language.
   */
  public findBestVoice(lang: SupportedLanguage): SpeechSynthesisVoice | null {
    if (!this.synth) return null;
    const voices = this.synth.getVoices();
    if (!voices || voices.length === 0) return null;

    const langTags: Record<SupportedLanguage, string[]> = {
      te: ['te-IN', 'te_IN', 'telugu', 'te'],
      hi: ['hi-IN', 'hi_IN', 'hindi', 'hi'],
      ta: ['ta-IN', 'ta_IN', 'tamil', 'ta'],
      en: ['en-IN', 'en-GB', 'en-US', 'en']
    };

    const targetTags = langTags[lang] || ['en'];

    for (const tag of targetTags) {
      const match = voices.find(v => v.lang.toLowerCase().includes(tag.toLowerCase()) || v.name.toLowerCase().includes(tag.toLowerCase()));
      if (match) return match;
    }

    // Default to Indian English or first voice if specific regional voice not installed in OS
    return voices.find(v => v.lang.includes('en-IN')) || voices[0] || null;
  }

  /**
   * Speaks the provided text in the selected language.
   */
  public speak(text: string, lang: SupportedLanguage = 'en', onComplete?: () => void): void {
    if (!this.synth) {
      this.updateState({ isPlaying: false, isPaused: false });
      return;
    }

    this.stop(); // Stop any active playback immediately

    const cleanText = text.trim();
    if (!cleanText) return;

    const words = cleanText.split(/\s+/);
    const voice = this.findBestVoice(lang);
    const hasVoice = Boolean(voice && (lang === 'en' || voice.lang.toLowerCase().startsWith(lang)));

    const utterance = new SpeechSynthesisUtterance(cleanText);
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    } else {
      utterance.lang = lang === 'te' ? 'te-IN' : lang === 'hi' ? 'hi-IN' : lang === 'ta' ? 'ta-IN' : 'en-US';
    }

    utterance.rate = 0.95;
    utterance.pitch = 1.0;

    utterance.onstart = () => {
      this.updateState({
        isPlaying: true,
        isPaused: false,
        totalWords: words.length,
        currentWordIndex: 0,
        highlightedText: words[0] || '',
        hasVoiceForLanguage: hasVoice
      });
    };

    utterance.onboundary = (event) => {
      if (event.name === 'word') {
        const charIndex = event.charIndex;
        // Find which word index corresponds to charIndex
        const substring = cleanText.substring(0, charIndex);
        const wordIndex = substring.trim().split(/\s+/).length - 1;
        this.updateState({
          currentWordIndex: wordIndex,
          highlightedText: words[wordIndex] || ''
        });
      }
    };

    utterance.onend = () => {
      this.updateState({
        isPlaying: false,
        isPaused: false,
        currentWordIndex: -1,
        highlightedText: ''
      });
      if (onComplete) onComplete();
    };

    utterance.onerror = () => {
      this.updateState({
        isPlaying: false,
        isPaused: false,
        currentWordIndex: -1,
        highlightedText: ''
      });
    };

    this.currentUtterance = utterance;
    this.synth.speak(utterance);
  }

  public pause(): void {
    if (this.synth && this.state.isPlaying) {
      this.synth.pause();
      this.updateState({ isPaused: true, isPlaying: false });
    }
  }

  public resume(): void {
    if (this.synth && this.state.isPaused) {
      this.synth.resume();
      this.updateState({ isPaused: false, isPlaying: true });
    }
  }

  public stop(): void {
    if (this.synth) {
      this.synth.cancel();
    }
    this.currentUtterance = null;
    this.updateState({
      isPlaying: false,
      isPaused: false,
      currentWordIndex: -1,
      highlightedText: ''
    });
  }

  // Web Speech Recognition for voice input
  public startListening(
    lang: SupportedLanguage,
    onResult: (transcript: string) => void,
    onError?: (error: string) => void,
    onEnd?: () => void
  ): boolean {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      if (onError) onError('Speech recognition is not supported in this browser. Please use text entry.');
      return false;
    }

    try {
      this.stopListening();
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = false;
      this.recognition.interimResults = true;

      const langCodes: Record<SupportedLanguage, string> = {
        te: 'te-IN',
        hi: 'hi-IN',
        ta: 'ta-IN',
        en: 'en-IN'
      };
      this.recognition.lang = langCodes[lang] || 'en-IN';

      this.recognition.onstart = () => {
        this.isListening = true;
      };

      this.recognition.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          transcript += event.results[i][0].transcript;
        }
        if (transcript) {
          onResult(transcript);
        }
      };

      this.recognition.onerror = (event: any) => {
        this.isListening = false;
        if (onError) onError(event.error || 'Speech recognition encountered an issue.');
      };

      this.recognition.onend = () => {
        this.isListening = false;
        if (onEnd) onEnd();
      };

      this.recognition.start();
      return true;
    } catch (e: any) {
      if (onError) onError(e?.message || 'Could not access microphone.');
      return false;
    }
  }

  public stopListening(): void {
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch {}
      this.recognition = null;
    }
    this.isListening = false;
  }
}

export const audioService = new AudioService();

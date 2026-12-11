import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Search,
  Volume2,
  VolumeX,
  Shield,
  Play,
  Pause,
  RotateCcw,
  Languages,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  ArrowRight,
  Layers,
  StopCircle,
  X
} from 'lucide-react';
import {
  AccessibilityExplanation,
  SupportedLanguage,
  PageScan
} from '../types';
import { SUPPORTED_LANGUAGES, languageService } from '../modules/language/languageService';
import { audioService, AudioPlaybackState } from '../modules/audio/audioService';
import { AvatarPanel } from '../modules/avatar/AvatarPanel';
import { PageScanner } from '../modules/scanner/pageScanner';

interface SignBridgeAssistantProps {
  selectedText: string;
  onLaunchWizard: () => void;
  onOpenPrivacyModal: () => void;
  isWizardActive: boolean;
  onClose?: () => void;
}

export function SignBridgeAssistant({
  selectedText,
  onLaunchWizard,
  onOpenPrivacyModal,
  isWizardActive,
  onClose
}: SignBridgeAssistantProps) {
  const [currentLang, setCurrentLang] = useState<SupportedLanguage>('te');
  const [explanation, setExplanation] = useState<AccessibilityExplanation | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [pageScan, setPageScan] = useState<PageScan | null>(null);
  const [audioState, setAudioState] = useState<AudioPlaybackState>({
    isPlaying: false,
    isPaused: false,
    currentWordIndex: -1,
    totalWords: 0,
    highlightedText: '',
    hasVoiceForLanguage: true
  });
  const [useCloudAi, setUseCloudAi] = useState(false);
  const [activeTab, setActiveTab] = useState<'explanation' | 'elements'>('explanation');

  useEffect(() => {
    const unsub = audioService.subscribe((state) => {
      setAudioState(state);
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!selectedText) {
      languageService.explainText(
        'The applicant must furnish an indemnity bond prior to disbursement.',
        currentLang,
        useCloudAi
      ).then(res => setExplanation(res));
      return;
    }

    setIsLoading(true);
    languageService.explainText(selectedText, currentLang, useCloudAi)
      .then(res => {
        setExplanation(res);
        setIsLoading(false);
      })
      .catch(() => {
        setIsLoading(false);
      });
  }, [selectedText, currentLang, useCloudAi]);

  const handleScanPage = () => {
    const scan = PageScanner.scanDocument();
    setPageScan(scan);
    setActiveTab('elements');
  };

  const handleTogglePlayAudio = () => {
    if (audioState.isPlaying) {
      audioService.pause();
    } else if (audioState.isPaused) {
      audioService.resume();
    } else {
      if (!explanation) return;
      const textToSpeak = currentLang === 'en'
        ? explanation.simplifiedEnglish
        : explanation.regionalTranslation || explanation.simplifiedEnglish;
      audioService.speak(textToSpeak, currentLang);
    }
  };

  const handleStopAudio = () => {
    audioService.stop();
  };

  const handleEmergencyStop = () => {
    audioService.stop();
    audioService.stopListening();
  };

  return (
    <aside
      id="signbridge-root"
      data-signbridge-ignore="true"
      className="w-full lg:w-[410px] bg-white border-l border-[#E8EAF2] flex flex-col h-full shadow-lg relative z-30"
    >
      {/* Top Brand Bar */}
      <div className="p-4 bg-[#FFFBF7] border-b border-[#E8EAF2] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-[#7764F7] to-[#C9D5FF] flex items-center justify-center text-white font-black text-sm shadow-2xs">
            SB
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-extrabold text-[#172B4D]">SignBridge Co-Pilot</h2>
              <span className="text-[10px] bg-[#DDF5E7] text-[#147D6F] border border-[#23BFA4]/30 px-2 py-0.5 rounded-full font-bold">
                Active
              </span>
            </div>
            <p className="text-[11px] text-[#61718B]">Real-Time Accessibility Assistant</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={handleEmergencyStop}
            title="Emergency Stop: Halt all speech and tracking"
            className="p-1.5 rounded-xl bg-[#FFE8D8] text-[#E6A23C] hover:bg-[#FFDFC9] border border-[#FFE8D8] flex items-center gap-1 text-[11px] font-bold transition-colors"
          >
            <StopCircle className="w-3.5 h-3.5 text-[#D95765]" />
            <span className="hidden sm:inline">Halt</span>
          </button>
          {onClose && (
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl text-[#61718B] hover:text-[#172B4D] hover:bg-[#E8EAF2]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Language Selector Strip */}
      <div className="px-4 py-2.5 bg-white border-b border-[#E8EAF2] flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Languages className="w-4 h-4 text-[#7764F7]" />
          <span className="text-xs font-bold text-[#61718B]">Language:</span>
        </div>

        <div className="flex items-center gap-1">
          {SUPPORTED_LANGUAGES.map(lang => (
            <button
              key={lang.code}
              onClick={() => setCurrentLang(lang.code)}
              className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all ${
                currentLang === lang.code
                  ? 'bg-[#7764F7] text-white shadow-2xs'
                  : 'bg-[#FFFBF7] text-[#61718B] hover:text-[#172B4D] border border-[#E8EAF2]'
              }`}
            >
              {lang.nativeName}
            </button>
          ))}
        </div>
      </div>

      {/* Primary Action Buttons */}
      <div className="p-3.5 bg-[#FFFBF7] border-b border-[#E8EAF2] grid grid-cols-2 gap-2.5">
        <button
          onClick={handleScanPage}
          className="py-2.5 px-3 rounded-2xl bg-white hover:bg-[#F5F1EC] text-[#172B4D] text-xs font-bold flex items-center justify-center gap-1.5 border border-[#E8EAF2] shadow-2xs transition-colors"
        >
          <Search className="w-3.5 h-3.5 text-[#23BFA4]" />
          <span>Scan Page</span>
        </button>

        <button
          onClick={onLaunchWizard}
          className="py-2.5 px-3 rounded-2xl bg-[#7764F7] hover:bg-[#6853F5] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm shadow-[#7764F7]/25 transition-all"
        >
          <Sparkles className="w-3.5 h-3.5 text-white" />
          <span>Guided Wizard</span>
        </button>
      </div>

      {/* Tab Navigators */}
      <div className="flex border-b border-[#E8EAF2] bg-white">
        <button
          onClick={() => setActiveTab('explanation')}
          className={`flex-1 py-2.5 text-xs font-bold flex items-center justify-center gap-1.5 border-b-2 transition-colors ${
            activeTab === 'explanation'
              ? 'border-[#7764F7] text-[#7764F7] bg-[#E9DFFF]/20'
              : 'border-transparent text-[#61718B] hover:text-[#172B4D]'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Jargon & ISL Avatar</span>
        </button>
        <button
          onClick={() => setActiveTab('elements')}
          className={`flex-1 py-2.5 text-xs font-bold flex items-center justify-center gap-1.5 border-b-2 transition-colors ${
            activeTab === 'elements'
              ? 'border-[#7764F7] text-[#7764F7] bg-[#E9DFFF]/20'
              : 'border-transparent text-[#61718B] hover:text-[#172B4D]'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>DOM Elements {pageScan ? `(${pageScan.elements.length})` : ''}</span>
        </button>
      </div>

      {/* Main Tab Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {activeTab === 'explanation' ? (
          <>
            {/* 3D Signing Avatar Panel */}
            <AvatarPanel
              islGlossTokens={explanation?.islGloss || ['HELLO']}
              simplifiedText={explanation?.simplifiedEnglish}
            />

            {/* AI Jargon Buster Output Box in Pastel Styling */}
            <div className="bg-[#FFFBF7] border border-[#E8EAF2] rounded-2xl p-4 space-y-3.5 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#172B4D] uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#7764F7]" />
                  Plain Meaning:
                </span>
                <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#E9DFFF] text-[#7764F7] border border-[#C9D5FF] font-bold">
                  {explanation?.source === 'llm' ? 'Cloud AI Verified' : 'Local Deterministic Engine'}
                </span>
              </div>

              {/* Plain English Simplified Card */}
              <div className="p-3.5 bg-white rounded-xl border border-[#E8EAF2] shadow-2xs">
                <p className="text-sm font-semibold text-[#172B4D] leading-relaxed">
                  {isLoading ? 'Simplifying complex phrasing...' : (explanation?.simplifiedEnglish || 'Select any text to see plain explanation.')}
                </p>
              </div>

              {/* Regional Translation Card */}
              {currentLang !== 'en' && explanation?.regionalTranslation && (
                <div className="p-3.5 bg-gradient-to-br from-[#DDF5E7]/40 to-[#D9F6F4]/30 rounded-xl border border-[#23BFA4]/30 space-y-1">
                  <span className="text-[11px] font-bold text-[#147D6F] block">
                    {SUPPORTED_LANGUAGES.find(l => l.code === currentLang)?.name} Translation:
                  </span>
                  <p className="text-sm font-bold text-[#172B4D] leading-relaxed">
                    {explanation.regionalTranslation}
                  </p>
                </div>
              )}

              {/* Audio Playback Controls with word-by-word karaoke highlight */}
              <div className="p-3.5 bg-white rounded-xl border border-[#E8EAF2] flex flex-col gap-2.5 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#61718B] flex items-center gap-1.5">
                    <Volume2 className="w-3.5 h-3.5 text-[#23BFA4]" />
                    Regional Audio Speech:
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={handleTogglePlayAudio}
                      className="px-3.5 py-1.5 rounded-xl bg-[#23BFA4] hover:bg-[#1EAB92] text-white font-bold text-xs flex items-center gap-1 transition-colors shadow-2xs"
                    >
                      {audioState.isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      <span>{audioState.isPlaying ? 'Pause' : 'Listen'}</span>
                    </button>
                    {audioState.isPlaying && (
                      <button
                        onClick={handleStopAudio}
                        className="p-1.5 rounded-xl bg-[#FFFBF7] text-[#61718B] hover:text-[#172B4D] border border-[#E8EAF2]"
                        title="Stop audio"
                      >
                        <VolumeX className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {audioState.isPlaying && audioState.highlightedText && (
                  <div className="p-2.5 bg-[#DDF5E7]/50 rounded-xl border border-[#23BFA4]/30 text-xs">
                    <span className="text-[#61718B] font-medium">Speaking: </span>
                    <span className="text-[#147D6F] font-extrabold bg-[#DDF5E7] px-1.5 py-0.5 rounded-md">
                      "{audioState.highlightedText}"
                    </span>
                  </div>
                )}

                {!audioState.hasVoiceForLanguage && (
                  <p className="text-[11px] text-[#E6A23C] flex items-center gap-1 font-medium">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    OS voice for {currentLang.toUpperCase()} is not installed locally. Using system voice fallback.
                  </p>
                )}
              </div>

              {/* Original Jargon snippet */}
              <div className="pt-2 border-t border-[#E8EAF2] text-[11px] text-[#61718B]">
                <strong className="text-[#172B4D]">Original Webpage Text: </strong>
                <span className="italic">"{explanation?.originalText || selectedText}"</span>
              </div>
            </div>
          </>
        ) : (
          /* Scanned Elements Tab */
          <div className="space-y-2.5">
            {!pageScan ? (
              <div className="text-center py-12 p-4 bg-[#FFFBF7] rounded-2xl border border-[#E8EAF2]">
                <Search className="w-8 h-8 text-[#7764F7] mx-auto mb-2 opacity-50" />
                <p className="text-xs text-[#172B4D] font-bold">No active page scan yet</p>
                <p className="text-[11px] text-[#61718B] mt-1">
                  Click "Scan Page" above to inspect all headings, paragraphs, and inputs on this page.
                </p>
              </div>
            ) : (
              pageScan.elements.map((elem) => (
                <div
                  key={elem.id}
                  className="p-3 rounded-2xl bg-[#FFFBF7] border border-[#E8EAF2] hover:border-[#7764F7]/40 transition-all text-xs space-y-1.5 shadow-2xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-technical text-[10px] text-[#7764F7] font-bold uppercase">
                      [{elem.type}] {elem.tag}
                    </span>
                    <div className="flex items-center gap-1">
                      {elem.sensitive && (
                        <span className="text-[9px] bg-[#FFE8D8] text-[#E6A23C] px-2 py-0.5 rounded-full font-bold border border-[#E6A23C]/30">
                          Vault Protected
                        </span>
                      )}
                      {elem.required && (
                        <span className="text-[9px] bg-[#FCE4EC] text-[#D95765] px-2 py-0.5 rounded-full font-bold">
                          Required
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="text-[#172B4D] font-semibold line-clamp-2">{elem.label}</p>
                  {elem.description && (
                    <p className="text-[10px] text-[#61718B]">{elem.description}</p>
                  )}
                  <div className="pt-1 flex items-center justify-end">
                    <button
                      onClick={() => {
                        languageService.explainText(elem.label, currentLang, useCloudAi)
                          .then(res => {
                            setExplanation(res);
                            setActiveTab('explanation');
                          });
                      }}
                      className="text-[11px] text-[#7764F7] hover:underline flex items-center gap-1 font-bold"
                    >
                      <span>Explain Element</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Bottom Privacy Status Footer */}
      <div className="p-3.5 bg-[#FFFBF7] border-t border-[#E8EAF2] flex items-center justify-between">
        <button
          onClick={onOpenPrivacyModal}
          className="flex items-center gap-2 text-xs text-[#23BFA4] hover:underline font-bold"
        >
          <Shield className="w-4 h-4 text-[#23BFA4]" />
          <span>Vault Mode Active</span>
        </button>

        <span className="text-[10px] text-[#61718B] font-semibold">
          Zero Cloud PII Leakage
        </span>
      </div>
    </aside>
  );
}

import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  ChevronRight,
  ChevronLeft,
  X,
  Mic,
  MicOff,
  Check,
  Shield,
  Volume2,
  Square
} from 'lucide-react';
import { FormFieldState, SupportedLanguage } from '../../types';
import { languageService } from '../language/languageService';
import { audioService } from '../audio/audioService';

interface GuidedFormWizardProps {
  formData: FormFieldState;
  setFormData: React.Dispatch<React.SetStateAction<FormFieldState>>;
  currentLang: SupportedLanguage;
  onClose: () => void;
  onHighlightField: (fieldName: string | null) => void;
}

interface StepDefinition {
  field: keyof FormFieldState;
  title: string;
  originalJargon: string;
  simplifiedPrompt: string;
  type: 'text' | 'date' | 'select' | 'tel' | 'checkbox';
  options?: string[];
  sensitive: boolean;
}

const WIZARD_STEPS: StepDefinition[] = [
  {
    field: 'fullName',
    title: 'Full Legal Name',
    originalJargon: 'Full Name as per official secondary school leaving certificate.',
    simplifiedPrompt: 'Type or speak your name exactly as written on your 10th class certificate.',
    type: 'text',
    sensitive: false
  },
  {
    field: 'dob',
    title: 'Date of Birth',
    originalJargon: 'Date of birth in DD/MM/YYYY format matching municipal birth certificate.',
    simplifiedPrompt: 'Select the exact date, month, and year you were born.',
    type: 'date',
    sensitive: false
  },
  {
    field: 'category',
    title: 'Social Category',
    originalJargon: 'Non-creamy layer OBC certificates issued prior to the current financial year stand invalidated.',
    simplifiedPrompt: 'Choose your social community category. Ensure your caste certificate is from this current financial year.',
    type: 'select',
    options: ['General', 'OBC', 'SC', 'ST', 'EWS'],
    sensitive: false
  },
  {
    field: 'phone',
    title: 'Mobile Number',
    originalJargon: 'Permanent mobile number for two-factor authentication and SMS alerts.',
    simplifiedPrompt: 'Enter your active 10-digit phone number to receive verification SMS codes.',
    type: 'tel',
    sensitive: false
  },
  {
    field: 'aadhaar',
    title: 'Aadhaar Card (Protected)',
    originalJargon: 'Furnish valid 12-digit Aadhaar identification card for mandatory direct benefit transfer verification.',
    simplifiedPrompt: 'Enter your 12-digit Aadhaar number. Protected by local privacy firewall; never sent to cloud AI.',
    type: 'text',
    sensitive: true
  },
  {
    field: 'state',
    title: 'State of Domicile',
    originalJargon: 'State of Domicile as per resident certificate issued by competent revenue authority.',
    simplifiedPrompt: 'Select the state where you live and study.',
    type: 'select',
    options: ['Andhra Pradesh', 'Telangana', 'Tamil Nadu', 'Karnataka', 'Maharashtra', 'Uttar Pradesh', 'Delhi'],
    sensitive: false
  },
  {
    field: 'declaration',
    title: 'Self-Declaration',
    originalJargon: 'Solemnly affirm that the particulars furnished above are authentic.',
    simplifiedPrompt: 'Confirm that all details provided by you are correct and genuine.',
    type: 'checkbox',
    sensitive: false
  }
];

export function GuidedFormWizard({
  formData,
  setFormData,
  currentLang,
  onClose,
  onHighlightField
}: GuidedFormWizardProps) {
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [regionalPrompt, setRegionalPrompt] = useState<string>('');
  const [isListening, setIsListening] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const [voiceError, setVoiceError] = useState<string | null>(null);

  const currentStep = WIZARD_STEPS[currentStepIdx];

  useEffect(() => {
    onHighlightField(currentStep.field);

    const el = document.getElementById(`form-field-${currentStep.field}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    const explanation = languageService.explainLocally(currentStep.originalJargon, currentLang);
    setRegionalPrompt(explanation.regionalTranslation || currentStep.simplifiedPrompt);
    setVoiceTranscript('');
    setVoiceError(null);
  }, [currentStepIdx, currentLang]);

  const handleNext = () => {
    if (currentStepIdx < WIZARD_STEPS.length - 1) {
      setCurrentStepIdx(prev => prev + 1);
    } else {
      onHighlightField(null);
      onClose();
    }
  };

  const handlePrev = () => {
    if (currentStepIdx > 0) {
      setCurrentStepIdx(prev => prev - 1);
    }
  };

  const handleSpeakGuidance = () => {
    const textToSpeak = currentLang === 'en' ? currentStep.simplifiedPrompt : regionalPrompt;
    audioService.speak(textToSpeak, currentLang);
  };

  const handleToggleVoiceInput = () => {
    if (isListening) {
      audioService.stopListening();
      setIsListening(false);
    } else {
      setVoiceError(null);
      const started = audioService.startListening(
        currentLang,
        (transcript) => {
          setVoiceTranscript(transcript);
        },
        (err) => {
          setVoiceError(err);
          setIsListening(false);
        },
        () => {
          setIsListening(false);
        }
      );
      if (started) {
        setIsListening(true);
      }
    }
  };

  const handleApplyVoiceValue = () => {
    if (!voiceTranscript) return;

    let cleanVal: any = voiceTranscript.trim();

    if (currentStep.type === 'tel' || currentStep.sensitive) {
      cleanVal = cleanVal.replace(/\D/g, '');
    }

    setFormData(prev => ({
      ...prev,
      [currentStep.field]: cleanVal
    }));

    setVoiceTranscript('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 pointer-events-none">
      {/* Dimmed backdrop overlay */}
      <div
        className="fixed inset-0 bg-black/35 backdrop-blur-xs pointer-events-auto transition-opacity"
        onClick={() => {
          onHighlightField(null);
          onClose();
        }}
      />

      {/* Floating Wizard Assistant Modal */}
      <div className="relative pointer-events-auto w-full max-w-xl bg-white border border-[#C9D5FF] rounded-3xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-[#FFFBF7] border-b border-[#E8EAF2]">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-xl bg-[#E9DFFF] text-[#7764F7]">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-[#172B4D]">
                Guided Form Spotlight
              </h3>
              <p className="text-[11px] text-[#61718B]">Step {currentStepIdx + 1} of {WIZARD_STEPS.length}</p>
            </div>
          </div>
          <button
            onClick={() => {
              onHighlightField(null);
              onClose();
            }}
            className="p-1.5 rounded-xl text-[#61718B] hover:text-[#172B4D] hover:bg-[#E8EAF2] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step Progress Line */}
        <div className="w-full bg-[#E8EAF2] h-1.5">
          <div
            className="bg-gradient-to-r from-[#7764F7] to-[#23BFA4] h-full transition-all duration-300"
            style={{ width: `${((currentStepIdx + 1) / WIZARD_STEPS.length) * 100}%` }}
          />
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 space-y-4">
          {/* Field Title & Sensitivity Badge */}
          <div className="flex items-center justify-between">
            <h4 className="text-base font-extrabold text-[#172B4D] flex items-center gap-2">
              {currentStep.title}
              {currentStep.sensitive && (
                <span className="text-[10px] font-bold bg-[#FFE8D8] text-[#E6A23C] border border-[#E6A23C]/30 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <Shield className="w-3 h-3" />
                  Vault Protected
                </span>
              )}
            </h4>

            {/* Read Aloud Button */}
            <button
              onClick={handleSpeakGuidance}
              className="text-xs bg-[#E9DFFF]/70 hover:bg-[#E9DFFF] text-[#7764F7] px-3 py-1.5 rounded-xl border border-[#C9D5FF] flex items-center gap-1.5 font-bold transition-colors"
            >
              <Volume2 className="w-3.5 h-3.5" />
              Listen
            </button>
          </div>

          {/* Simplified Prompt Card */}
          <div className="p-4 bg-gradient-to-br from-[#E9DFFF]/40 to-[#DDF0FF]/30 rounded-2xl border border-[#C9D5FF]/60 space-y-2">
            <p className="text-xs text-[#172B4D] font-bold leading-relaxed">
              {currentStep.simplifiedPrompt}
            </p>
            {currentLang !== 'en' && regionalPrompt && (
              <p className="text-xs text-[#23BFA4] font-bold pt-2 border-t border-[#C9D5FF]/40">
                {regionalPrompt}
              </p>
            )}
          </div>

          {/* Voice Input Section */}
          <div className="p-4 bg-[#FFFBF7] rounded-2xl border border-[#E8EAF2] flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#61718B] flex items-center gap-1.5">
                <Mic className="w-4 h-4 text-[#7764F7]" />
                Voice-to-Field Dictation ({currentLang.toUpperCase()}):
              </span>
              <button
                type="button"
                onClick={handleToggleVoiceInput}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                  isListening
                    ? 'bg-[#FCE4EC] text-[#D95765] border border-[#D95765]/30 animate-pulse'
                    : 'bg-white hover:bg-[#E9DFFF] text-[#7764F7] border border-[#E8EAF2]'
                }`}
              >
                {isListening ? (
                  <>
                    <Square className="w-3 h-3 fill-current" />
                    <span>Listening... Stop</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-3 h-3" />
                    <span>Speak Now</span>
                  </>
                )}
              </button>
            </div>

            {voiceTranscript && (
              <div className="mt-1 p-2.5 bg-white rounded-xl border border-[#7764F7]/40 flex items-center justify-between shadow-2xs">
                <div>
                  <span className="text-[10px] text-[#61718B] uppercase font-bold">Recognized: </span>
                  <span className="text-xs font-bold text-[#172B4D]">"{voiceTranscript}"</span>
                </div>
                <button
                  onClick={handleApplyVoiceValue}
                  className="px-3 py-1.5 rounded-xl bg-[#23BFA4] hover:bg-[#1EAB92] text-white font-bold text-xs flex items-center gap-1 transition-colors shadow-2xs"
                >
                  <Check className="w-3 h-3" />
                  <span>Insert</span>
                </button>
              </div>
            )}

            {voiceError && (
              <p className="text-[11px] text-[#D95765] font-semibold">{voiceError}</p>
            )}
          </div>

          {/* Current Field Value Preview */}
          <div className="text-xs text-[#61718B] px-1">
            <span>Current Value in Form: </span>
            <span className="font-technical font-bold text-[#172B4D]">
              {currentStep.field === 'declaration'
                ? formData.declaration ? 'Affirmed (Checked)' : 'Not Checked'
                : (formData[currentStep.field] as string) || '(Empty)'}
            </span>
          </div>
        </div>

        {/* Wizard Footer Controls */}
        <div className="flex items-center justify-between px-5 py-4 bg-[#FFFBF7] border-t border-[#E8EAF2]">
          <button
            onClick={handlePrev}
            disabled={currentStepIdx === 0}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-white hover:bg-[#E8EAF2] text-[#61718B] hover:text-[#172B4D] disabled:opacity-40 disabled:hover:bg-white border border-[#E8EAF2] flex items-center gap-1 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous</span>
          </button>

          <button
            onClick={handleNext}
            className="px-6 py-2 rounded-xl text-xs font-bold bg-[#7764F7] hover:bg-[#6853F5] text-white flex items-center gap-1 shadow-md shadow-[#7764F7]/25 transition-all"
          >
            <span>{currentStepIdx === WIZARD_STEPS.length - 1 ? 'Finish Wizard' : 'Next Field'}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

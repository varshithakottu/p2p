import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  ShieldCheck,
  Languages,
  StopCircle,
  Menu,
  X,
  Camera,
  CameraOff,
  Hand,
  Settings,
  HelpCircle,
  Activity
} from 'lucide-react';
import { SupportedLanguage, DualHandDetectionResult } from '../../types';
import { SUPPORTED_LANGUAGES } from '../../modules/language/languageService';
import { handTracker } from '../../modules/vision/handTracker';

interface TopNavigationProps {
  currentLang: SupportedLanguage;
  onSelectLang: (lang: SupportedLanguage) => void;
  onOpenPrivacyModal: () => void;
  onLaunchWizard: () => void;
  onEmergencyStop: () => void;
  activeView: string;
  setActiveView: (view: string) => void;
}

export function TopNavigation({
  currentLang,
  onSelectLang,
  onOpenPrivacyModal,
  onLaunchWizard,
  onEmergencyStop,
  activeView,
  setActiveView
}: TopNavigationProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dualResult, setDualResult] = useState<DualHandDetectionResult | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);

  useEffect(() => {
    const unsub = handTracker.subscribe((res) => {
      setDualResult(res);
      setIsCameraActive(handTracker.getIsRunning());
    });
    return unsub;
  }, []);

  const navLinks = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'tracking', label: 'Live Tracking' },
    { id: 'studio', label: 'Gesture Studio' },
    { id: 'demo', label: 'Scholarship Demo' },
    { id: 'settings', label: 'Settings' }
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-[#E5E9F2] shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
        {/* Brand Logo & Wordmark — VARANASI */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#7771E8] to-[#E7F2FF] border border-[#7771E8]/30 flex items-center justify-center text-white font-black text-base shadow-sm shadow-[#7771E8]/20">
            V
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-lg tracking-tight text-[#18243A]">
                VARANASI <span className="text-[#7771E8]">Vision</span>
              </span>
              <span className="hidden sm:inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EEEAFE] text-[#7771E8] border border-[#7771E8]/30">
                Dual-Hand AI
              </span>
            </div>
            <p className="text-[11px] text-[#68758B] hidden md:block">
              Two-Hand Gesture Control & Accessibility Workspace
            </p>
          </div>
        </div>

        {/* Center Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1 bg-[#F8F9FC] p-1.5 rounded-2xl border border-[#E5E9F2]">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => setActiveView(link.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeView === link.id
                  ? 'bg-white text-[#7771E8] shadow-2xs border border-[#E5E9F2]'
                  : 'text-[#68758B] hover:text-[#18243A] hover:bg-white/60'
              }`}
            >
              {link.label}
            </button>
          ))}
        </nav>

        {/* Right Action Cluster */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Dual-Hand Live Detection Status Pills */}
          <div className="hidden xl:flex items-center gap-1.5 bg-[#F8F9FC] border border-[#E5E9F2] rounded-xl px-2.5 py-1 text-[11px] font-technical">
            <span className={`inline-flex items-center gap-1 font-bold ${
              dualResult?.leftHand.detected ? 'text-[#7771E8]' : 'text-slate-400'
            }`}>
              <span className={`w-2 h-2 rounded-full ${dualResult?.leftHand.detected ? 'bg-[#7771E8]' : 'bg-slate-300'}`} />
              L: {dualResult?.leftHand.detected ? dualResult.leftHand.gesture : 'Off'}
            </span>
            <span className="text-slate-300">|</span>
            <span className={`inline-flex items-center gap-1 font-bold ${
              dualResult?.rightHand.detected ? 'text-[#279B75]' : 'text-slate-400'
            }`}>
              <span className={`w-2 h-2 rounded-full ${dualResult?.rightHand.detected ? 'bg-[#279B75]' : 'bg-slate-300'}`} />
              R: {dualResult?.rightHand.detected ? dualResult.rightHand.gesture : 'Off'}
            </span>
          </div>

          {/* Regional Language Selector */}
          <div className="hidden sm:flex items-center gap-1 bg-[#F8F9FC] border border-[#E5E9F2] rounded-xl p-1">
            <Languages className="w-3.5 h-3.5 text-[#7771E8] ml-1.5" />
            <select
              value={currentLang}
              onChange={(e) => onSelectLang(e.target.value as SupportedLanguage)}
              aria-label="Select Regional Language"
              className="bg-transparent text-xs font-bold text-[#18243A] py-1 px-1.5 focus:outline-none cursor-pointer"
            >
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeName} ({l.name})
                </option>
              ))}
            </select>
          </div>

          {/* Privacy Firewall Badge */}
          <button
            onClick={onOpenPrivacyModal}
            className="flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-xl bg-[#DDF5E8] text-[#147D6F] border border-[#279B75]/30 hover:bg-[#D4F3E1] transition-colors shadow-2xs"
            title="Open Zero-Knowledge Privacy Vault Inspector"
          >
            <ShieldCheck className="w-4 h-4 text-[#279B75]" />
            <span className="hidden md:inline">Vault Active</span>
          </button>

          {/* Quick Wizard CTA */}
          <button
            onClick={onLaunchWizard}
            className="flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-xl bg-[#7771E8] hover:bg-[#6862D5] text-white shadow-sm shadow-[#7771E8]/20 transition-all transform active:scale-95"
          >
            <Sparkles className="w-3.5 h-3.5 text-white" />
            <span className="hidden sm:inline">Spotlight Guide</span>
          </button>

          {/* Emergency Stop Switch */}
          <button
            onClick={onEmergencyStop}
            title="Emergency Halt: Stop all tracking & audio"
            className="p-2 rounded-xl bg-[#FFE8D8] text-[#E4A34B] hover:bg-[#FFDFC9] border border-[#FFE8D8] transition-colors"
          >
            <StopCircle className="w-4 h-4 text-[#D95F6A]" />
          </button>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl bg-[#F8F9FC] border border-[#E5E9F2] text-[#68758B] hover:text-[#18243A]"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5 text-[#18243A]" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-[#E5E9F2] px-4 py-3 space-y-2 animate-in slide-in-from-top duration-200">
          <div className="grid grid-cols-2 gap-2 pb-2 border-b border-[#E5E9F2]">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => {
                  setActiveView(link.id);
                  setMobileMenuOpen(false);
                }}
                className={`py-2 px-3 rounded-xl text-left text-xs font-bold ${
                  activeView === link.id
                    ? 'bg-[#EEEAFE] text-[#7771E8]'
                    : 'text-[#68758B] hover:bg-[#F8F9FC]'
                }`}
              >
                {link.label}
              </button>
            ))}
          </div>
          <div className="flex items-center justify-between pt-1">
            <span className="text-xs text-[#68758B] font-bold">Language:</span>
            <div className="flex gap-1">
              {SUPPORTED_LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  onClick={() => onSelectLang(l.code)}
                  className={`text-xs px-2.5 py-1 rounded-lg font-bold ${
                    currentLang === l.code
                      ? 'bg-[#7771E8] text-white'
                      : 'bg-[#F8F9FC] text-[#68758B]'
                  }`}
                >
                  {l.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

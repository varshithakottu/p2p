import React, { useState } from 'react';
import {
  Sparkles,
  Search,
  Hand,
  Volume2,
  FileCheck2,
  ShieldCheck,
  Languages,
  ArrowRight,
  CheckCircle2,
  Lock,
  Layers,
  PanelRightClose,
  PanelRightOpen,
  HelpCircle,
  ExternalLink,
  Laptop,
  Sliders,
  Camera
} from 'lucide-react';
import { TopNavigation } from './components/layout/TopNavigation';
import { Sidebar } from './components/layout/Sidebar';
import { HeroSection } from './components/hero/HeroSection';
import { LiveVisionStudio } from './components/vision/LiveVisionStudio';
import { GestureCommandCenter } from './components/gestures/GestureCommandCenter';
import { GestureStudioView } from './components/gestures/GestureStudioView';
import { ScholarshipDemoPortal } from './demo-portal/ScholarshipDemoPortal';
import { SignBridgeAssistant } from './components/SignBridgeAssistant';
import { AirTouchHUD } from './modules/cursor/AirTouchHUD';
import { GuidedFormWizard } from './modules/form-wizard/GuidedFormWizard';
import { PrivacyInspectorModal } from './modules/privacy/PrivacyInspectorModal';
import { FormFieldState, SupportedLanguage } from './types';
import { PageScanner } from './modules/scanner/pageScanner';

export default function App() {
  const [activeView, setActiveView] = useState<string>('dashboard');
  const [formData, setFormData] = useState<FormFieldState>({
    fullName: '',
    dob: '',
    category: '',
    phone: '',
    aadhaar: '',
    state: '',
    declaration: false
  });

  const [selectedText, setSelectedText] = useState<string>(
    'The applicant must furnish an indemnity bond prior to disbursement.'
  );
  const [currentLang, setCurrentLang] = useState<SupportedLanguage>('te');
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [isPrivacyModalOpen, setIsPrivacyModalOpen] = useState(false);
  const [spotlightField, setSpotlightField] = useState<string | null>(null);
  const [isAssistantOpen, setIsAssistantOpen] = useState(true);

  const handleSelectTextToExplain = (text: string) => {
    setSelectedText(text);
    if (!isAssistantOpen) setIsAssistantOpen(true);
  };

  const handleFocusField = (fieldName: keyof FormFieldState) => {
    if (fieldName === 'aadhaar') {
      setSelectedText('Furnish valid 12-digit Aadhaar identification card for mandatory direct benefit transfer verification.');
    } else if (fieldName === 'category') {
      setSelectedText('Non-creamy layer OBC certificates issued prior to the current financial year stand invalidated.');
    }
  };

  const handleEmergencyStop = () => {
    window.speechSynthesis?.cancel();
  };

  return (
    <div className="min-h-screen bg-[#F8F9FC] text-[#18243A] flex flex-col antialiased font-sans">
      {/* Top Navigation */}
      <TopNavigation
        currentLang={currentLang}
        onSelectLang={(lang) => setCurrentLang(lang)}
        onOpenPrivacyModal={() => setIsPrivacyModalOpen(true)}
        onLaunchWizard={() => setIsWizardOpen(true)}
        onEmergencyStop={handleEmergencyStop}
        activeView={activeView}
        setActiveView={setActiveView}
      />

      {/* Main Workspace Body with Left Sidebar */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar */}
        <Sidebar
          activeView={activeView}
          setActiveView={setActiveView}
          onLaunchWizard={() => setIsWizardOpen(true)}
        />

        {/* Center Stage */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6">
          {/* View: Dashboard */}
          {activeView === 'dashboard' && (
            <>
              {/* Hero Banner */}
              <HeroSection
                onLaunchDemo={() => setActiveView('demo')}
                onLaunchTracking={() => setActiveView('tracking')}
                onOpenStudio={() => setActiveView('studio')}
              />

              {/* Two-Column Dual-Hand AI Vision Workspace */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Left Panel: Live Vision Studio */}
                <LiveVisionStudio />

                {/* Right Panel: Gesture Command Center */}
                <GestureCommandCenter />
              </div>

              {/* Synthetic Scholarship Application Portal */}
              <div className="pt-4">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-extrabold text-[#18243A]">
                      Synthetic Accessibility Portal Demo
                    </h3>
                    <p className="text-xs text-[#68758B]">
                      Interact with complex forms using dual-hand air gestures, speech recognition, and spotlight assistance.
                    </p>
                  </div>
                  <button
                    onClick={() => setIsAssistantOpen(!isAssistantOpen)}
                    className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl bg-white border border-[#E5E9F2] text-[#68758B] hover:text-[#18243A] shadow-2xs transition-colors"
                  >
                    {isAssistantOpen ? <PanelRightClose className="w-4 h-4" /> : <PanelRightOpen className="w-4 h-4" />}
                    <span>{isAssistantOpen ? 'Hide Co-Pilot' : 'Show Co-Pilot'}</span>
                  </button>
                </div>

                <ScholarshipDemoPortal
                  formData={formData}
                  setFormData={setFormData}
                  onSelectTextToExplain={handleSelectTextToExplain}
                  onFocusField={handleFocusField}
                  onSubmitSuccess={() => {}}
                  activeSpotlightField={spotlightField}
                />
              </div>
            </>
          )}

          {/* View: Live Vision Studio (Dedicated) */}
          {activeView === 'tracking' && (
            <div className="space-y-6">
              <LiveVisionStudio />
              <GestureCommandCenter />
            </div>
          )}

          {/* View: Gesture Studio (Configuration & 10 Commands) */}
          {activeView === 'studio' && (
            <GestureStudioView />
          )}

          {/* View: Scholarship Form Demo */}
          {activeView === 'demo' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h2 className="text-xl font-extrabold text-[#18243A]">Scholarship Application Portal</h2>
                  <p className="text-xs text-[#68758B]">Government merit assistance scheme synthetic test environment</p>
                </div>
                <button
                  onClick={() => setIsAssistantOpen(!isAssistantOpen)}
                  className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl bg-white border border-[#E5E9F2] text-[#68758B] hover:text-[#18243A]"
                >
                  {isAssistantOpen ? <PanelRightClose className="w-4 h-4" /> : <PanelRightOpen className="w-4 h-4" />}
                  <span>{isAssistantOpen ? 'Hide Co-Pilot' : 'Show Co-Pilot'}</span>
                </button>
              </div>

              <ScholarshipDemoPortal
                formData={formData}
                setFormData={setFormData}
                onSelectTextToExplain={handleSelectTextToExplain}
                onFocusField={handleFocusField}
                onSubmitSuccess={() => {}}
                activeSpotlightField={spotlightField}
              />
            </div>
          )}

          {/* View: DOM Page Scanner */}
          {activeView === 'scanner' && (
            <div className="max-w-4xl mx-auto p-6 bg-white border border-[#E5E9F2] rounded-3xl shadow-xs space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-[#E5E9F2]">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-2xl bg-[#DDF5E8] text-[#279B75]">
                    <Search className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-xl font-extrabold text-[#18243A]">DOM Page Scanner</h2>
                    <p className="text-xs text-[#68758B]">Real-time accessibility element extraction and privacy classification</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    PageScanner.scanDocument();
                    if (!isAssistantOpen) setIsAssistantOpen(true);
                  }}
                  className="px-4 py-2 rounded-xl bg-[#7771E8] text-white text-xs font-bold shadow-xs hover:bg-[#6862D5]"
                >
                  Scan Active Page
                </button>
              </div>
              <p className="text-xs text-[#68758B] leading-relaxed">
                The VARANASI DOM scanner safely parses interactive elements without transmitting sensitive credentials to third-party endpoints.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
                <div className="p-4 rounded-2xl bg-[#F8F9FC] border border-[#E5E9F2]">
                  <h4 className="text-xs font-bold text-[#18243A] mb-1">Non-Destructive</h4>
                  <p className="text-[11px] text-[#68758B]">Uses `data-sb-id` attributes to pinpoint elements without modifying page code.</p>
                </div>
                <div className="p-4 rounded-2xl bg-[#F8F9FC] border border-[#E5E9F2]">
                  <h4 className="text-xs font-bold text-[#18243A] mb-1">PII Redaction</h4>
                  <p className="text-[11px] text-[#68758B]">Excludes Aadhaar numbers, phones, and passwords from external AI requests.</p>
                </div>
                <div className="p-4 rounded-2xl bg-[#F8F9FC] border border-[#E5E9F2]">
                  <h4 className="text-xs font-bold text-[#18243A] mb-1">Spotlight Sync</h4>
                  <p className="text-[11px] text-[#68758B]">Coordinates directly with the Guided Form Wizard to illuminate inputs in sequence.</p>
                </div>
              </div>
            </div>
          )}

          {/* View: 3D ISL Studio */}
          {activeView === 'avatar' && (
            <div className="max-w-4xl mx-auto p-6 bg-white border border-[#E5E9F2] rounded-3xl shadow-xs space-y-5">
              <div className="flex items-center gap-3 pb-4 border-b border-[#E5E9F2]">
                <div className="p-2.5 rounded-2xl bg-[#EEEAFE] text-[#7771E8]">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-[#18243A]">3D Indian Sign Language (ISL) Studio</h2>
                  <p className="text-xs text-[#68758B]">Verified procedural sign language rig with synchronized captions</p>
                </div>
              </div>
              <p className="text-xs text-[#68758B] leading-relaxed">
                VARANASI's 3D avatar communicates verified Indian Sign Language (ISL) gloss items for critical scholarship and administrative processes.
              </p>
              <div className="p-4 rounded-2xl bg-gradient-to-br from-[#EEEAFE] to-[#E7F2FF] border border-[#7771E8]/30 space-y-2">
                <h4 className="text-xs font-extrabold text-[#18243A]">Verified ISL Gesture Registry:</h4>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {['APPLICANT', 'PROMISE', 'DOCUMENT', 'SIGN', 'MONEY', 'RELEASE', 'FAMILY', 'INCOME', 'LIMIT', 'AADHAAR', 'PHONE', 'CHECKBOX', 'HELP', 'HELLO', 'SUBMIT'].map((gloss) => (
                    <span
                      key={gloss}
                      onClick={() => setSelectedText(gloss)}
                      className="px-2.5 py-1 rounded-xl bg-white border border-[#7771E8]/30 text-[11px] font-mono font-bold text-[#7771E8] cursor-pointer hover:bg-[#7771E8] hover:text-white transition-all shadow-2xs"
                    >
                      {gloss}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* View: Privacy Vault */}
          {activeView === 'privacy' && (
            <div className="max-w-4xl mx-auto p-6 bg-white border border-[#E5E9F2] rounded-3xl shadow-xs space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-[#E5E9F2]">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-2xl bg-[#DDF5E8] text-[#279B75]">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-xl font-extrabold text-[#18243A]">Zero-Knowledge Privacy Vault</h2>
                    <p className="text-xs text-[#68758B]">Hardware boundary enforcement & client-side encryption policy</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsPrivacyModalOpen(true)}
                  className="px-4 py-2 rounded-xl bg-[#279B75] text-white text-xs font-bold shadow-xs hover:bg-[#1EAB92]"
                >
                  Open Audit Inspector
                </button>
              </div>
              <p className="text-xs text-[#68758B] leading-relaxed">
                The Privacy Firewall intercepts all outbound requests and guarantees that Aadhaar numbers, passwords, OTPs, and private identifiers never leave the browser runtime.
              </p>
            </div>
          )}

          {/* View: Settings */}
          {activeView === 'settings' && (
            <div className="max-w-4xl mx-auto p-6 bg-white border border-[#E5E9F2] rounded-3xl shadow-xs space-y-5">
              <div className="flex items-center gap-3 pb-4 border-b border-[#E5E9F2]">
                <div className="p-2.5 rounded-2xl bg-[#EEEAFE] text-[#7771E8]">
                  <Sliders className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-[#18243A]">System Settings & Preferences</h2>
                  <p className="text-xs text-[#68758B]">Vision model, camera input, and audio configuration</p>
                </div>
              </div>

              <div className="space-y-4 text-xs">
                <div className="p-4 rounded-2xl bg-[#F8F9FC] border border-[#E5E9F2] flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-[#18243A]">Simultaneous Two-Hand Detection</h4>
                    <p className="text-[#68758B]">MediaPipe HandLandmarker configured for up to 2 hands (GPU/CPU cascade)</p>
                  </div>
                  <span className="text-[11px] font-bold text-[#279B75] bg-[#DDF5E8] px-2.5 py-1 rounded-xl">
                    Enabled (2 Hands)
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-[#F8F9FC] border border-[#E5E9F2] flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-[#18243A]">Local WASM Inference</h4>
                    <p className="text-[#68758B]">All camera frames processed locally; zero network uploads</p>
                  </div>
                  <span className="text-[11px] font-bold text-[#279B75] bg-[#DDF5E8] px-2.5 py-1 rounded-xl">
                    Strict Local Boundary
                  </span>
                </div>
              </div>
            </div>
          )}
        </main>

        {/* Right Drawer: Co-Pilot Assistant */}
        {isAssistantOpen && (
          <SignBridgeAssistant
            selectedText={selectedText}
            onLaunchWizard={() => setIsWizardOpen(true)}
            onOpenPrivacyModal={() => setIsPrivacyModalOpen(true)}
            isWizardActive={isWizardOpen}
            onClose={() => setIsAssistantOpen(false)}
          />
        )}
      </div>

      {/* Floating Air-Touch Reticle */}
      <AirTouchHUD />

      {/* Guided Form Wizard Spotlight Overlay */}
      {isWizardOpen && (
        <GuidedFormWizard
          formData={formData}
          setFormData={setFormData}
          currentLang={currentLang}
          onClose={() => {
            setIsWizardOpen(false);
            setSpotlightField(null);
          }}
          onHighlightField={(fieldName) => setSpotlightField(fieldName)}
        />
      )}

      {/* Privacy Firewall & Ledger Inspector Modal */}
      {isPrivacyModalOpen && (
        <PrivacyInspectorModal
          onClose={() => setIsPrivacyModalOpen(false)}
        />
      )}
    </div>
  );
}

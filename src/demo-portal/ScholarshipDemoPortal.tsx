import React, { useState } from 'react';
import {
  FileText,
  AlertTriangle,
  CheckCircle,
  HelpCircle,
  RefreshCw,
  Shield,
  Send,
  Sparkles,
  Info,
  ChevronRight,
  ExternalLink
} from 'lucide-react';
import { FormFieldState } from '../types';

interface ScholarshipDemoPortalProps {
  formData: FormFieldState;
  setFormData: React.Dispatch<React.SetStateAction<FormFieldState>>;
  onSelectTextToExplain: (text: string) => void;
  onFocusField: (fieldName: keyof FormFieldState) => void;
  onSubmitSuccess: () => void;
  activeSpotlightField?: string | null;
}

export function ScholarshipDemoPortal({
  formData,
  setFormData,
  onSelectTextToExplain,
  onFocusField,
  onSubmitSuccess,
  activeSpotlightField
}: ScholarshipDemoPortalProps) {
  const [errors, setErrors] = useState<Partial<Record<keyof FormFieldState, string>>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const validate = (): boolean => {
    const errs: Partial<Record<keyof FormFieldState, string>> = {};

    if (!formData.fullName.trim()) {
      errs.fullName = 'Full legal name is required as per 10th marksheet.';
    }
    if (!formData.dob) {
      errs.dob = 'Date of birth is required.';
    }
    if (!formData.category) {
      errs.category = 'Please select a social category.';
    }
    if (!formData.phone || !/^[6-9]\d{9}$/.test(formData.phone.replace(/\D/g, ''))) {
      errs.phone = 'Valid 10-digit mobile number starting with 6-9 is required.';
    }
    if (!formData.aadhaar || formData.aadhaar.replace(/\D/g, '').length !== 12) {
      errs.aadhaar = 'Valid 12-digit synthetic Aadhaar number is required.';
    }
    if (!formData.state) {
      errs.state = 'State of domicile is required.';
    }
    if (!formData.declaration) {
      errs.declaration = 'You must affirm the declaration before submitting.';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmitAttempt = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      setShowConfirmModal(true);
    }
  };

  const handleFinalConfirmSubmit = () => {
    setShowConfirmModal(false);
    setIsSubmitted(true);
    onSubmitSuccess();
  };

  const handleFillSyntheticDemo = () => {
    setFormData({
      fullName: 'Ramesh Kumar',
      dob: '2004-08-15',
      category: 'OBC',
      phone: '9848022338',
      aadhaar: '234567890123',
      state: 'Andhra Pradesh',
      declaration: true
    });
    setErrors({});
  };

  const handleReset = () => {
    setFormData({
      fullName: '',
      dob: '',
      category: '',
      phone: '',
      aadhaar: '',
      state: '',
      declaration: false
    });
    setErrors({});
    setIsSubmitted(false);
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-5 md:p-8 bg-white border border-[#E8EAF2] rounded-3xl shadow-sm relative">
      {/* Official-looking synthetic header in pastel styling */}
      <div className="border-b border-[#E8EAF2] pb-5 mb-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#E9DFFF] to-[#DDF0FF] border border-[#C9D5FF] flex items-center justify-center text-2xl shadow-2xs">
              🏛️
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#E9DFFF] text-[#7764F7] border border-[#C9D5FF]">
                  SYNTHETIC ACCESSIBILITY DEMO
                </span>
                <span className="text-[11px] text-[#61718B] font-technical">Form ID: NSP-MERIT-2026-X</span>
              </div>
              <h1 className="text-xl md:text-2xl font-extrabold text-[#172B4D] mt-1 tracking-tight">
                National Merit Financial Assistance Scheme
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleFillSyntheticDemo}
              className="text-xs bg-[#E9DFFF]/70 hover:bg-[#E9DFFF] text-[#7764F7] px-3.5 py-2 rounded-xl border border-[#C9D5FF] flex items-center gap-1.5 transition-colors font-bold shadow-2xs"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Fill Demo Data
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="text-xs bg-[#FFFBF7] hover:bg-[#F5F1EC] text-[#61718B] hover:text-[#172B4D] px-3 py-2 rounded-xl border border-[#E8EAF2] flex items-center gap-1.5 transition-colors font-semibold"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Complex bureaucratic instruction paragraphs for AI Jargon Buster */}
      <div className="mb-6 bg-gradient-to-br from-[#FFFBF7] to-[#FBF9FF] border border-[#E8EAF2] rounded-2xl p-4 sm:p-5 shadow-2xs">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2 text-xs font-bold text-[#E6A23C]">
            <AlertTriangle className="w-4 h-4 text-[#E6A23C]" />
            <span>Statutory Instructions & Eligibility Notice</span>
          </div>
          <span className="text-[11px] text-[#61718B] font-medium hidden sm:inline">
            💡 Click any sentence below to test SignBridge Jargon Buster
          </span>
        </div>

        <div className="space-y-2 text-xs text-[#172B4D] leading-relaxed">
          <div
            onClick={() => onSelectTextToExplain('The applicant must furnish an indemnity bond prior to disbursement.')}
            className="cursor-pointer p-3 rounded-xl bg-white hover:bg-[#E9DFFF]/40 transition-all border border-[#E8EAF2] hover:border-[#7764F7]/40 flex items-start justify-between group shadow-2xs"
          >
            <span className="font-medium text-[#172B4D]">
              1. "The applicant must furnish an indemnity bond prior to disbursement."
            </span>
            <span className="text-[11px] text-[#7764F7] font-bold group-hover:translate-x-1 transition-transform ml-2 shrink-0 flex items-center gap-1">
              Explain <ChevronRight className="w-3 h-3" />
            </span>
          </div>

          <div
            onClick={() => onSelectTextToExplain('Parental gross annual ceiling must not exceed INR 2,50,000 as per tahsildar income certificate.')}
            className="cursor-pointer p-3 rounded-xl bg-white hover:bg-[#E9DFFF]/40 transition-all border border-[#E8EAF2] hover:border-[#7764F7]/40 flex items-start justify-between group shadow-2xs"
          >
            <span className="font-medium text-[#172B4D]">
              2. "Parental gross annual ceiling must not exceed INR 2,50,000 as per tahsildar income certificate."
            </span>
            <span className="text-[11px] text-[#7764F7] font-bold group-hover:translate-x-1 transition-transform ml-2 shrink-0 flex items-center gap-1">
              Explain <ChevronRight className="w-3 h-3" />
            </span>
          </div>

          <div
            onClick={() => onSelectTextToExplain('Non-creamy layer OBC certificates issued prior to the current financial year stand invalidated.')}
            className="cursor-pointer p-3 rounded-xl bg-white hover:bg-[#E9DFFF]/40 transition-all border border-[#E8EAF2] hover:border-[#7764F7]/40 flex items-start justify-between group shadow-2xs"
          >
            <span className="font-medium text-[#172B4D]">
              3. "Non-creamy layer OBC certificates issued prior to the current financial year stand invalidated."
            </span>
            <span className="text-[11px] text-[#7764F7] font-bold group-hover:translate-x-1 transition-transform ml-2 shrink-0 flex items-center gap-1">
              Explain <ChevronRight className="w-3 h-3" />
            </span>
          </div>
        </div>
      </div>

      {/* Main Interactive Form */}
      <form onSubmit={handleSubmitAttempt} className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Full Name */}
          <div
            id="form-field-fullName"
            className={`p-3.5 rounded-2xl border transition-all ${
              activeSpotlightField === 'fullName'
                ? 'border-[#7764F7] bg-[#E9DFFF]/30 ring-3 ring-[#7764F7]/25 shadow-sm'
                : 'border-[#E8EAF2] bg-[#FFFBF7]/60'
            }`}
          >
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-2">
                <label htmlFor="field-fullName" className="text-xs font-bold text-[#172B4D]">
                  Full Legal Name <span className="text-[#D95765]">*</span>
                </label>
                {activeSpotlightField === 'fullName' && (
                  <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#7764F7] text-white animate-pulse">
                    ACTIVE STEP
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => onSelectTextToExplain('Full Name as per official secondary school leaving certificate.')}
                className="text-[11px] font-bold text-[#7764F7] hover:underline"
              >
                Explain Field
              </button>
            </div>
            <input
              id="field-fullName"
              name="fullName"
              type="text"
              placeholder="e.g. Ramesh Kumar"
              value={formData.fullName}
              onFocus={() => onFocusField('fullName')}
              onChange={(e) => {
                setFormData(prev => ({ ...prev, fullName: e.target.value }));
                if (errors.fullName) setErrors(prev => ({ ...prev, fullName: undefined }));
              }}
              className="w-full bg-white border border-[#E8EAF2] rounded-xl px-3.5 py-2.5 text-sm text-[#172B4D] focus:outline-none focus:border-[#7764F7] focus:ring-2 focus:ring-[#7764F7]/20 shadow-2xs"
            />
            {errors.fullName && <p className="text-[11px] text-[#D95765] mt-1 font-semibold">{errors.fullName}</p>}
          </div>

          {/* Date of Birth */}
          <div
            id="form-field-dob"
            className={`p-3.5 rounded-2xl border transition-all ${
              activeSpotlightField === 'dob'
                ? 'border-[#7764F7] bg-[#E9DFFF]/30 ring-3 ring-[#7764F7]/25 shadow-sm'
                : 'border-[#E8EAF2] bg-[#FFFBF7]/60'
            }`}
          >
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-2">
                <label htmlFor="field-dob" className="text-xs font-bold text-[#172B4D]">
                  Date of Birth <span className="text-[#D95765]">*</span>
                </label>
                {activeSpotlightField === 'dob' && (
                  <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#7764F7] text-white animate-pulse">
                    ACTIVE STEP
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => onSelectTextToExplain('Date of birth in DD/MM/YYYY format matching municipal birth certificate.')}
                className="text-[11px] font-bold text-[#7764F7] hover:underline"
              >
                Explain Field
              </button>
            </div>
            <input
              id="field-dob"
              name="dob"
              type="date"
              value={formData.dob}
              onFocus={() => onFocusField('dob')}
              onChange={(e) => {
                setFormData(prev => ({ ...prev, dob: e.target.value }));
                if (errors.dob) setErrors(prev => ({ ...prev, dob: undefined }));
              }}
              className="w-full bg-white border border-[#E8EAF2] rounded-xl px-3.5 py-2.5 text-sm text-[#172B4D] focus:outline-none focus:border-[#7764F7] focus:ring-2 focus:ring-[#7764F7]/20 shadow-2xs"
            />
            {errors.dob && <p className="text-[11px] text-[#D95765] mt-1 font-semibold">{errors.dob}</p>}
          </div>

          {/* Category Dropdown */}
          <div
            id="form-field-category"
            className={`p-3.5 rounded-2xl border transition-all ${
              activeSpotlightField === 'category'
                ? 'border-[#7764F7] bg-[#E9DFFF]/30 ring-3 ring-[#7764F7]/25 shadow-sm'
                : 'border-[#E8EAF2] bg-[#FFFBF7]/60'
            }`}
          >
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-2">
                <label htmlFor="field-category" className="text-xs font-bold text-[#172B4D]">
                  Social Category <span className="text-[#D95765]">*</span>
                </label>
                {activeSpotlightField === 'category' && (
                  <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#7764F7] text-white animate-pulse">
                    ACTIVE STEP
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => onSelectTextToExplain('Non-creamy layer OBC certificates issued prior to the current financial year stand invalidated.')}
                className="text-[11px] font-bold text-[#7764F7] hover:underline"
              >
                Explain Field
              </button>
            </div>
            <select
              id="field-category"
              name="category"
              value={formData.category}
              onFocus={() => onFocusField('category')}
              onChange={(e) => {
                setFormData(prev => ({ ...prev, category: e.target.value }));
                if (errors.category) setErrors(prev => ({ ...prev, category: undefined }));
              }}
              className="w-full bg-white border border-[#E8EAF2] rounded-xl px-3.5 py-2.5 text-sm text-[#172B4D] focus:outline-none focus:border-[#7764F7] focus:ring-2 focus:ring-[#7764F7]/20 shadow-2xs"
            >
              <option value="">-- Select Social Category --</option>
              <option value="General">General Category</option>
              <option value="OBC">Other Backward Classes (OBC - Non-Creamy)</option>
              <option value="SC">Scheduled Castes (SC)</option>
              <option value="ST">Scheduled Tribes (ST)</option>
              <option value="EWS">Economically Weaker Section (EWS)</option>
            </select>
            {errors.category && <p className="text-[11px] text-[#D95765] mt-1 font-semibold">{errors.category}</p>}
          </div>

          {/* Mobile Number */}
          <div
            id="form-field-phone"
            className={`p-3.5 rounded-2xl border transition-all ${
              activeSpotlightField === 'phone'
                ? 'border-[#7764F7] bg-[#E9DFFF]/30 ring-3 ring-[#7764F7]/25 shadow-sm'
                : 'border-[#E8EAF2] bg-[#FFFBF7]/60'
            }`}
          >
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-2">
                <label htmlFor="field-phone" className="text-xs font-bold text-[#172B4D]">
                  Permanent Mobile Number <span className="text-[#D95765]">*</span>
                </label>
                {activeSpotlightField === 'phone' && (
                  <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#7764F7] text-white animate-pulse">
                    ACTIVE STEP
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => onSelectTextToExplain('Permanent mobile number for two-factor authentication and SMS alerts.')}
                className="text-[11px] font-bold text-[#7764F7] hover:underline"
              >
                Explain Field
              </button>
            </div>
            <input
              id="field-phone"
              name="phone"
              type="tel"
              maxLength={10}
              placeholder="e.g. 9848022338"
              value={formData.phone}
              onFocus={() => onFocusField('phone')}
              onChange={(e) => {
                setFormData(prev => ({ ...prev, phone: e.target.value }));
                if (errors.phone) setErrors(prev => ({ ...prev, phone: undefined }));
              }}
              className="w-full bg-white border border-[#E8EAF2] rounded-xl px-3.5 py-2.5 text-sm text-[#172B4D] focus:outline-none focus:border-[#7764F7] focus:ring-2 focus:ring-[#7764F7]/20 shadow-2xs font-technical"
            />
            {errors.phone && <p className="text-[11px] text-[#D95765] mt-1 font-semibold">{errors.phone}</p>}
          </div>

          {/* Aadhaar Number — Sensitive Field Protected by Vault Mode */}
          <div
            id="form-field-aadhaar"
            className={`p-4 rounded-2xl border transition-all md:col-span-2 ${
              activeSpotlightField === 'aadhaar'
                ? 'border-[#E6A23C] bg-[#FFE8D8]/30 ring-3 ring-[#E6A23C]/25 shadow-sm'
                : 'border-[#FFE8D8] bg-[#FFFBF7]'
            }`}
          >
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-2">
                <label htmlFor="field-aadhaar" className="text-xs font-bold text-[#172B4D]">
                  Aadhaar Identification Number (Synthetic Demo) <span className="text-[#D95765]">*</span>
                </label>
                {activeSpotlightField === 'aadhaar' && (
                  <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#E6A23C] text-white animate-pulse">
                    ACTIVE STEP
                  </span>
                )}
                <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#FFE8D8] text-[#E6A23C] border border-[#E6A23C]/30">
                  <Shield className="w-3 h-3" />
                  VAULT PROTECTED FIELD
                </span>
              </div>
              <button
                type="button"
                onClick={() => onSelectTextToExplain('Furnish valid 12-digit Aadhaar identification card for mandatory direct benefit transfer verification.')}
                className="text-[11px] font-bold text-[#7764F7] hover:underline"
              >
                Explain Field
              </button>
            </div>
            <input
              id="field-aadhaar"
              name="aadhaar"
              type="text"
              maxLength={14}
              placeholder="e.g. 2345 6789 0123"
              value={formData.aadhaar}
              onFocus={() => onFocusField('aadhaar')}
              onChange={(e) => {
                setFormData(prev => ({ ...prev, aadhaar: e.target.value }));
                if (errors.aadhaar) setErrors(prev => ({ ...prev, aadhaar: undefined }));
              }}
              className="w-full bg-white border border-[#E8EAF2] rounded-xl px-3.5 py-2.5 text-sm text-[#172B4D] font-technical focus:outline-none focus:border-[#E6A23C] focus:ring-2 focus:ring-[#E6A23C]/20 shadow-2xs"
            />
            <p className="text-[11px] text-[#61718B] mt-1.5 flex items-center gap-1 font-medium">
              <Info className="w-3.5 h-3.5 text-[#E6A23C] shrink-0" />
              This field value is strictly blocked from external AI APIs by the SignBridge Privacy Firewall.
            </p>
            {errors.aadhaar && <p className="text-[11px] text-[#D95765] mt-1 font-semibold">{errors.aadhaar}</p>}
          </div>

          {/* State of Domicile */}
          <div
            id="form-field-state"
            className={`p-3.5 rounded-2xl border transition-all md:col-span-2 ${
              activeSpotlightField === 'state'
                ? 'border-[#7764F7] bg-[#E9DFFF]/30 ring-3 ring-[#7764F7]/25 shadow-sm'
                : 'border-[#E8EAF2] bg-[#FFFBF7]/60'
            }`}
          >
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-2">
                <label htmlFor="field-state" className="text-xs font-bold text-[#172B4D]">
                  State of Domicile <span className="text-[#D95765]">*</span>
                </label>
                {activeSpotlightField === 'state' && (
                  <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#7764F7] text-white animate-pulse">
                    ACTIVE STEP
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => onSelectTextToExplain('Select the Indian State or Union Territory where you permanently reside.')}
                className="text-[11px] font-bold text-[#7764F7] hover:underline"
              >
                Explain Field
              </button>
            </div>
            <select
              id="field-state"
              name="state"
              value={formData.state}
              onFocus={() => onFocusField('state')}
              onChange={(e) => {
                setFormData(prev => ({ ...prev, state: e.target.value }));
                if (errors.state) setErrors(prev => ({ ...prev, state: undefined }));
              }}
              className="w-full bg-white border border-[#E8EAF2] rounded-xl px-3.5 py-2.5 text-sm text-[#172B4D] focus:outline-none focus:border-[#7764F7] focus:ring-2 focus:ring-[#7764F7]/20 shadow-2xs"
            >
              <option value="">-- Select Domicile State --</option>
              <option value="Andhra Pradesh">Andhra Pradesh</option>
              <option value="Telangana">Telangana</option>
              <option value="Tamil Nadu">Tamil Nadu</option>
              <option value="Karnataka">Karnataka</option>
              <option value="Maharashtra">Maharashtra</option>
              <option value="Uttar Pradesh">Uttar Pradesh</option>
              <option value="Delhi">Delhi NCT</option>
            </select>
            {errors.state && <p className="text-[11px] text-[#D95765] mt-1 font-semibold">{errors.state}</p>}
          </div>

          {/* Declaration Checkbox */}
          <div
            id="form-field-declaration"
            className={`p-4 rounded-2xl border transition-all md:col-span-2 ${
              activeSpotlightField === 'declaration'
                ? 'border-[#7764F7] bg-[#E9DFFF]/30 ring-3 ring-[#7764F7]/25 shadow-sm'
                : 'border-[#E8EAF2] bg-[#FFFBF7]/60'
            }`}
          >
            {activeSpotlightField === 'declaration' && (
              <div className="mb-2">
                <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#7764F7] text-white animate-pulse">
                  ACTIVE STEP: SELF-DECLARATION
                </span>
              </div>
            )}
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                id="field-declaration"
                name="declaration"
                type="checkbox"
                checked={formData.declaration}
                onFocus={() => onFocusField('declaration')}
                onChange={(e) => {
                  setFormData(prev => ({ ...prev, declaration: e.target.checked }));
                  if (errors.declaration) setErrors(prev => ({ ...prev, declaration: undefined }));
                }}
                className="mt-1 w-4 h-4 rounded-md text-[#7764F7] bg-white border-[#E8EAF2] focus:ring-2 focus:ring-[#7764F7]"
              />
              <span className="text-xs text-[#61718B] leading-relaxed select-none font-medium">
                <strong className="text-[#172B4D]">Self-Declaration Affirmation:</strong> I hereby solemnly affirm that the particulars furnished above are authentic. Any discrepancy will result in immediate disqualification and legal liability.
              </span>
            </label>
            {errors.declaration && <p className="text-[11px] text-[#D95765] mt-1 font-semibold">{errors.declaration}</p>}
          </div>
        </div>

        {/* Submission Actions */}
        <div className="flex items-center justify-between pt-5 border-t border-[#E8EAF2]">
          <span className="text-xs text-[#61718B]">
            All fields marked with <span className="text-[#D95765] font-bold">*</span> are mandatory.
          </span>

          <button
            type="submit"
            className="px-6 py-3 rounded-2xl bg-[#7764F7] hover:bg-[#6853F5] text-white font-bold text-xs shadow-md shadow-[#7764F7]/25 flex items-center gap-2 transition-all transform active:scale-95"
          >
            <Send className="w-4 h-4" />
            <span>Submit Application</span>
          </button>
        </div>
      </form>

      {/* Explicit User Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white border border-[#E8EAF2] rounded-3xl max-w-md w-full p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 text-[#E6A23C] mb-3">
              <div className="p-2 rounded-xl bg-[#FFE8D8]">
                <AlertTriangle className="w-6 h-6 text-[#E6A23C]" />
              </div>
              <h3 className="text-base font-extrabold text-[#172B4D]">Confirm Submission</h3>
            </div>
            <p className="text-xs text-[#61718B] mb-4 leading-relaxed font-medium">
              In adherence with SignBridge Omni's Safety Standards, consequential actions require explicit user confirmation.
            </p>

            <div className="bg-[#FFFBF7] rounded-2xl p-4 border border-[#E8EAF2] text-xs space-y-2 mb-5 font-technical">
              <div><strong className="text-[#61718B]">Applicant:</strong> <span className="text-[#172B4D] font-bold">{formData.fullName}</span></div>
              <div><strong className="text-[#61718B]">Category:</strong> <span className="text-[#172B4D] font-bold">{formData.category}</span></div>
              <div><strong className="text-[#61718B]">State:</strong> <span className="text-[#172B4D] font-bold">{formData.state}</span></div>
              <div><strong className="text-[#61718B]">Aadhaar:</strong> <span className="text-[#E6A23C] font-bold">•••• •••• {formData.aadhaar.slice(-4)}</span></div>
            </div>

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="px-4 py-2.5 rounded-xl text-xs font-bold bg-[#FFFBF7] hover:bg-[#E8EAF2] text-[#61718B] transition-colors"
              >
                Go Back & Edit
              </button>
              <button
                type="button"
                onClick={handleFinalConfirmSubmit}
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-[#23BFA4] hover:bg-[#1EAB92] text-white transition-colors shadow-sm shadow-[#23BFA4]/20"
              >
                Yes, Submit Form
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Notification Modal */}
      {isSubmitted && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white border border-[#23BFA4]/40 rounded-3xl max-w-lg w-full p-7 shadow-2xl text-center">
            <div className="w-16 h-16 rounded-2xl bg-[#DDF5E7] border border-[#23BFA4]/30 flex items-center justify-center mx-auto mb-4 text-[#23BFA4]">
              <CheckCircle className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-extrabold text-[#172B4D]">
              Application Submitted Successfully!
            </h3>
            <p className="text-xs text-[#61718B] mt-1 font-medium">
              Synthetic Reference ID: <span className="text-[#23BFA4] font-technical font-bold">SB-2026-9482-MERIT</span>
            </p>

            <div className="my-5 p-4 bg-[#FFFBF7] rounded-2xl border border-[#E8EAF2] text-left text-xs space-y-1.5 font-technical">
              <div className="text-[#23BFA4] font-bold mb-2">Verified Demo Summary:</div>
              <div><strong>Name:</strong> {formData.fullName}</div>
              <div><strong>DOB:</strong> {formData.dob}</div>
              <div><strong>Category:</strong> {formData.category}</div>
              <div><strong>Mobile:</strong> {formData.phone}</div>
              <div><strong>State:</strong> {formData.state}</div>
              <div><strong>Privacy Status:</strong> Zero PII transmitted to external AI</div>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="w-full py-3 rounded-2xl bg-[#7764F7] hover:bg-[#6853F5] text-white font-bold text-xs shadow-md shadow-[#7764F7]/25 transition-colors"
            >
              Reset Demo for Next Judge Walkthrough
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

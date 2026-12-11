import React from 'react';
import {
  Sparkles,
  Camera,
  Hand,
  Sliders,
  ShieldCheck,
  Languages,
  ArrowRight,
  Activity
} from 'lucide-react';

interface HeroSectionProps {
  onLaunchDemo: () => void;
  onLaunchTracking: () => void;
  onOpenStudio: () => void;
}

export function HeroSection({ onLaunchDemo, onLaunchTracking, onOpenStudio }: HeroSectionProps) {
  return (
    <div className="relative overflow-hidden rounded-3xl p-6 md:p-8 border border-[#E5E9F2] shadow-sm mb-6 bg-varanasi-gradient">
      {/* Decorative Blobs */}
      <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 rounded-full bg-[#EEEAFE]/70 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/3 -mb-10 w-64 h-64 rounded-full bg-[#DDF5E8]/60 blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-3xl">
        {/* Soft Badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/90 border border-[#7771E8]/30 text-[#7771E8] text-xs font-bold mb-4 shadow-2xs backdrop-blur-xs">
          <Sparkles className="w-3.5 h-3.5 text-[#7771E8]" />
          <span>VARANASI Dual-Hand AI Vision & Accessibility Platform</span>
        </div>

        {/* Master Headline */}
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#18243A] tracking-tight leading-tight mb-3">
          Dual-Hand AI Vision. <span className="text-[#7771E8]">Touch-Free Navigation.</span> Complete Digital Accessibility.
        </h1>

        {/* Subtitle */}
        <p className="text-xs sm:text-sm text-[#68758B] leading-relaxed mb-6 font-medium max-w-2xl">
          VARANASI simultaneously tracks both hands in real-time, executing customizable two-hand gestures such as zoom, pointer navigation, and touch-free selection—paired with verified 3D Indian Sign Language and regional speech guidance.
        </p>

        {/* Action CTAs */}
        <div className="flex flex-wrap items-center gap-3 mb-6">
          <button
            onClick={onLaunchTracking}
            className="px-5 py-2.5 rounded-2xl bg-[#7771E8] hover:bg-[#6862D5] text-white font-bold text-xs shadow-md shadow-[#7771E8]/25 flex items-center gap-2 transition-all transform active:scale-95"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Launch Live Vision Studio</span>
          </button>

          <button
            onClick={onOpenStudio}
            className="px-5 py-2.5 rounded-2xl bg-white hover:bg-[#F8F9FC] text-[#18243A] font-bold text-xs border border-[#E5E9F2] shadow-2xs flex items-center gap-2 transition-all"
          >
            <Sliders className="w-3.5 h-3.5 text-[#7771E8]" />
            <span>Configure 10 Dual-Hand Gestures</span>
          </button>

          <button
            onClick={onLaunchDemo}
            className="px-4 py-2.5 rounded-2xl bg-[#DDF5E8] hover:bg-[#D0F2DF] text-[#18243A] font-bold text-xs border border-[#279B75]/30 shadow-2xs flex items-center gap-1.5 transition-all"
          >
            <span>Scholarship Form Demo</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#279B75]" />
          </button>
        </div>

        {/* Feature Badges & Trust Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-[#E5E9F2]/80">
          <div className="flex items-center gap-2 bg-white/80 px-2.5 py-1.5 rounded-xl border border-[#E5E9F2] text-[11px] font-bold text-[#18243A]">
            <Hand className="w-3.5 h-3.5 text-[#7771E8] shrink-0" />
            <span className="truncate">Simultaneous 2-Hand Tracking</span>
          </div>

          <div className="flex items-center gap-2 bg-white/80 px-2.5 py-1.5 rounded-xl border border-[#E5E9F2] text-[11px] font-bold text-[#18243A]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#279B75] shrink-0" />
            <span className="truncate">Zero Cloud Video Uploads</span>
          </div>

          <div className="flex items-center gap-2 bg-white/80 px-2.5 py-1.5 rounded-xl border border-[#E5E9F2] text-[11px] font-bold text-[#18243A]">
            <Languages className="w-3.5 h-3.5 text-[#7771E8] shrink-0" />
            <span className="truncate">Telugu / Hindi / Tamil / EN</span>
          </div>

          <div className="flex items-center gap-2 bg-white/80 px-2.5 py-1.5 rounded-xl border border-[#E5E9F2] text-[11px] font-bold text-[#18243A]">
            <Sparkles className="w-3.5 h-3.5 text-[#E4A34B] shrink-0" />
            <span className="truncate">3D ISL Avatar Studio</span>
          </div>
        </div>
      </div>
    </div>
  );
}

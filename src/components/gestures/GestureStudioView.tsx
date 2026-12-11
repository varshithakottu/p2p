import React, { useState, useEffect } from 'react';
import {
  Hand,
  Sliders,
  Sparkles,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Zap,
  Shield,
  Layers,
  Play,
  Command
} from 'lucide-react';
import { dualHandCommandEngine, DEFAULT_COMMAND_CONFIGS } from '../../modules/gestures/dualHandCommandEngine';
import { GestureCommandConfig, DualHandDetectionResult } from '../../types';

export function GestureStudioView() {
  const [configs, setConfigs] = useState<GestureCommandConfig[]>(dualHandCommandEngine.getConfigs());
  const [isPracticeMode, setIsPracticeMode] = useState(dualHandCommandEngine.getPracticeMode());
  const [cooldown, setCooldown] = useState(900);
  const [pinchThreshold, setPinchThreshold] = useState(0.075);
  const [dualResult, setDualResult] = useState<DualHandDetectionResult | null>(null);

  useEffect(() => {
    const unsub = dualHandCommandEngine.subscribe((res) => {
      setDualResult(res);
    });
    return unsub;
  }, []);

  const handleToggleEnabled = (id: string) => {
    const target = configs.find(c => c.id === id);
    if (!target) return;
    const updated = !target.enabled;
    dualHandCommandEngine.updateConfig(id as any, { enabled: updated });
    setConfigs(dualHandCommandEngine.getConfigs());
  };

  const handleResetDefaults = () => {
    dualHandCommandEngine.resetConfigs();
    setConfigs(dualHandCommandEngine.getConfigs());
    setCooldown(900);
    setPinchThreshold(0.075);
  };

  const handlePracticeToggle = () => {
    const nextVal = !isPracticeMode;
    setIsPracticeMode(nextVal);
    dualHandCommandEngine.setPracticeMode(nextVal);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Studio Header Card */}
      <div className="p-6 bg-white border border-[#E5E9F2] rounded-3xl shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#EEEAFE] to-[#E7F2FF] border border-[#7771E8]/30 flex items-center justify-center text-[#7771E8]">
            <Sliders className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-extrabold text-[#18243A]">Gesture Studio</h2>
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#EEEAFE] text-[#7771E8] border border-[#7771E8]/30">
                10 Configurable Commands
              </span>
            </div>
            <p className="text-xs text-[#68758B]">
              Customize single & dual-hand command assignments, adjust thresholds, and test in practice mode.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePracticeToggle}
            className={`px-4 py-2 rounded-2xl text-xs font-bold border transition-all ${
              isPracticeMode
                ? 'bg-[#FFE8D8] text-[#E4A34B] border-[#E4A34B]/40'
                : 'bg-[#F8F9FC] text-[#68758B] hover:text-[#18243A] border-[#E5E9F2]'
            }`}
          >
            {isPracticeMode ? 'Practice Mode: Active' : 'Live Action Mode'}
          </button>

          <button
            onClick={handleResetDefaults}
            className="px-4 py-2 rounded-2xl bg-[#F8F9FC] hover:bg-[#F1F3F9] text-[#68758B] hover:text-[#18243A] text-xs font-bold border border-[#E5E9F2] flex items-center gap-1.5 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>
        </div>
      </div>

      {/* Live Pose Observation Bar */}
      <div className="p-4 bg-gradient-to-r from-[#EEEAFE] via-[#E7F2FF] to-white border border-[#7771E8]/30 rounded-2xl flex flex-wrap items-center justify-between gap-3 shadow-2xs">
        <div className="flex items-center gap-2.5">
          <span className="w-3 h-3 rounded-full bg-[#279B75] animate-pulse" />
          <span className="text-xs font-extrabold text-[#18243A]">Live Gesture Monitor:</span>
          <span className="text-xs font-bold text-[#7771E8] bg-white px-2.5 py-0.5 rounded-full border border-[#7771E8]/30">
            {dualResult?.commandName || 'No Hands Detected'}
          </span>
        </div>

        <div className="flex items-center gap-3 text-xs text-[#68758B]">
          <span>Left: <strong className="text-[#7771E8] capitalize">{dualResult?.leftHand.gesture || 'none'}</strong></span>
          <span>Right: <strong className="text-[#279B75] capitalize">{dualResult?.rightHand.gesture || 'none'}</strong></span>
          <span>Confidence: <strong className="text-[#18243A]">{dualResult ? `${Math.round(dualResult.commandConfidence * 100)}%` : '--'}</strong></span>
        </div>
      </div>

      {/* Sensitivity & Stability Tuning Sliders */}
      <div className="p-6 bg-white border border-[#E5E9F2] rounded-3xl shadow-xs space-y-4">
        <h3 className="text-sm font-extrabold text-[#18243A] flex items-center gap-2">
          <Sliders className="w-4 h-4 text-[#7771E8]" />
          <span>Recognition Sensitivity & Temporal Smoothing</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#18243A]">Pinch Activation Distance Threshold:</span>
              <span className="font-technical font-bold text-[#7771E8]">{pinchThreshold}</span>
            </div>
            <input
              type="range"
              min="0.04"
              max="0.12"
              step="0.005"
              value={pinchThreshold}
              onChange={(e) => setPinchThreshold(parseFloat(e.target.value))}
              className="w-full accent-[#7771E8] cursor-pointer"
            />
            <p className="text-[11px] text-[#68758B]">
              Lower value requires fingertips to be closer; higher value triggers pinch click earlier.
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#18243A]">Command Debounce Cooldown:</span>
              <span className="font-technical font-bold text-[#7771E8]">{cooldown}ms</span>
            </div>
            <input
              type="range"
              min="400"
              max="2000"
              step="100"
              value={cooldown}
              onChange={(e) => setCooldown(parseInt(e.target.value))}
              className="w-full accent-[#7771E8] cursor-pointer"
            />
            <p className="text-[11px] text-[#68758B]">
              Prevents repeated execution while holding gestures.
            </p>
          </div>
        </div>
      </div>

      {/* Configured 10 Dual-Hand Commands Catalog */}
      <div className="p-6 bg-white border border-[#E5E9F2] rounded-3xl shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-[#18243A] flex items-center gap-2">
            <Command className="w-4 h-4 text-[#7771E8]" />
            <span>Configured Two-Hand & Single-Hand Command Mappings</span>
          </h3>
          <span className="text-xs text-[#68758B]">Toggle mappings on or off</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {configs.map((cmd) => (
            <div
              key={cmd.id}
              className={`p-4 rounded-2xl border transition-all ${
                cmd.enabled ? 'bg-white border-[#E5E9F2]' : 'bg-[#F8F9FC] border-[#E5E9F2] opacity-60'
              }`}
            >
              <div className="flex items-start justify-between gap-3 mb-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-xs font-extrabold text-[#18243A]">{cmd.name}</h4>
                    <span className={`text-[10px] font-bold px-2 py-0.2 rounded-full ${
                      cmd.category === 'two_hand'
                        ? 'bg-[#EEEAFE] text-[#7771E8]'
                        : cmd.category === 'left_hand'
                        ? 'bg-[#EEEAFE] text-[#7771E8]'
                        : 'bg-[#DDF5E8] text-[#279B75]'
                    }`}>
                      {cmd.category.replace('_', ' ').toUpperCase()}
                    </span>
                  </div>
                  <p className="text-xs text-[#68758B] mt-1 leading-relaxed">{cmd.description}</p>
                </div>

                <label className="relative inline-flex items-center cursor-pointer shrink-0 mt-0.5">
                  <input
                    type="checkbox"
                    checked={cmd.enabled}
                    onChange={() => handleToggleEnabled(cmd.id)}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#7771E8]" />
                </label>
              </div>

              <div className="flex items-center justify-between text-[11px] text-[#68758B] pt-2 border-t border-[#E5E9F2]">
                <span>Default Cooldown:</span>
                <span className="font-technical font-semibold">{cmd.cooldownMs}ms</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

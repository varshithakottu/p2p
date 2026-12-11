import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Command,
  History,
  Sliders,
  CheckCircle2,
  AlertCircle,
  Play,
  Pause,
  RotateCcw,
  Zap,
  Hand,
  Shield,
  Layers,
  HelpCircle,
  Trash2
} from 'lucide-react';
import { dualHandCommandEngine, DEFAULT_COMMAND_CONFIGS } from '../../modules/gestures/dualHandCommandEngine';
import { handTracker } from '../../modules/vision/handTracker';
import {
  DualHandDetectionResult,
  CommandEventLog,
  TwoHandCommandId,
  GestureCommandConfig
} from '../../types';

export function GestureCommandCenter() {
  const [dualResult, setDualResult] = useState<DualHandDetectionResult | null>(null);
  const [eventLogs, setEventLogs] = useState<CommandEventLog[]>([]);
  const [configs, setConfigs] = useState<GestureCommandConfig[]>(dualHandCommandEngine.getConfigs());
  const [isPracticeMode, setIsPracticeMode] = useState<boolean>(dualHandCommandEngine.getPracticeMode());
  const [cooldownTime, setCooldownTime] = useState<number>(900);
  const [activeTab, setActiveTab] = useState<'status' | 'logs' | 'shortcuts'>('status');

  useEffect(() => {
    const unsubCmd = dualHandCommandEngine.subscribe((res) => {
      setDualResult(res);
    });

    const unsubLogs = dualHandCommandEngine.subscribeLogs((logs) => {
      setEventLogs(logs);
    });

    return () => {
      unsubCmd();
      unsubLogs();
    };
  }, []);

  const handleTogglePracticeMode = () => {
    const nextVal = !isPracticeMode;
    setIsPracticeMode(nextVal);
    dualHandCommandEngine.setPracticeMode(nextVal);
  };

  const handleClearLogs = () => {
    dualHandCommandEngine.clearEventLogs();
  };

  const handleSimulateGesture = (scenario: TwoHandCommandId) => {
    handTracker.setDualTestGesture(scenario);
  };

  return (
    <div className="bg-white border border-[#E5E9F2] rounded-3xl p-5 shadow-xs flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-[#E5E9F2]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#DDF5E8] border border-[#279B75]/30 flex items-center justify-center text-[#279B75]">
            <Command className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-extrabold text-[#18243A]">Gesture Command Center</h3>
              {isPracticeMode && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FFE8D8] text-[#E4A34B] border border-[#E4A34B]/30">
                  Practice Mode
                </span>
              )}
            </div>
            <p className="text-xs text-[#68758B]">Active dual-hand command interpretation & dispatch</p>
          </div>
        </div>

        {/* Practice Mode Toggle */}
        <button
          onClick={handleTogglePracticeMode}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
            isPracticeMode
              ? 'bg-[#FFE8D8] text-[#E4A34B] border-[#E4A34B]/40'
              : 'bg-[#F8F9FC] text-[#68758B] hover:text-[#18243A] border-[#E5E9F2]'
          }`}
        >
          {isPracticeMode ? 'Practice: On' : 'Live Mode'}
        </button>
      </div>

      {/* Currently Recognized Two-Hand Gesture Banner */}
      <div className={`p-4 rounded-2xl border transition-all ${
        dualResult && dualResult.activeCommand !== 'none'
          ? 'bg-gradient-to-r from-[#EEEAFE] via-[#E7F2FF] to-white border-[#7771E8]/40 shadow-xs'
          : 'bg-[#F8F9FC] border-[#E5E9F2]'
      }`}>
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[10px] font-extrabold text-[#68758B] uppercase tracking-wider flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-[#7771E8]" />
            Active Dual-Hand Command:
          </span>
          <span className="text-[11px] font-technical font-bold text-[#18243A]">
            {dualResult && dualResult.activeCommand !== 'none'
              ? `${Math.round(dualResult.commandConfidence * 100)}% Confidence`
              : 'Listening...'}
          </span>
        </div>

        <h4 className="text-base font-extrabold text-[#18243A]">
          {dualResult?.commandName || 'Observing Hand Poses'}
        </h4>

        <p className="text-xs text-[#68758B] mt-1 font-medium leading-relaxed">
          {dualResult?.commandDescription || 'Position one or both hands in front of the camera to trigger actions.'}
        </p>

        {dualResult?.handDistance !== undefined && (
          <div className="mt-2.5 pt-2 border-t border-[#E5E9F2]/80 flex items-center justify-between text-[11px] font-technical text-[#68758B]">
            <span>Normalized Hand Span:</span>
            <span className="font-bold text-[#18243A]">
              {Math.round(dualResult.handDistance * 100)}%
              {dualResult.handDistanceDelta !== undefined && (
                <span className="text-[#7771E8] ml-1">
                  ({dualResult.handDistanceDelta > 0 ? '+ Apart' : '- Together'})
                </span>
              )}
            </span>
          </div>
        )}
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-[#E5E9F2]">
        <button
          onClick={() => setActiveTab('status')}
          className={`flex-1 py-2 text-xs font-bold border-b-2 transition-colors ${
            activeTab === 'status'
              ? 'border-[#7771E8] text-[#7771E8]'
              : 'border-transparent text-[#68758B] hover:text-[#18243A]'
          }`}
        >
          Quick Shortcuts (10)
        </button>
        <button
          onClick={() => setActiveTab('logs')}
          className={`flex-1 py-2 text-xs font-bold border-b-2 transition-colors flex items-center justify-center gap-1 ${
            activeTab === 'logs'
              ? 'border-[#7771E8] text-[#7771E8]'
              : 'border-transparent text-[#68758B] hover:text-[#18243A]'
          }`}
        >
          <span>Event History</span>
          {eventLogs.length > 0 && (
            <span className="w-4 h-4 rounded-full bg-[#EEEAFE] text-[#7771E8] text-[10px] flex items-center justify-center">
              {eventLogs.length}
            </span>
          )}
        </button>
      </div>

      {/* Tab 1: 10 Configured Dual-Hand Shortcuts */}
      {activeTab === 'status' && (
        <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
          {configs.map((cmd, idx) => (
            <div
              key={cmd.id}
              className={`p-2.5 rounded-xl border text-xs flex items-center justify-between transition-all ${
                dualResult?.activeCommand === cmd.id
                  ? 'bg-[#EEEAFE] border-[#7771E8]/40 shadow-2xs font-bold'
                  : 'bg-[#F8F9FC] border-[#E5E9F2]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className="w-5 h-5 rounded-lg bg-white border border-[#E5E9F2] text-[10px] font-technical font-bold text-[#68758B] flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>
                <div>
                  <h5 className="font-extrabold text-[#18243A]">{cmd.name}</h5>
                  <p className="text-[11px] text-[#68758B]">{cmd.description}</p>
                </div>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                cmd.category === 'two_hand' ? 'bg-[#EEEAFE] text-[#7771E8]' : cmd.category === 'left_hand' ? 'bg-[#EEEAFE] text-[#7771E8]' : 'bg-[#DDF5E8] text-[#279B75]'
              }`}>
                {cmd.category === 'two_hand' ? 'Dual-Hand' : cmd.category === 'left_hand' ? 'Left' : 'Right'}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Tab 2: Recent Event Log */}
      {activeTab === 'logs' && (
        <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
          <div className="flex items-center justify-between pb-1">
            <span className="text-[11px] font-bold text-[#68758B]">Recent Trigger Audit ({eventLogs.length}):</span>
            {eventLogs.length > 0 && (
              <button
                onClick={handleClearLogs}
                className="text-[11px] text-[#D95F6A] hover:underline flex items-center gap-1 font-semibold"
              >
                <Trash2 className="w-3 h-3" />
                Clear
              </button>
            )}
          </div>

          {eventLogs.length === 0 ? (
            <div className="text-center py-8 text-xs text-[#68758B]">
              No gesture commands triggered yet. Try gestures or use the simulator suite below!
            </div>
          ) : (
            eventLogs.map((log) => (
              <div
                key={log.id}
                className="p-2.5 rounded-xl bg-[#F8F9FC] border border-[#E5E9F2] text-xs font-technical flex items-start justify-between gap-2 shadow-2xs"
              >
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-[#18243A]">{log.commandName}</span>
                    <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${
                      log.accepted ? 'bg-[#DDF5E8] text-[#279B75]' : 'bg-[#FFE8D8] text-[#E4A34B]'
                    }`}>
                      {log.accepted ? 'DISPATCHED' : 'PRACTICE'}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#68758B] mt-0.5">{log.actionTriggered}</p>
                </div>
                <span className="text-[10px] text-[#68758B] shrink-0">
                  {new Date(log.timestamp).toLocaleTimeString()}
                </span>
              </div>
            ))
          )}
        </div>
      )}

      {/* Judge Simulation Suite for Two-Hand Commands */}
      <div className="border-t border-[#E5E9F2] pt-3">
        <div className="flex items-center justify-between mb-2">
          <p className="text-[10px] font-extrabold text-[#68758B] uppercase tracking-wider">
            Judge Dual-Hand Command Simulation Suite:
          </p>
          <button
            onClick={() => handleSimulateGesture('none' as any)}
            className="text-[10px] text-[#7771E8] hover:underline font-bold"
          >
            Clear Hands
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
          {[
            { id: 'both_palms_open' as const, label: 'Both Palms' },
            { id: 'both_fists_closed' as const, label: 'Both Fists' },
            { id: 'left_pinch' as const, label: 'L-Pinch' },
            { id: 'right_pinch' as const, label: 'R-Pinch' },
            { id: 'hands_moving_apart' as const, label: 'Hands Apart' },
            { id: 'hands_moving_together' as const, label: 'Hands Together' },
            { id: 'left_point' as const, label: 'L-Point' },
            { id: 'right_point' as const, label: 'R-Point' },
            { id: 'left_thumbs_up' as const, label: 'L-ThumbsUp' },
            { id: 'right_thumbs_up' as const, label: 'R-ThumbsUp' }
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => handleSimulateGesture(item.id)}
              className="py-1.5 px-2 rounded-xl bg-[#F8F9FC] hover:bg-[#EEEAFE] text-[#18243A] text-[11px] font-semibold border border-[#E5E9F2] hover:border-[#7771E8]/40 transition-colors text-center truncate"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { ShieldCheck, ShieldAlert, X, Lock, CheckCircle2, AlertOctagon, Terminal, Play } from 'lucide-react';
import { privacyFirewall } from './privacyFirewall';
import { PrivacyAuditEvent } from '../../types';

interface PrivacyInspectorModalProps {
  onClose: () => void;
}

export function PrivacyInspectorModal({ onClose }: PrivacyInspectorModalProps) {
  const [logs, setLogs] = useState<PrivacyAuditEvent[]>([]);
  const [testInput, setTestInput] = useState('My Aadhaar is 2345 6789 0123 and phone is 9848022338');
  const [testResult, setTestResult] = useState<any>(null);

  useEffect(() => {
    const unsub = privacyFirewall.subscribe((newLogs) => {
      setLogs(newLogs);
    });
    return unsub;
  }, []);

  const runFirewallTest = () => {
    const classification = privacyFirewall.classifyText(testInput);
    const sanitized = privacyFirewall.sanitizeText(testInput);
    const policyDecision = privacyFirewall.evaluatePrivacyPolicy(classification.category, testInput, true);

    setTestResult({
      classification,
      sanitized,
      policyDecision
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/35 backdrop-blur-xs">
      <div className="bg-white border border-[#E8EAF2] rounded-3xl max-w-2xl w-full p-6 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#E8EAF2]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-2xl bg-[#DDF5E7] text-[#23BFA4]">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[#172B4D]">Privacy Firewall & Vault Inspector</h3>
              <p className="text-[11px] text-[#61718B]">Client-side zero-knowledge enforcement verification</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-[#61718B] hover:text-[#172B4D] hover:bg-[#FFFBF7]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Live Interactive Policy Tester for Judges */}
        <div className="my-4 p-4 bg-[#FFFBF7] rounded-2xl border border-[#E8EAF2]">
          <span className="text-xs font-bold text-[#7764F7] block mb-1.5">
            Test Interactive Privacy Gate:
          </span>
          <div className="flex gap-2">
            <input
              type="text"
              value={testInput}
              onChange={(e) => setTestInput(e.target.value)}
              placeholder="Enter text containing sensitive Aadhaar/phone/card..."
              className="flex-1 bg-white border border-[#E8EAF2] rounded-xl px-3 py-2 text-xs text-[#172B4D] focus:outline-none focus:border-[#7764F7] focus:ring-2 focus:ring-[#7764F7]/20 font-technical"
            />
            <button
              onClick={runFirewallTest}
              className="px-4 py-2 rounded-xl bg-[#23BFA4] hover:bg-[#1EAB92] text-white font-bold text-xs shadow-2xs"
            >
              Evaluate Policy
            </button>
          </div>

          {testResult && (
            <div className="mt-3 p-3 bg-white rounded-xl border border-[#E8EAF2] text-[11px] space-y-1.5 font-technical shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-[#61718B]">Classification:</span>
                <span className="text-[#E6A23C] font-bold uppercase">{testResult.classification.category}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#61718B]">Cloud Decision:</span>
                <span className={`font-bold ${testResult.policyDecision.allowed ? 'text-[#23BFA4]' : 'text-[#D95765]'}`}>
                  {testResult.policyDecision.mode.toUpperCase()}
                </span>
              </div>
              <div>
                <span className="text-[#61718B]">Sanitized Output: </span>
                <span className="text-[#7764F7] font-semibold">{testResult.sanitized}</span>
              </div>
            </div>
          )}
        </div>

        {/* Real-time Audit Ledger */}
        <div className="flex-1 overflow-y-auto space-y-2 pr-1">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-[#61718B] flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5 text-[#23BFA4]" />
              Audit Ledger Events ({logs.length}):
            </span>
          </div>

          {logs.length === 0 ? (
            <div className="text-center py-8 text-xs text-[#61718B]">
              No security events recorded yet. Perform page scans or enter inputs to trigger the firewall.
            </div>
          ) : (
            logs.map((log) => (
              <div
                key={log.id}
                className="p-3 rounded-2xl bg-[#FFFBF7] border border-[#E8EAF2] text-xs font-technical flex items-start justify-between gap-3 shadow-2xs"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      log.decision === 'BLOCKED'
                        ? 'bg-[#FCE4EC] text-[#D95765] border border-[#D95765]/30'
                        : log.decision === 'LOCAL_VAULT'
                        ? 'bg-[#FFE8D8] text-[#E6A23C] border border-[#E6A23C]/30'
                        : 'bg-[#DDF5E7] text-[#147D6F] border border-[#23BFA4]/30'
                    }`}>
                      {log.decision}
                    </span>
                    <span className="text-[#172B4D] font-bold">{log.action}</span>
                  </div>
                  <p className="text-[11px] text-[#61718B]">{log.reason}</p>
                </div>
                <span className="text-[10px] text-[#61718B] shrink-0 font-medium">
                  {new Date(log.timestamp).toLocaleTimeString()}
                </span>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="pt-4 mt-4 border-t border-[#E8EAF2] flex items-center justify-between text-xs text-[#61718B]">
          <span className="flex items-center gap-1.5 font-medium">
            <Lock className="w-3.5 h-3.5 text-[#23BFA4]" />
            Local memory only • Zero outbound persistence
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-[#FFFBF7] hover:bg-[#E8EAF2] text-[#172B4D] font-bold border border-[#E8EAF2] transition-colors"
          >
            Close Inspector
          </button>
        </div>
      </div>
    </div>
  );
}

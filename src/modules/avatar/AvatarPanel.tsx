import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, ShieldCheck, Sparkles, Layers } from 'lucide-react';
import { SignBridgeAvatarCanvas } from './SignBridgeAvatar3D';
import { buildSigningSequence } from './islGlossRegistry';
import { SignAnimation } from '../../types';

interface AvatarPanelProps {
  islGlossTokens: string[];
  simplifiedText?: string;
}

export function AvatarPanel({ islGlossTokens, simplifiedText }: AvatarPanelProps) {
  const [sequence, setSequence] = useState<SignAnimation[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState<number>(1.0);
  const [use2DFallback, setUse2DFallback] = useState(false);
  const timerRef = useRef<any>(null);

  useEffect(() => {
    const items = buildSigningSequence(islGlossTokens && islGlossTokens.length > 0 ? islGlossTokens : ['HELLO']);
    setSequence(items);
    setCurrentIndex(0);
    setIsPlaying(true);
  }, [islGlossTokens]);

  // Sequence playback timer loop
  useEffect(() => {
    if (!isPlaying || sequence.length === 0) {
      if (timerRef.current) clearTimeout(timerRef.current);
      return;
    }

    const currentItem = sequence[currentIndex];
    const duration = (currentItem?.durationMs || 1400) / speed;

    timerRef.current = setTimeout(() => {
      setCurrentIndex(prev => {
        if (prev + 1 < sequence.length) {
          return prev + 1;
        } else {
          return 0;
        }
      });
    }, duration);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isPlaying, currentIndex, sequence, speed]);

  const currentItem = sequence[currentIndex] || {
    gloss: 'IDLE',
    type: 'verified_isl',
    description: 'Avatar standing by in resting position.'
  };

  const isVerified = currentItem.type === 'verified_isl';

  return (
    <div className="flex flex-col bg-white border border-[#E8EAF2] rounded-2xl overflow-hidden shadow-xs">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-[#FFFBF7] border-b border-[#E8EAF2]">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#7764F7]" />
          <h3 className="text-xs font-bold text-[#172B4D]">3D SignBridge Avatar (ISL)</h3>
        </div>
        <div className="flex items-center gap-2">
          <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
            isVerified ? 'bg-[#DDF5E7] text-[#147D6F] border border-[#23BFA4]/30' : 'bg-[#FFE8D8] text-[#E6A23C] border border-[#E6A23C]/30'
          }`}>
            <ShieldCheck className="w-3 h-3 text-[#23BFA4]" />
            {isVerified ? 'Verified ISL' : 'Fingerspelling'}
          </span>
          <button
            onClick={() => setUse2DFallback(!use2DFallback)}
            title="Toggle 2D / 3D Mode"
            className="text-[11px] font-semibold text-[#61718B] hover:text-[#172B4D] px-2 py-0.5 rounded-lg border border-[#E8EAF2] bg-white"
          >
            {use2DFallback ? '3D' : '2D'}
          </button>
        </div>
      </div>

      {/* 3D / 2D Canvas Area with Soft Pastel Gradient */}
      <div className="relative w-full h-56 bg-gradient-to-b from-[#F0E8FF] via-[#E4F3FF]/60 to-[#FFF0E5]/50 flex items-center justify-center overflow-hidden">
        {use2DFallback ? (
          <div className="flex flex-col items-center justify-center text-center p-4">
            <div className="w-20 h-20 rounded-2xl bg-white border-2 border-[#7764F7] flex items-center justify-center mb-2 shadow-sm animate-pulse">
              <span className="text-2xl font-black text-[#7764F7]">{currentItem.gloss.charAt(0)}</span>
            </div>
            <p className="text-sm font-bold text-[#172B4D]">{currentItem.gloss}</p>
            <p className="text-xs text-[#61718B] mt-1 max-w-xs">{currentItem.description}</p>
          </div>
        ) : (
          <SignBridgeAvatarCanvas
            currentGloss={currentItem.gloss}
            isPlaying={isPlaying}
            speed={speed}
          />
        )}

        {/* Live Synchronized Caption Overlay */}
        <div className="absolute bottom-2.5 left-2.5 right-2.5 bg-white/95 backdrop-blur-md border border-[#E8EAF2] rounded-xl p-2.5 shadow-sm">
          <div className="flex items-center justify-between text-xs">
            <span className="font-mono font-extrabold text-[#7764F7] tracking-wider uppercase">
              {currentItem.gloss}
            </span>
            <span className="text-[11px] font-semibold text-[#61718B]">
              {sequence.length > 0 ? `${currentIndex + 1} of ${sequence.length}` : '0 / 0'}
            </span>
          </div>
          <p className="text-[11px] text-[#61718B] truncate mt-0.5 font-medium">
            {currentItem.description}
          </p>
        </div>
      </div>

      {/* Gloss Token Progression Bar */}
      <div className="px-3 py-2 bg-[#FFFBF7] border-t border-[#E8EAF2] flex items-center gap-1.5 overflow-x-auto">
        {sequence.map((item, idx) => (
          <button
            key={`${item.id}-${idx}`}
            onClick={() => {
              setCurrentIndex(idx);
              setIsPlaying(true);
            }}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-mono whitespace-nowrap transition-all ${
              idx === currentIndex
                ? 'bg-[#7764F7] text-white font-bold shadow-2xs'
                : 'bg-white text-[#61718B] hover:text-[#172B4D] border border-[#E8EAF2]'
            }`}
          >
            {item.gloss}
          </button>
        ))}
      </div>

      {/* Controls Bar */}
      <div className="flex items-center justify-between px-3 py-2.5 bg-white border-t border-[#E8EAF2]">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="p-1.5 rounded-xl bg-[#FFFBF7] hover:bg-[#E9DFFF] text-[#172B4D] border border-[#E8EAF2] transition-colors"
            title={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 text-[#7764F7]" />}
          </button>
          <button
            onClick={() => {
              setCurrentIndex(0);
              setIsPlaying(true);
            }}
            className="p-1.5 rounded-xl bg-[#FFFBF7] hover:bg-[#E9DFFF] text-[#61718B] hover:text-[#172B4D] border border-[#E8EAF2] transition-colors"
            title="Replay from start"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Speed toggle */}
        <div className="flex items-center gap-1">
          <span className="text-[11px] text-[#61718B] font-semibold mr-1">Speed:</span>
          {[0.75, 1.0, 1.25].map(s => (
            <button
              key={s}
              onClick={() => setSpeed(s)}
              className={`text-[11px] px-2 py-0.5 rounded-md font-semibold transition-colors ${
                speed === s ? 'bg-[#7764F7] text-white' : 'text-[#61718B] hover:bg-[#FFFBF7]'
              }`}
            >
              {s}x
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

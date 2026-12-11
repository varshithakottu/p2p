import React, { useRef, useState, useEffect } from 'react';
import {
  Camera,
  CameraOff,
  Hand,
  Play,
  Square,
  Activity,
  Layers,
  ZoomIn,
  ZoomOut,
  ShieldCheck,
  Sparkles,
  Info
} from 'lucide-react';
import { handTracker } from '../../modules/vision/handTracker';
import { dualHandCommandEngine } from '../../modules/gestures/dualHandCommandEngine';
import { DualHandDetectionResult } from '../../types';

interface LiveVisionStudioProps {
  onToggleTracking?: (active: boolean) => void;
}

export function LiveVisionStudio({ onToggleTracking }: LiveVisionStudioProps) {
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [dualResult, setDualResult] = useState<DualHandDetectionResult | null>(null);
  const [isSkeletonOnly, setIsSkeletonOnly] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1.0);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const unsub = handTracker.subscribe((res) => {
      setDualResult(res);
      setZoomLevel(dualHandCommandEngine.getZoomLevel());
    });

    return () => {
      unsub();
    };
  }, []);

  const handleToggleCamera = async () => {
    if (isCameraActive) {
      handTracker.stop();
      setIsCameraActive(false);
      setCameraError(null);
      if (onToggleTracking) onToggleTracking(false);
    } else {
      if (!videoRef.current || !canvasRef.current) return;
      const res = await handTracker.start(videoRef.current, canvasRef.current);
      if (res.success) {
        setIsCameraActive(true);
        setCameraError(null);
        if (onToggleTracking) onToggleTracking(true);
      } else {
        setCameraError(res.error || 'Failed to start camera.');
        setIsCameraActive(false);
      }
    }
  };

  const handleToggleSkeleton = () => {
    const nextVal = !isSkeletonOnly;
    setIsSkeletonOnly(nextVal);
    handTracker.setSkeletonOnly(nextVal);
  };

  const leftHand = dualResult?.leftHand || {
    detected: false,
    handedness: 'Left' as const,
    landmarks: [],
    gesture: 'none' as const,
    confidence: 0,
    isPinching: false,
    pinchDistance: 1.0
  };

  const rightHand = dualResult?.rightHand || {
    detected: false,
    handedness: 'Right' as const,
    landmarks: [],
    gesture: 'none' as const,
    confidence: 0,
    isPinching: false,
    pinchDistance: 1.0
  };

  return (
    <div className="bg-white border border-[#E5E9F2] rounded-3xl p-5 shadow-xs flex flex-col gap-4">
      {/* Studio Header */}
      <div className="flex items-center justify-between pb-3 border-b border-[#E5E9F2]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#EEEAFE] border border-[#7771E8]/30 flex items-center justify-center text-[#7771E8]">
            <Camera className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-extrabold text-[#18243A]">Live Vision Studio</h3>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EEEAFE] text-[#7771E8] border border-[#7771E8]/30">
                Dual-Hand Active
              </span>
            </div>
            <p className="text-xs text-[#68758B]">Real-time 21-joint skeletal landmark inference</p>
          </div>
        </div>

        {/* FPS & Status Badges */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#F8F9FC] border border-[#E5E9F2] text-xs font-technical font-bold text-[#18243A]">
            <Activity className="w-3.5 h-3.5 text-[#279B75]" />
            <span>{dualResult?.fps || 0} FPS</span>
          </div>

          <button
            onClick={handleToggleSkeleton}
            className={`px-2.5 py-1 rounded-xl text-xs font-bold border transition-colors flex items-center gap-1.5 ${
              isSkeletonOnly
                ? 'bg-[#18243A] text-white border-[#18243A]'
                : 'bg-white text-[#68758B] hover:text-[#18243A] border-[#E5E9F2]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{isSkeletonOnly ? 'Skeleton View' : 'Camera + Mesh'}</span>
          </button>
        </div>
      </div>

      {/* Camera / Skeleton Viewport */}
      <div className="relative w-full aspect-video bg-[#0F172A] rounded-2xl overflow-hidden border border-[#E5E9F2] flex items-center justify-center shadow-inner">
        {/* Actual Video Stream (Mirrored) */}
        <video
          ref={videoRef}
          playsInline
          muted
          className={`w-full h-full object-cover transform -scale-x-100 transition-opacity duration-300 ${
            !isCameraActive || isSkeletonOnly ? 'opacity-0' : 'opacity-100'
          }`}
          style={{ transform: `scaleX(-1) scale(${zoomLevel})` }}
        />

        {/* HUD Landmark Overlay Canvas */}
        <canvas
          ref={canvasRef}
          width={640}
          height={480}
          className="absolute inset-0 w-full h-full transform -scale-x-100 pointer-events-none"
          style={{ transform: `scaleX(-1) scale(${zoomLevel})` }}
        />

        {/* Inactive Camera Graphic */}
        {!isCameraActive && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[#0F172A]">
            <div className="w-16 h-16 rounded-3xl bg-[#1E293B] border border-slate-700 flex items-center justify-center mb-3 text-slate-400">
              <CameraOff className="w-8 h-8" />
            </div>
            <h4 className="text-sm font-bold text-slate-200">Vision Tracking Idle</h4>
            <p className="text-xs text-slate-400 max-w-sm mt-1">
              Click Start Tracking below to enable dual-hand tracking using your webcam.
            </p>
          </div>
        )}

        {/* Live Zoom Scale Chip */}
        {zoomLevel !== 1.0 && (
          <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-sm text-white px-2.5 py-1 rounded-lg text-[11px] font-technical font-bold border border-white/20 flex items-center gap-1.5">
            <ZoomIn className="w-3 h-3 text-[#7771E8]" />
            <span>Zoom: {Math.round(zoomLevel * 100)}%</span>
          </div>
        )}

        {/* Camera Privacy Notice */}
        <div className="absolute bottom-3 right-3 bg-black/65 backdrop-blur-sm text-slate-300 px-3 py-1 rounded-xl text-[10px] font-semibold border border-white/10 flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-[#279B75]" />
          <span>Local Device WASM • Zero Video Frames Uploaded</span>
        </div>
      </div>

      {/* Camera Controls Bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={handleToggleCamera}
          className={`py-2.5 px-5 rounded-2xl text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-xs ${
            isCameraActive
              ? 'bg-[#FCE4EC] text-[#D95F6A] hover:bg-[#F9D2DE] border border-[#D95F6A]/30'
              : 'bg-[#7771E8] text-white hover:bg-[#6862D5] shadow-md shadow-[#7771E8]/25'
          }`}
        >
          {isCameraActive ? (
            <>
              <Square className="w-3.5 h-3.5" />
              <span>Stop Tracking</span>
            </>
          ) : (
            <>
              <Camera className="w-3.5 h-3.5" />
              <span>Start Dual-Hand Tracking</span>
            </>
          )}
        </button>

        <div className="flex items-center gap-2">
          <span className="text-xs text-[#68758B] font-semibold">Hands In View:</span>
          <span className={`text-xs font-extrabold px-2.5 py-1 rounded-xl border ${
            (dualResult?.handsCount || 0) > 0 ? 'bg-[#DDF5E8] text-[#279B75] border-[#279B75]/30' : 'bg-[#F8F9FC] text-[#68758B] border-[#E5E9F2]'
          }`}>
            {dualResult?.handsCount || 0} / 2 Hands
          </span>
        </div>
      </div>

      {cameraError && (
        <p className="text-xs text-[#D95F6A] bg-[#FCE4EC] border border-[#D95F6A]/20 p-2.5 rounded-xl font-semibold">
          {cameraError}
        </p>
      )}

      {/* Dual-Hand Overview Cards (LEFT HAND and RIGHT HAND) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
        {/* LEFT HAND CARD (Lavender Accent) */}
        <div className={`p-4 rounded-2xl border transition-all ${
          leftHand.detected
            ? 'bg-gradient-to-br from-[#EEEAFE] to-white border-[#7771E8]/40 shadow-xs ring-2 ring-[#7771E8]/15'
            : 'bg-[#F8F9FC] border-[#E5E9F2]'
        }`}>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-[#7771E8]" />
              <h4 className="text-xs font-extrabold text-[#18243A] uppercase tracking-wider">
                Left Hand
              </h4>
            </div>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
              leftHand.detected ? 'bg-[#7771E8] text-white' : 'bg-slate-200 text-slate-600'
            }`}>
              {leftHand.detected ? 'DETECTED' : 'NOT IN VIEW'}
            </span>
          </div>

          <div className="space-y-1.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#68758B]">Recognized Gesture:</span>
              <span className="font-extrabold text-[#7771E8] capitalize">
                {leftHand.gesture.replace('_', ' ')}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#68758B]">Landmark Tracking:</span>
              <span className="font-technical font-semibold text-[#18243A]">
                {leftHand.detected ? '21 Joints (Active)' : 'Standby'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#68758B]">Confidence Score:</span>
              <span className="font-technical font-bold text-[#18243A]">
                {leftHand.detected ? `${Math.round(leftHand.confidence * 100)}%` : '--'}
              </span>
            </div>
            {leftHand.isPinching && (
              <div className="pt-1 text-[11px] font-bold text-[#7771E8] flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Pinch Trigger Engaged</span>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT HAND CARD (Mint Accent) */}
        <div className={`p-4 rounded-2xl border transition-all ${
          rightHand.detected
            ? 'bg-gradient-to-br from-[#DDF5E8] to-white border-[#279B75]/40 shadow-xs ring-2 ring-[#279B75]/15'
            : 'bg-[#F8F9FC] border-[#E5E9F2]'
        }`}>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-[#279B75]" />
              <h4 className="text-xs font-extrabold text-[#18243A] uppercase tracking-wider">
                Right Hand
              </h4>
            </div>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
              rightHand.detected ? 'bg-[#279B75] text-white' : 'bg-slate-200 text-slate-600'
            }`}>
              {rightHand.detected ? 'DETECTED' : 'NOT IN VIEW'}
            </span>
          </div>

          <div className="space-y-1.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#68758B]">Recognized Gesture:</span>
              <span className="font-extrabold text-[#279B75] capitalize">
                {rightHand.gesture.replace('_', ' ')}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#68758B]">Landmark Tracking:</span>
              <span className="font-technical font-semibold text-[#18243A]">
                {rightHand.detected ? '21 Joints (Active)' : 'Standby'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#68758B]">Confidence Score:</span>
              <span className="font-technical font-bold text-[#18243A]">
                {rightHand.detected ? `${Math.round(rightHand.confidence * 100)}%` : '--'}
              </span>
            </div>
            {rightHand.isPinching && (
              <div className="pt-1 text-[11px] font-bold text-[#279B75] flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Pinch Trigger Engaged</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

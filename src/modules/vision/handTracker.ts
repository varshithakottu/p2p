import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import {
  HandLandmark,
  SingleHandState,
  DualHandDetectionResult,
  TwoHandCommandId
} from '../../types';
import { gestureClassifier } from '../gestures/gestureClassifier';
import { dualHandCommandEngine } from '../gestures/dualHandCommandEngine';
import { airTouchCursor } from '../cursor/airTouchCursor';

export type DualTrackingListener = (result: DualHandDetectionResult) => void;

class HandTrackerService {
  private videoElement: HTMLVideoElement | null = null;
  private canvasElement: HTMLCanvasElement | null = null;
  private stream: MediaStream | null = null;
  private handLandmarker: HandLandmarker | null = null;
  private isRunning: boolean = false;
  private animationFrameId: number | null = null;
  private listeners: DualTrackingListener[] = [];
  private lastVideoTime: number = -1;
  private isModelLoading: boolean = false;

  // Real FPS calculation
  private lastFrameTimestamp: number = performance.now();
  private frameDeltas: number[] = [];
  private currentFps: number = 0;

  // Visual options
  private isSkeletonOnly: boolean = false;

  // Synthetic test landmarks for dual hands
  private simulatedLeft: HandLandmark[] | null = null;
  private simulatedRight: HandLandmark[] | null = null;

  public subscribe(listener: DualTrackingListener): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  public setSkeletonOnly(skeletonOnly: boolean) {
    this.isSkeletonOnly = skeletonOnly;
  }

  public getSkeletonOnly(): boolean {
    return this.isSkeletonOnly;
  }

  public getCurrentFps(): number {
    return this.currentFps;
  }

  /**
   * Initializes MediaPipe HandLandmarker configured for up to 2 hands.
   */
  private async initModel(): Promise<boolean> {
    if (this.handLandmarker) return true;
    if (this.isModelLoading) return false;

    this.isModelLoading = true;
    try {
      const vision = await FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm'
      );

      // Attempt GPU delegate first, then CPU fallback
      try {
        this.handLandmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
            delegate: 'GPU'
          },
          runningMode: 'VIDEO',
          numHands: 2
        });
      } catch {
        this.handLandmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
            delegate: 'CPU'
          },
          runningMode: 'VIDEO',
          numHands: 2
        });
      }

      this.isModelLoading = false;
      return true;
    } catch (err) {
      console.warn('MediaPipe HandLandmarker initialization failed; fallback tracker active.', err);
      this.isModelLoading = false;
      return false;
    }
  }

  /**
   * Start webcam and dual-hand tracking loop.
   */
  public async start(video: HTMLVideoElement, canvas: HTMLCanvasElement): Promise<{ success: boolean; error?: string }> {
    if (this.isRunning) return { success: true };

    this.videoElement = video;
    this.canvasElement = canvas;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user'
        },
        audio: false
      });

      this.stream = stream;
      this.videoElement.srcObject = stream;
      await this.videoElement.play();

      this.isRunning = true;
      this.lastFrameTimestamp = performance.now();
      this.frameDeltas = [];

      this.initModel().catch(() => {});
      this.processLoop();

      return { success: true };
    } catch (err: any) {
      this.isRunning = false;
      const errorMsg =
        err.name === 'NotAllowedError'
          ? 'Webcam permission denied. Please grant camera access to use hand tracking.'
          : err.name === 'NotFoundError'
          ? 'No webcam detected on this device.'
          : 'Unable to start camera stream.';
      return { success: false, error: errorMsg };
    }
  }

  /**
   * Stop camera stream and inference loop cleanly.
   */
  public stop(): void {
    this.isRunning = false;

    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }

    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
    }

    if (this.videoElement) {
      this.videoElement.srcObject = null;
    }

    if (this.canvasElement) {
      const ctx = this.canvasElement.getContext('2d');
      if (ctx) ctx.clearRect(0, 0, this.canvasElement.width, this.canvasElement.height);
    }

    airTouchCursor.reset();
  }

  /**
   * Main dual-hand frame loop. Local processing only — never uploads frames.
   */
  private processLoop = () => {
    if (!this.isRunning) return;

    // Real FPS measurement
    const now = performance.now();
    const delta = now - this.lastFrameTimestamp;
    this.lastFrameTimestamp = now;
    if (delta > 0) {
      this.frameDeltas.push(1000 / delta);
      if (this.frameDeltas.length > 10) this.frameDeltas.shift();
      const sum = this.frameDeltas.reduce((a, b) => a + b, 0);
      this.currentFps = Math.round(sum / this.frameDeltas.length);
    }

    let leftHandState: SingleHandState = {
      detected: false,
      handedness: 'Left',
      landmarks: [],
      gesture: 'none',
      confidence: 0,
      isPinching: false,
      pinchDistance: 1.0
    };

    let rightHandState: SingleHandState = {
      detected: false,
      handedness: 'Right',
      landmarks: [],
      gesture: 'none',
      confidence: 0,
      isPinching: false,
      pinchDistance: 1.0
    };

    if (this.videoElement && this.videoElement.readyState >= 2) {
      // 1. Try MediaPipe HandLandmarker for up to 2 hands
      if (this.handLandmarker && this.videoElement.currentTime !== this.lastVideoTime) {
        this.lastVideoTime = this.videoElement.currentTime;
        try {
          const results = this.handLandmarker.detectForVideo(this.videoElement, performance.now());

          if (results.landmarks && results.landmarks.length > 0) {
            results.landmarks.forEach((rawLms, idx) => {
              const lms: HandLandmark[] = rawLms.map(lm => ({ x: lm.x, y: lm.y, z: lm.z }));
              const handednessCategory = results.handedness?.[idx]?.[0];
              const handednessLabel = handednessCategory?.categoryName === 'Left' ? 'Left' : 'Right';
              const confidence = handednessCategory?.score || 0.85;

              const classification = gestureClassifier.classify(lms, handednessLabel);

              const state: SingleHandState = {
                detected: true,
                handedness: handednessLabel,
                landmarks: lms,
                gesture: classification.gesture,
                confidence,
                isPinching: classification.isPinching || false,
                pinchDistance: classification.pinchDistance || 1.0,
                cursorX: classification.cursorX,
                cursorY: classification.cursorY
              };

              if (handednessLabel === 'Left') {
                leftHandState = state;
              } else {
                rightHandState = state;
              }
            });
          }
        } catch {}
      }

      // 2. Simulated test landmarks override if active
      if (this.simulatedLeft) {
        const cls = gestureClassifier.classify(this.simulatedLeft, 'Left');
        leftHandState = {
          detected: true,
          handedness: 'Left',
          landmarks: this.simulatedLeft,
          gesture: cls.gesture,
          confidence: 0.95,
          isPinching: cls.isPinching || false,
          pinchDistance: cls.pinchDistance || 1.0,
          cursorX: cls.cursorX,
          cursorY: cls.cursorY
        };
      }

      if (this.simulatedRight) {
        const cls = gestureClassifier.classify(this.simulatedRight, 'Right');
        rightHandState = {
          detected: true,
          handedness: 'Right',
          landmarks: this.simulatedRight,
          gesture: cls.gesture,
          confidence: 0.95,
          isPinching: cls.isPinching || false,
          pinchDistance: cls.pinchDistance || 1.0,
          cursorX: cls.cursorX,
          cursorY: cls.cursorY
        };
      }

      // 3. Render landmarks onto HUD canvas
      if (this.canvasElement) {
        this.drawDualHUD(leftHandState, rightHandState);
      }

      // 4. Update Air-Touch cursor with primary pointer hand
      const activePointerHand = rightHandState.detected ? rightHandState : leftHandState;
      if (activePointerHand.detected && activePointerHand.cursorX !== undefined && activePointerHand.cursorY !== undefined) {
        airTouchCursor.update(activePointerHand.cursorX, activePointerHand.cursorY, activePointerHand.isPinching);
      }

      // 5. Evaluate dual-hand command combination
      const dualResult = dualHandCommandEngine.evaluate(leftHandState, rightHandState, this.currentFps);
      this.listeners.forEach(fn => fn(dualResult));
    }

    this.animationFrameId = requestAnimationFrame(this.processLoop);
  };

  /**
   * Draw dual-hand skeletons and visual indicators on HUD canvas.
   */
  private drawDualHUD(left: SingleHandState, right: SingleHandState): void {
    if (!this.canvasElement) return;
    const ctx = this.canvasElement.getContext('2d');
    if (!ctx) return;

    const width = this.canvasElement.width;
    const height = this.canvasElement.height;

    ctx.clearRect(0, 0, width, height);

    // If skeleton-only mode, draw clean dark background
    if (this.isSkeletonOnly) {
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(0, 0, width, height);
    }

    // Hand bone connections (21 joints)
    const connections = [
      [0, 1], [1, 2], [2, 3], [3, 4],       // Thumb
      [0, 5], [5, 6], [6, 7], [7, 8],       // Index
      [5, 9], [9, 10], [10, 11], [11, 12],  // Middle
      [9, 13], [13, 14], [14, 15], [15, 16],// Ring
      [13, 17], [17, 18], [18, 19], [19, 20],// Pinky
      [0, 17]                               // Palm base
    ];

    const drawHand = (hand: SingleHandState, isLeft: boolean) => {
      if (!hand.detected || hand.landmarks.length < 21) return;

      const strokeColor = isLeft ? '#7771E8' : '#279B75'; // Lavender for Left, Mint for Right
      const jointColor = isLeft ? '#EEEAFE' : '#DDF5E8';
      const accentColor = isLeft ? '#A594F9' : '#31C48D';

      // Draw bones
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 2.5;
      for (const [s, e] of connections) {
        const p1 = hand.landmarks[s];
        const p2 = hand.landmarks[e];
        if (p1 && p2) {
          ctx.beginPath();
          ctx.moveTo(p1.x * width, p1.y * height);
          ctx.lineTo(p2.x * width, p2.y * height);
          ctx.stroke();
        }
      }

      // Draw joints
      hand.landmarks.forEach((lm, index) => {
        ctx.beginPath();
        const r = index === 8 || index === 4 ? 5.5 : 3;
        ctx.arc(lm.x * width, lm.y * height, r, 0, 2 * Math.PI);
        ctx.fillStyle = index === 8 ? accentColor : index === 4 ? '#E4A34B' : jointColor;
        ctx.fill();
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      // Label at wrist
      const wrist = hand.landmarks[0];
      if (wrist) {
        const label = `${isLeft ? 'L' : 'R'}: ${hand.gesture.replace('_', ' ').toUpperCase()}`;
        ctx.font = 'bold 10px Inter, system-ui, sans-serif';
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.fillRect(wrist.x * width - 4, wrist.y * height - 16, ctx.measureText(label).width + 8, 14);
        ctx.fillStyle = isLeft ? '#A594F9' : '#31C48D';
        ctx.fillText(label, wrist.x * width, wrist.y * height - 5);
      }
    };

    drawHand(left, true);
    drawHand(right, false);

    // Draw connecting guide line between wrists if both hands detected
    if (left.detected && right.detected && left.landmarks[0] && right.landmarks[0]) {
      const pL = left.landmarks[0];
      const pR = right.landmarks[0];
      ctx.beginPath();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(119, 113, 232, 0.4)';
      ctx.lineWidth = 1.5;
      ctx.moveTo(pL.x * width, pL.y * height);
      ctx.lineTo(pR.x * width, pR.y * height);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  /**
   * Test harness helper: inject synthetic landmarks for testing dual-hand commands without webcam.
   */
  public setDualTestGesture(scenario: TwoHandCommandId | 'clear') {
    if (scenario === 'clear') {
      this.simulatedLeft = null;
      this.simulatedRight = null;
      return;
    }

    const createHand = (centerX: number, centerY: number, gesture: string): HandLandmark[] => {
      const base: HandLandmark[] = Array.from({ length: 21 }, (_, i) => ({
        x: centerX + (i % 5 - 2) * 0.03,
        y: centerY + Math.floor(i / 5) * 0.06,
        z: 0
      }));
      base[0] = { x: centerX, y: centerY + 0.25, z: 0 }; // Wrist

      if (gesture === 'open_palm') {
        base[4] = { x: centerX - 0.08, y: centerY + 0.05, z: 0 };
        base[8] = { x: centerX - 0.04, y: centerY - 0.12, z: 0 };
        base[12] = { x: centerX, y: centerY - 0.14, z: 0 };
        base[16] = { x: centerX + 0.04, y: centerY - 0.10, z: 0 };
        base[20] = { x: centerX + 0.08, y: centerY - 0.05, z: 0 };
      } else if (gesture === 'closed_fist') {
        base[4] = { x: centerX - 0.02, y: centerY + 0.12, z: 0 };
        base[8] = { x: centerX - 0.03, y: centerY + 0.12, z: 0 };
        base[12] = { x: centerX, y: centerY + 0.12, z: 0 };
        base[16] = { x: centerX + 0.03, y: centerY + 0.12, z: 0 };
        base[20] = { x: centerX + 0.05, y: centerY + 0.13, z: 0 };
      } else if (gesture === 'pinch') {
        base[4] = { x: centerX - 0.01, y: centerY - 0.02, z: 0 };
        base[8] = { x: centerX + 0.01, y: centerY - 0.02, z: 0 };
        base[12] = { x: centerX, y: centerY + 0.12, z: 0 };
        base[16] = { x: centerX + 0.03, y: centerY + 0.12, z: 0 };
        base[20] = { x: centerX + 0.05, y: centerY + 0.13, z: 0 };
      } else if (gesture === 'index_point') {
        base[4] = { x: centerX - 0.02, y: centerY + 0.12, z: 0 };
        base[8] = { x: centerX, y: centerY - 0.14, z: 0 };
        base[12] = { x: centerX, y: centerY + 0.12, z: 0 };
        base[16] = { x: centerX + 0.03, y: centerY + 0.12, z: 0 };
        base[20] = { x: centerX + 0.05, y: centerY + 0.13, z: 0 };
      } else if (gesture === 'thumbs_up') {
        base[4] = { x: centerX - 0.03, y: centerY - 0.14, z: 0 };
        base[8] = { x: centerX - 0.02, y: centerY + 0.12, z: 0 };
        base[12] = { x: centerX, y: centerY + 0.12, z: 0 };
        base[16] = { x: centerX + 0.03, y: centerY + 0.12, z: 0 };
        base[20] = { x: centerX + 0.05, y: centerY + 0.13, z: 0 };
      }

      return base;
    };

    if (scenario === 'both_palms_open') {
      this.simulatedLeft = createHand(0.3, 0.45, 'open_palm');
      this.simulatedRight = createHand(0.7, 0.45, 'open_palm');
    } else if (scenario === 'both_fists_closed') {
      this.simulatedLeft = createHand(0.3, 0.45, 'closed_fist');
      this.simulatedRight = createHand(0.7, 0.45, 'closed_fist');
    } else if (scenario === 'left_pinch') {
      this.simulatedLeft = createHand(0.3, 0.45, 'pinch');
      this.simulatedRight = createHand(0.7, 0.45, 'open_palm');
    } else if (scenario === 'right_pinch') {
      this.simulatedLeft = createHand(0.3, 0.45, 'open_palm');
      this.simulatedRight = createHand(0.7, 0.45, 'pinch');
    } else if (scenario === 'left_point') {
      this.simulatedLeft = createHand(0.3, 0.45, 'index_point');
      this.simulatedRight = createHand(0.7, 0.45, 'closed_fist');
    } else if (scenario === 'right_point') {
      this.simulatedLeft = createHand(0.3, 0.45, 'closed_fist');
      this.simulatedRight = createHand(0.7, 0.45, 'index_point');
    } else if (scenario === 'left_thumbs_up') {
      this.simulatedLeft = createHand(0.3, 0.45, 'thumbs_up');
      this.simulatedRight = createHand(0.7, 0.45, 'closed_fist');
    } else if (scenario === 'right_thumbs_up') {
      this.simulatedLeft = createHand(0.3, 0.45, 'closed_fist');
      this.simulatedRight = createHand(0.7, 0.45, 'thumbs_up');
    } else if (scenario === 'hands_moving_apart') {
      this.simulatedLeft = createHand(0.2, 0.45, 'open_palm');
      this.simulatedRight = createHand(0.8, 0.45, 'open_palm');
    } else if (scenario === 'hands_moving_together') {
      this.simulatedLeft = createHand(0.42, 0.45, 'open_palm');
      this.simulatedRight = createHand(0.58, 0.45, 'open_palm');
    }
  }

  public getIsRunning(): boolean {
    return this.isRunning;
  }
}

export const handTracker = new HandTrackerService();

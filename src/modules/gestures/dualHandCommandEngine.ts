import {
  DualHandDetectionResult,
  SingleHandState,
  TwoHandCommandId,
  GestureCommandConfig,
  CommandEventLog,
  HandLandmark
} from '../../types';
import { gestureClassifier } from './gestureClassifier';

export const DEFAULT_COMMAND_CONFIGS: GestureCommandConfig[] = [
  {
    id: 'both_palms_open',
    name: 'Both Palms Open',
    description: 'Activate or pause gesture-control mode safely.',
    enabled: true,
    category: 'two_hand',
    cooldownMs: 1200
  },
  {
    id: 'both_fists_closed',
    name: 'Both Fists Closed',
    description: 'Pause active gesture-controlled interaction.',
    enabled: true,
    category: 'two_hand',
    cooldownMs: 1000
  },
  {
    id: 'left_pinch',
    name: 'Left Hand Pinch',
    description: 'Select or confirm the currently focused interface control.',
    enabled: true,
    category: 'left_hand',
    cooldownMs: 900
  },
  {
    id: 'right_pinch',
    name: 'Right Hand Pinch',
    description: 'Trigger secondary action or open the selected panel.',
    enabled: true,
    category: 'right_hand',
    cooldownMs: 900
  },
  {
    id: 'hands_moving_apart',
    name: 'Both Hands Moving Apart',
    description: 'Zoom in or enlarge the current supported camera/workspace preview.',
    enabled: true,
    category: 'two_hand',
    cooldownMs: 400
  },
  {
    id: 'hands_moving_together',
    name: 'Both Hands Moving Together',
    description: 'Zoom out or restore the current preview.',
    enabled: true,
    category: 'two_hand',
    cooldownMs: 400
  },
  {
    id: 'left_point',
    name: 'Left-Hand Pointing',
    description: 'Use the left index finger to control a virtual pointer.',
    enabled: true,
    category: 'left_hand',
    cooldownMs: 300
  },
  {
    id: 'right_point',
    name: 'Right-Hand Pointing',
    description: 'Use the right index finger for primary cursor or selection mode.',
    enabled: true,
    category: 'right_hand',
    cooldownMs: 300
  },
  {
    id: 'left_thumbs_up',
    name: 'Left-Hand Thumbs Up',
    description: 'Confirm a reversible, non-sensitive action.',
    enabled: true,
    category: 'left_hand',
    cooldownMs: 1100
  },
  {
    id: 'right_thumbs_up',
    name: 'Right-Hand Thumbs Up',
    description: 'Activate a secondary shortcut or quick guidance.',
    enabled: true,
    category: 'right_hand',
    cooldownMs: 1100
  }
];

export type CommandListener = (result: DualHandDetectionResult) => void;
export type EventLogListener = (logs: CommandEventLog[]) => void;

export class DualHandCommandEngine {
  private configs: Map<TwoHandCommandId, GestureCommandConfig> = new Map();
  private commandCooldowns: Map<TwoHandCommandId, number> = new Map();
  private recentDistanceHistory: number[] = [];
  private candidateHistory: TwoHandCommandId[] = [];
  private readonly STABILITY_THRESHOLD = 3; // Consecutive frames for hysteresis
  private eventLogs: CommandEventLog[] = [];
  private commandListeners: CommandListener[] = [];
  private logListeners: EventLogListener[] = [];
  private isPracticeMode: boolean = false;
  private zoomLevel: number = 1.0;

  constructor() {
    DEFAULT_COMMAND_CONFIGS.forEach(cfg => {
      this.configs.set(cfg.id, { ...cfg });
    });
  }

  public subscribe(listener: CommandListener): () => void {
    this.commandListeners.push(listener);
    return () => {
      this.commandListeners = this.commandListeners.filter(l => l !== listener);
    };
  }

  public subscribeLogs(listener: EventLogListener): () => void {
    this.logListeners.push(listener);
    listener([...this.eventLogs]);
    return () => {
      this.logListeners = this.logListeners.filter(l => l !== listener);
    };
  }

  public setPracticeMode(enabled: boolean) {
    this.isPracticeMode = enabled;
  }

  public getPracticeMode(): boolean {
    return this.isPracticeMode;
  }

  public getZoomLevel(): number {
    return this.zoomLevel;
  }

  public setZoomLevel(zoom: number) {
    this.zoomLevel = Math.max(0.7, Math.min(2.0, zoom));
  }

  public updateConfig(id: TwoHandCommandId, partial: Partial<GestureCommandConfig>) {
    const existing = this.configs.get(id);
    if (existing) {
      this.configs.set(id, { ...existing, ...partial });
    }
  }

  public getConfigs(): GestureCommandConfig[] {
    return Array.from(this.configs.values());
  }

  public resetConfigs() {
    this.configs.clear();
    DEFAULT_COMMAND_CONFIGS.forEach(cfg => {
      this.configs.set(cfg.id, { ...cfg });
    });
  }

  /**
   * Evaluates raw hand states and coordinates dual-hand recognition.
   */
  public evaluate(
    leftHand: SingleHandState,
    rightHand: SingleHandState,
    fps: number = 30
  ): DualHandDetectionResult {
    const now = Date.now();
    let handDistance: number | undefined;
    let handDistanceDelta: number | undefined;

    // 1. Calculate distance between hands if both are detected
    if (leftHand.detected && rightHand.detected && leftHand.landmarks[0] && rightHand.landmarks[0]) {
      const pL = leftHand.landmarks[0]; // Left wrist
      const pR = rightHand.landmarks[0]; // Right wrist
      handDistance = Math.hypot(pL.x - pR.x, pL.y - pR.y);

      this.recentDistanceHistory.push(handDistance);
      if (this.recentDistanceHistory.length > 6) {
        this.recentDistanceHistory.shift();
      }

      if (this.recentDistanceHistory.length >= 2) {
        const oldest = this.recentDistanceHistory[0];
        const latest = this.recentDistanceHistory[this.recentDistanceHistory.length - 1];
        handDistanceDelta = latest - oldest;
      }
    } else {
      this.recentDistanceHistory = [];
    }

    // 2. Determine raw candidate command based on two-hand combination rules
    let candidate: TwoHandCommandId = 'none';
    let candidateConfidence = 0.85;

    const bothDetected = leftHand.detected && rightHand.detected;
    const lGesture = leftHand.gesture;
    const rGesture = rightHand.gesture;

    // 1. Dynamic Hand Distance Gestures (Zoom In / Zoom Out)
    if (bothDetected && handDistanceDelta !== undefined && handDistanceDelta > 0.042) {
      candidate = 'hands_moving_apart';
      candidateConfidence = 0.90;
    }
    else if (bothDetected && handDistanceDelta !== undefined && handDistanceDelta < -0.042) {
      candidate = 'hands_moving_together';
      candidateConfidence = 0.90;
    }
    // 2. Static Dual-Hand Poses
    else if (bothDetected && lGesture === 'open_palm' && rGesture === 'open_palm') {
      candidate = 'both_palms_open';
      candidateConfidence = Math.min(leftHand.confidence, rightHand.confidence);
    }
    else if (bothDetected && lGesture === 'closed_fist' && rGesture === 'closed_fist') {
      candidate = 'both_fists_closed';
      candidateConfidence = Math.min(leftHand.confidence, rightHand.confidence);
    }
    // Command 3: Left Hand Pinch
    else if (leftHand.detected && leftHand.isPinching && !rightHand.isPinching) {
      candidate = 'left_pinch';
      candidateConfidence = leftHand.confidence;
    }
    // Command 4: Right Hand Pinch
    else if (rightHand.detected && rightHand.isPinching && !leftHand.isPinching) {
      candidate = 'right_pinch';
      candidateConfidence = rightHand.confidence;
    }
    // Command 7: Left Hand Point
    else if (leftHand.detected && lGesture === 'index_point' && rGesture !== 'index_point') {
      candidate = 'left_point';
      candidateConfidence = leftHand.confidence;
    }
    // Command 8: Right Hand Point
    else if (rightHand.detected && rGesture === 'index_point' && lGesture !== 'index_point') {
      candidate = 'right_point';
      candidateConfidence = rightHand.confidence;
    }
    // Command 9: Left Hand Thumbs Up
    else if (leftHand.detected && lGesture === 'thumbs_up') {
      candidate = 'left_thumbs_up';
      candidateConfidence = leftHand.confidence;
    }
    // Command 10: Right Hand Thumbs Up
    else if (rightHand.detected && rGesture === 'thumbs_up') {
      candidate = 'right_thumbs_up';
      candidateConfidence = rightHand.confidence;
    }

    // 3. Temporal smoothing & Hysteresis
    this.candidateHistory.push(candidate);
    if (this.candidateHistory.length > this.STABILITY_THRESHOLD) {
      this.candidateHistory.shift();
    }

    const stableCommand = this.getStableCandidate();
    const config = this.configs.get(stableCommand);

    let activeCommand: TwoHandCommandId = 'none';
    let commandName = 'Idle / Observing Hand Motion';
    let commandDescription = 'Perform single or dual-hand gestures to trigger actions.';

    if (config && config.enabled && stableCommand !== 'none') {
      activeCommand = stableCommand;
      commandName = config.name;
      commandDescription = config.description;

      // 4. Check Cooldown
      const lastTriggered = this.commandCooldowns.get(activeCommand) || 0;
      if (now - lastTriggered >= config.cooldownMs) {
        this.commandCooldowns.set(activeCommand, now);
        this.executeCommand(activeCommand, config.name, candidateConfidence);
      }
    }

    const handsCount = (leftHand.detected ? 1 : 0) + (rightHand.detected ? 1 : 0);

    const result: DualHandDetectionResult = {
      leftHand,
      rightHand,
      handsCount,
      activeCommand,
      commandName,
      commandDescription,
      commandConfidence: candidateConfidence,
      handDistance,
      handDistanceDelta,
      fps,
      timestamp: now
    };

    this.commandListeners.forEach(fn => fn(result));
    return result;
  }

  private getStableCandidate(): TwoHandCommandId {
    if (this.candidateHistory.length === 0) return 'none';
    const last = this.candidateHistory[this.candidateHistory.length - 1];
    const matchCount = this.candidateHistory.filter(c => c === last).length;
    return matchCount >= 2 ? last : 'none';
  }

  /**
   * Dispatches command action safely.
   */
  private executeCommand(commandId: TwoHandCommandId, name: string, confidence: number) {
    let actionTriggered = '';
    const accepted = !this.isPracticeMode;

    if (commandId === 'hands_moving_apart') {
      this.zoomLevel = Math.min(2.0, this.zoomLevel + 0.15);
      actionTriggered = `Zoom level increased to ${Math.round(this.zoomLevel * 100)}%`;
    } else if (commandId === 'hands_moving_together') {
      this.zoomLevel = Math.max(0.7, this.zoomLevel - 0.15);
      actionTriggered = `Zoom level decreased to ${Math.round(this.zoomLevel * 100)}%`;
    } else if (commandId === 'both_palms_open') {
      actionTriggered = 'Toggle Gesture Control active mode';
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('varanasi-toggle-gesture-mode'));
      }
    } else if (commandId === 'both_fists_closed') {
      actionTriggered = 'Gesture interaction paused';
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('varanasi-pause-gesture-mode'));
      }
    } else if (commandId === 'left_pinch') {
      actionTriggered = 'Primary interface control selected';
    } else if (commandId === 'right_pinch') {
      actionTriggered = 'Secondary control / panel toggled';
    } else if (commandId === 'left_thumbs_up' || commandId === 'right_thumbs_up') {
      actionTriggered = 'Affirmative confirmation prompt accepted';
    } else {
      actionTriggered = `Recognized gesture command: ${name}`;
    }

    if (this.isPracticeMode) {
      actionTriggered = `[Practice Mode] Previewed without execution: ${name}`;
    }

    const log: CommandEventLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      timestamp: Date.now(),
      commandId,
      commandName: name,
      actionTriggered,
      accepted,
      confidence
    };

    this.eventLogs.unshift(log);
    if (this.eventLogs.length > 30) {
      this.eventLogs.pop();
    }

    this.logListeners.forEach(fn => fn([...this.eventLogs]));
  }

  public getEventLogs(): CommandEventLog[] {
    return [...this.eventLogs];
  }

  public clearEventLogs() {
    this.eventLogs = [];
    this.logListeners.forEach(fn => fn([]));
  }
}

export const dualHandCommandEngine = new DualHandCommandEngine();

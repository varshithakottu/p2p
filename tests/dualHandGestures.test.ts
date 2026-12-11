import { describe, it, expect, beforeEach } from 'vitest';
import { DualHandCommandEngine } from '../src/modules/gestures/dualHandCommandEngine';
import { SingleHandState, HandLandmark } from '../src/types';

describe('Dual-Hand Command Engine & Combination Rules', () => {
  let engine: DualHandCommandEngine;

  const createDummyLandmarks = (centerX: number, centerY: number): HandLandmark[] => {
    const list: HandLandmark[] = Array.from({ length: 21 }, (_, i) => ({
      x: centerX + (i % 5 - 2) * 0.02,
      y: centerY + Math.floor(i / 5) * 0.04,
      z: 0
    }));
    list[0] = { x: centerX, y: centerY + 0.2, z: 0 }; // Wrist
    return list;
  };

  beforeEach(() => {
    engine = new DualHandCommandEngine();
    engine.resetConfigs();
    engine.setPracticeMode(false);
  });

  it('correctly handles one hand detected (left only)', () => {
    const leftHand: SingleHandState = {
      detected: true,
      handedness: 'Left',
      landmarks: createDummyLandmarks(0.3, 0.4),
      gesture: 'index_point',
      confidence: 0.92,
      isPinching: false,
      pinchDistance: 0.2
    };

    const rightHand: SingleHandState = {
      detected: false,
      handedness: 'Right',
      landmarks: [],
      gesture: 'none',
      confidence: 0,
      isPinching: false,
      pinchDistance: 1.0
    };

    // Feed 3 frames to satisfy debounce
    engine.evaluate(leftHand, rightHand);
    engine.evaluate(leftHand, rightHand);
    const res = engine.evaluate(leftHand, rightHand);

    expect(res.handsCount).toBe(1);
    expect(res.leftHand.detected).toBe(true);
    expect(res.rightHand.detected).toBe(false);
    expect(res.activeCommand).toBe('left_point');
  });

  it('detects two hands with open palms and triggers both_palms_open', () => {
    const leftHand: SingleHandState = {
      detected: true,
      handedness: 'Left',
      landmarks: createDummyLandmarks(0.3, 0.4),
      gesture: 'open_palm',
      confidence: 0.95,
      isPinching: false,
      pinchDistance: 0.25
    };

    const rightHand: SingleHandState = {
      detected: true,
      handedness: 'Right',
      landmarks: createDummyLandmarks(0.7, 0.4),
      gesture: 'open_palm',
      confidence: 0.95,
      isPinching: false,
      pinchDistance: 0.25
    };

    engine.evaluate(leftHand, rightHand);
    engine.evaluate(leftHand, rightHand);
    const res = engine.evaluate(leftHand, rightHand);

    expect(res.handsCount).toBe(2);
    expect(res.activeCommand).toBe('both_palms_open');
    expect(res.commandName).toBe('Both Palms Open');
  });

  it('detects both fists closed and triggers both_fists_closed', () => {
    const leftHand: SingleHandState = {
      detected: true,
      handedness: 'Left',
      landmarks: createDummyLandmarks(0.3, 0.4),
      gesture: 'closed_fist',
      confidence: 0.90,
      isPinching: false,
      pinchDistance: 0.3
    };

    const rightHand: SingleHandState = {
      detected: true,
      handedness: 'Right',
      landmarks: createDummyLandmarks(0.7, 0.4),
      gesture: 'closed_fist',
      confidence: 0.90,
      isPinching: false,
      pinchDistance: 0.3
    };

    engine.evaluate(leftHand, rightHand);
    engine.evaluate(leftHand, rightHand);
    const res = engine.evaluate(leftHand, rightHand);

    expect(res.activeCommand).toBe('both_fists_closed');
  });

  it('detects hands moving apart and changes zoom level', () => {
    const initialZoom = engine.getZoomLevel();

    // Frame 1: hands closer (distance 0.3)
    const l1: SingleHandState = {
      detected: true,
      handedness: 'Left',
      landmarks: createDummyLandmarks(0.35, 0.4),
      gesture: 'open_palm',
      confidence: 0.9,
      isPinching: false,
      pinchDistance: 0.2
    };
    const r1: SingleHandState = {
      detected: true,
      handedness: 'Right',
      landmarks: createDummyLandmarks(0.65, 0.4),
      gesture: 'open_palm',
      confidence: 0.9,
      isPinching: false,
      pinchDistance: 0.2
    };
    engine.evaluate(l1, r1);

    // Frame 2, 3, 4: hands expanding outward (distance 0.6)
    const l2: SingleHandState = { ...l1, landmarks: createDummyLandmarks(0.2, 0.4) };
    const r2: SingleHandState = { ...r1, landmarks: createDummyLandmarks(0.8, 0.4) };

    engine.evaluate(l2, r2);
    engine.evaluate(l2, r2);
    const res = engine.evaluate(l2, r2);

    expect(res.handDistanceDelta).toBeGreaterThan(0.04);
    expect(res.activeCommand).toBe('hands_moving_apart');
    expect(engine.getZoomLevel()).toBeGreaterThan(initialZoom);
  });

  it('respects cooldown intervals to prevent rapid command re-triggering', () => {
    const leftHand: SingleHandState = {
      detected: true,
      handedness: 'Left',
      landmarks: createDummyLandmarks(0.3, 0.4),
      gesture: 'thumbs_up',
      confidence: 0.95,
      isPinching: false,
      pinchDistance: 0.2
    };
    const rightHand: SingleHandState = {
      detected: false,
      handedness: 'Right',
      landmarks: [],
      gesture: 'none',
      confidence: 0,
      isPinching: false,
      pinchDistance: 1.0
    };

    // First trigger
    engine.evaluate(leftHand, rightHand);
    engine.evaluate(leftHand, rightHand);
    engine.evaluate(leftHand, rightHand);

    const logsAfterFirst = engine.getEventLogs().length;

    // Immediately evaluate again within cooldown window
    engine.evaluate(leftHand, rightHand);
    engine.evaluate(leftHand, rightHand);

    const logsAfterImmediate = engine.getEventLogs().length;
    // Should NOT have created additional event log because cooldown was active!
    expect(logsAfterImmediate).toBe(logsAfterFirst);
  });

  it('handles practice mode by logging preview without live action dispatch', () => {
    engine.setPracticeMode(true);

    const leftHand: SingleHandState = {
      detected: true,
      handedness: 'Left',
      landmarks: createDummyLandmarks(0.3, 0.4),
      gesture: 'pinch',
      confidence: 0.92,
      isPinching: true,
      pinchDistance: 0.03
    };
    const rightHand: SingleHandState = {
      detected: false,
      handedness: 'Right',
      landmarks: [],
      gesture: 'none',
      confidence: 0,
      isPinching: false,
      pinchDistance: 1.0
    };

    engine.evaluate(leftHand, rightHand);
    engine.evaluate(leftHand, rightHand);
    const res = engine.evaluate(leftHand, rightHand);

    expect(res.activeCommand).toBe('left_pinch');
    const logs = engine.getEventLogs();
    expect(logs[0].accepted).toBe(false); // Practice mode preview
    expect(logs[0].actionTriggered).toContain('[Practice Mode]');
  });
});

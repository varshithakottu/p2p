import { describe, it, expect } from 'vitest';
import { gestureClassifier } from '../src/modules/gestures/gestureClassifier';
import { HandLandmark } from '../src/types';

describe('Gesture Classifier & Safety State Machine', () => {
  it('returns none when landmarks array is empty or insufficient', () => {
    const res = gestureClassifier.classify([]);
    expect(res.gesture).toBe('none');
    expect(res.confidence).toBe(0);
  });

  it('correctly classifies an open palm gesture', () => {
    // Generate open palm landmarks where all 5 fingertips are far from wrist
    const landmarks: HandLandmark[] = Array.from({ length: 21 }, () => ({ x: 0.5, y: 0.5, z: 0 }));
    landmarks[0] = { x: 0.5, y: 0.85, z: 0 }; // Wrist at bottom
    // Fingertips extended far
    landmarks[4] = { x: 0.25, y: 0.55, z: 0 };
    landmarks[8] = { x: 0.38, y: 0.30, z: 0 };
    landmarks[12] = { x: 0.50, y: 0.26, z: 0 };
    landmarks[16] = { x: 0.62, y: 0.32, z: 0 };
    landmarks[20] = { x: 0.74, y: 0.40, z: 0 };

    // PIPs closer to wrist
    landmarks[6] = { x: 0.40, y: 0.60, z: 0 };
    landmarks[10] = { x: 0.50, y: 0.55, z: 0 };
    landmarks[14] = { x: 0.60, y: 0.60, z: 0 };
    landmarks[18] = { x: 0.70, y: 0.65, z: 0 };

    // Feed multiple frames to satisfy debounce history
    let res = gestureClassifier.classify(landmarks);
    res = gestureClassifier.classify(landmarks);
    res = gestureClassifier.classify(landmarks);

    expect(res.gesture).toBe('open_palm');
  });

  it('detects a pinch gesture when thumb tip and index tip are close', () => {
    const landmarks: HandLandmark[] = Array.from({ length: 21 }, () => ({ x: 0.5, y: 0.5, z: 0 }));
    landmarks[0] = { x: 0.5, y: 0.85, z: 0 };
    // Thumb tip and index tip distance < 0.05
    landmarks[4] = { x: 0.45, y: 0.45, z: 0 };
    landmarks[8] = { x: 0.46, y: 0.46, z: 0 };

    let res = gestureClassifier.classify(landmarks);
    res = gestureClassifier.classify(landmarks);
    res = gestureClassifier.classify(landmarks);

    expect(res.gesture).toBe('pinch');
    expect(res.isPinching).toBe(true);
  });
});

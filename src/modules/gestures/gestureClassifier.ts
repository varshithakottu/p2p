import { HandLandmark, GestureType, GestureDetectionResult } from '../../types';

export class GestureClassifier {
  private lastGesture: GestureType = 'none';
  private gestureHistory: GestureType[] = [];
  private readonly HISTORY_SIZE = 4;
  private readonly PINCH_THRESHOLD = 0.075; // Normalized Euclidean distance

  /**
   * Classify 21 hand landmarks into a semantic gesture.
   */
  classify(landmarks: HandLandmark[], handedness: 'Left' | 'Right' = 'Right'): GestureDetectionResult {
    if (!landmarks || landmarks.length < 21) {
      return {
        gesture: 'none',
        confidence: 0,
        landmarks: [],
        handedness
      };
    }

    const wrist = landmarks[0];
    const thumbTip = landmarks[4];
    const thumbIp = landmarks[3];
    const thumbMcp = landmarks[2];

    const indexTip = landmarks[8];
    const indexPip = landmarks[6];
    const indexMcp = landmarks[5];

    const middleTip = landmarks[12];
    const middlePip = landmarks[10];
    const middleMcp = landmarks[9];

    const ringTip = landmarks[16];
    const ringPip = landmarks[14];
    const ringMcp = landmarks[13];

    const pinkyTip = landmarks[20];
    const pinkyPip = landmarks[18];
    const pinkyMcp = landmarks[17];

    // Determine which fingers are extended (tip further from wrist than PIP/MCP)
    const isIndexExtended = this.distance(indexTip, wrist) > this.distance(indexPip, wrist) * 1.15;
    const isMiddleExtended = this.distance(middleTip, wrist) > this.distance(middlePip, wrist) * 1.15;
    const isRingExtended = this.distance(ringTip, wrist) > this.distance(ringPip, wrist) * 1.15;
    const isPinkyExtended = this.distance(pinkyTip, wrist) > this.distance(pinkyPip, wrist) * 1.15;

    // Thumb extension: tip further from pinky MCP than thumb MCP
    const isThumbExtended = this.distance(thumbTip, pinkyMcp) > this.distance(thumbMcp, pinkyMcp) * 1.1;

    // Pinch calculation (Euclidean distance between thumb tip and index tip)
    const pinchDist = this.distance(thumbTip, indexTip);
    const isPinching = pinchDist < this.PINCH_THRESHOLD;

    let detectedGesture: GestureType = 'none';
    let confidence = 0.85;

    // 1. Pinch Detection (Thumb tip meets Index tip)
    if (isPinching) {
      detectedGesture = 'pinch';
      confidence = Math.max(0.7, 1 - (pinchDist / this.PINCH_THRESHOLD));
    }
    // 2. Open Palm (All fingers extended)
    else if (isThumbExtended && isIndexExtended && isMiddleExtended && isRingExtended && isPinkyExtended) {
      detectedGesture = 'open_palm';
      confidence = 0.95;
    }
    // 3. Closed Fist (All 4 fingers curled)
    else if (!isIndexExtended && !isMiddleExtended && !isRingExtended && !isPinkyExtended && !isThumbExtended) {
      detectedGesture = 'closed_fist';
      confidence = 0.92;
    }
    // 4. Thumbs Up (Thumb extended vertically, others curled)
    else if (
      isThumbExtended &&
      thumbTip.y < thumbMcp.y && // thumb pointing up
      !isIndexExtended &&
      !isMiddleExtended &&
      !isRingExtended &&
      !isPinkyExtended
    ) {
      detectedGesture = 'thumbs_up';
      confidence = 0.90;
    }
    // 5. Two-Finger / Peace (Index and Middle extended, Ring and Pinky curled)
    else if (isIndexExtended && isMiddleExtended && !isRingExtended && !isPinkyExtended) {
      detectedGesture = 'two_finger';
      confidence = 0.88;
    }
    // 6. Index Pointing (Index extended, Middle/Ring/Pinky curled)
    else if (isIndexExtended && !isMiddleExtended && !isRingExtended && !isPinkyExtended) {
      detectedGesture = 'index_point';
      confidence = 0.92;
    }

    // Debounce state machine: require stability over HISTORY_SIZE frames
    this.gestureHistory.push(detectedGesture);
    if (this.gestureHistory.length > this.HISTORY_SIZE) {
      this.gestureHistory.shift();
    }

    const stableGesture = this.getMostFrequentGesture();
    this.lastGesture = stableGesture;

    // Cursor position calculation (from index finger tip)
    const cursorX = 1.0 - indexTip.x; // mirror for intuitive interaction
    const cursorY = indexTip.y;

    return {
      gesture: stableGesture,
      confidence,
      landmarks,
      handedness,
      cursorX,
      cursorY,
      isPinching,
      pinchDistance: pinchDist
    };
  }

  private getMostFrequentGesture(): GestureType {
    if (this.gestureHistory.length === 0) return 'none';
    const counts: Record<string, number> = {};
    for (const g of this.gestureHistory) {
      counts[g] = (counts[g] || 0) + 1;
    }
    let topGesture: GestureType = 'none';
    let maxCount = 0;
    for (const [g, count] of Object.entries(counts)) {
      if (count > maxCount) {
        maxCount = count;
        topGesture = g as GestureType;
      }
    }
    return maxCount >= 2 ? topGesture : this.lastGesture;
  }

  private distance(a: HandLandmark, b: HandLandmark): number {
    return Math.hypot(a.x - b.x, a.y - b.y, (a.z || 0) - (b.z || 0));
  }
}

export const gestureClassifier = new GestureClassifier();

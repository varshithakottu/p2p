export interface CursorPosition {
  x: number; // Viewport pixels
  y: number; // Viewport pixels
  rawX: number; // Normalized 0..1
  rawY: number; // Normalized 0..1
  isPinching: boolean;
  dwellProgress: number; // 0..1
}

export type CursorListener = (pos: CursorPosition) => void;

export class AirTouchCursorManager {
  private smoothedX: number = window.innerWidth / 2;
  private smoothedY: number = window.innerHeight / 2;
  private alpha: number = 0.35; // EMA smoothing factor (0.1 = very smooth/laggy, 0.9 = fast/jittery)
  private isPinching: boolean = false;
  private dwellStartTime: number | null = null;
  private readonly DWELL_DURATION_MS = 850;
  private listeners: CursorListener[] = [];
  private lastClickedElement: HTMLElement | null = null;
  private clickCooldownTime: number = 0;

  public subscribe(listener: CursorListener): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  /**
   * Update cursor state with normalized coordinates from hand tracker (0..1).
   */
  public update(normX: number, normY: number, pinching: boolean = false): void {
    // Clamping to interaction bounding box [0.1, 0.9]
    const clampedX = Math.max(0.08, Math.min(0.92, normX));
    const clampedY = Math.max(0.08, Math.min(0.92, normY));

    // Map to full screen viewport
    const targetX = ((clampedX - 0.08) / 0.84) * window.innerWidth;
    const targetY = ((clampedY - 0.08) / 0.84) * window.innerHeight;

    // Apply Exponential Smoothing Filter
    this.smoothedX = this.alpha * targetX + (1 - this.alpha) * this.smoothedX;
    this.smoothedY = this.alpha * targetY + (1 - this.alpha) * this.smoothedY;

    this.isPinching = pinching;

    // Dwell click calculation
    let dwellProgress = 0;
    const now = Date.now();

    if (pinching) {
      if (!this.dwellStartTime) {
        this.dwellStartTime = now;
      }
      const elapsed = now - this.dwellStartTime;
      dwellProgress = Math.min(1.0, elapsed / this.DWELL_DURATION_MS);

      if (dwellProgress >= 1.0 && now > this.clickCooldownTime) {
        this.triggerClickAt(this.smoothedX, this.smoothedY);
        this.dwellStartTime = null;
        this.clickCooldownTime = now + 1200; // 1.2s cooldown
      }
    } else {
      this.dwellStartTime = null;
      dwellProgress = 0;
    }

    const state: CursorPosition = {
      x: this.smoothedX,
      y: this.smoothedY,
      rawX: normX,
      rawY: normY,
      isPinching: this.isPinching,
      dwellProgress
    };

    this.listeners.forEach(fn => fn(state));
  }

  /**
   * Safely dispatch click to DOM element at cursor coordinates.
   */
  private triggerClickAt(x: number, y: number): void {
    const elem = document.elementFromPoint(x, y) as HTMLElement;
    if (!elem) return;

    // Consequential action check
    const text = (elem.innerText || elem.getAttribute('aria-label') || '').toLowerCase();
    const isConsequential = text.includes('submit') || text.includes('pay') || text.includes('delete');

    if (isConsequential) {
      // Trigger confirmation modal rather than direct uncontrolled submission
      const event = new CustomEvent('signbridge-confirm-consequential', {
        detail: { target: elem, label: text }
      });
      window.dispatchEvent(event);
      return;
    }

    // Interactive element click
    const clickable = elem.closest('button, a, input, select, [role="button"]') as HTMLElement;
    if (clickable) {
      clickable.focus();
      clickable.click();
      this.lastClickedElement = clickable;

      // Visual flash indicator
      clickable.classList.add('ring-4', 'ring-[#4F8CFF]', 'transition-all');
      setTimeout(() => {
        clickable.classList.remove('ring-4', 'ring-[#4F8CFF]');
      }, 400);
    }
  }

  public reset(): void {
    this.dwellStartTime = null;
    this.isPinching = false;
    this.smoothedX = window.innerWidth / 2;
    this.smoothedY = window.innerHeight / 2;
  }
}

export const airTouchCursor = new AirTouchCursorManager();

/**
 * Pointer motion signals for the held caterpillar, sampled once per frame from the latest pointer position (so
 * speed decays to zero when the pointer stops, even though no pointermove fires).
 *
 *   moving  — smoothed speed with hysteresis: on above 60px/s, off after 150ms below 25px/s (no mouth flicker).
 *   shaken  — 3+ fast direction reversals (either axis, peak speed above 900px/s) within 500ms; holds for 700ms.
 */
export const GESTURE = {
  tau: 0.04, // s, velocity smoothing
  moveOn: 60,
  moveOff: 25,
  moveOffHold: 0.15,
  shakeSpeed: 900,
  shakeReversals: 3,
  shakeWindow: 0.5,
  shakeHold: 0.7,
};

type Axis = { sign: number; peak: number };

export class Gestures {
  vx = 0;
  vy = 0;
  moving = false;
  private last: { t: number; x: number; y: number } | null = null;
  private slowSince: number | null = null;
  private axes: [Axis, Axis] = [{ sign: 0, peak: 0 }, { sign: 0, peak: 0 }];
  private reversals: number[] = [];
  private shakenUntil = -Infinity;

  reset() {
    this.vx = this.vy = 0;
    this.moving = false;
    this.last = null;
    this.slowSince = null;
    this.axes = [{ sign: 0, peak: 0 }, { sign: 0, peak: 0 }];
    this.reversals = [];
    this.shakenUntil = -Infinity;
  }

  /** t in seconds, x/y in px. */
  sample(t: number, x: number, y: number) {
    const last = this.last;
    this.last = { t, x, y };
    if (!last) return;
    const dt = t - last.t;
    if (dt <= 0) return;
    const k = 1 - Math.exp(-dt / GESTURE.tau);
    this.vx += ((x - last.x) / dt - this.vx) * k;
    this.vy += ((y - last.y) / dt - this.vy) * k;

    const speed = Math.hypot(this.vx, this.vy);
    if (speed > GESTURE.moveOn) {
      this.moving = true;
      this.slowSince = null;
    } else if (speed < GESTURE.moveOff) {
      this.slowSince ??= t;
      if (t - this.slowSince >= GESTURE.moveOffHold) this.moving = false;
    } else {
      this.slowSince = null;
    }

    let reversed = false;
    [this.vx, this.vy].forEach((v, i) => {
      const a = this.axes[i];
      const sign = Math.abs(v) < 40 ? 0 : Math.sign(v);
      if (sign !== 0 && a.sign !== 0 && sign !== a.sign) {
        if (a.peak >= GESTURE.shakeSpeed) {
          this.reversals.push(t);
          reversed = true;
        }
        a.peak = 0;
      }
      if (sign !== 0) a.sign = sign;
      a.peak = Math.max(a.peak, Math.abs(v));
    });
    this.reversals = this.reversals.filter((r) => t - r <= GESTURE.shakeWindow);
    if (reversed && this.reversals.length >= GESTURE.shakeReversals) this.shakenUntil = t + GESTURE.shakeHold;
  }

  shaken(t: number) {
    return t < this.shakenUntil;
  }
}

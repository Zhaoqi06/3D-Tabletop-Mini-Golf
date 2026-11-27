/**
 * 100% Procedural Web Audio synthesizer for Atelier Nine.
 * Generates tactile wooden putter strikes, beech rail knocks, brass bumper rings,
 * cork sand damping whispers, cup rattle drops, and celebratory chimes.
 */
export class GolfAudioEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private muted = false;
  private lastSandSoundAt = 0;

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
  }

  public unlock(): void {
    if (this.muted) return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.noiseBuffer = this.createNoiseBuffer(this.ctx);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  private getContext(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx) this.unlock();
    if (!this.ctx || this.ctx.state === 'suspended') return null;
    return this.ctx;
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * 0.5);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  /** Warm wood putter strike scaled by putt power (0..1) */
  public playPutt(power: number): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const p = Math.max(0.12, Math.min(1, power));

    // Wooden head click
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(240 + p * 180, now);
    osc.frequency.exponentialRampToValueAtTime(75, now + 0.085);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.24 * p + 0.06, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);

    // Crisp transient pop
    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1100 + p * 900, now);
      filter.Q.value = 2.4;

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.18 * p, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);

      src.connect(filter);
      filter.connect(nGain);
      nGain.connect(ctx.destination);
      src.start(now);
      src.stop(now + 0.035);
    }
  }

  /** Wall or brass bumper bounce */
  public playWallHit(impactSpeed: number, isBrass: boolean): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const intensity = Math.max(0.08, Math.min(1, impactSpeed / 10));

    if (isBrass) {
      // Resonant brushed-brass harmonic ping
      const freqs = [587.33, 880, 1480];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(f + intensity * 35, now);
        const amp = (idx === 0 ? 0.18 : 0.08 / idx) * intensity;
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(amp, now + 0.004);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.24 - idx * 0.05);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.26);
      });
    } else {
      // Crisp beechwood rail knock
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(360 + intensity * 120, now);
      osc.frequency.exponentialRampToValueAtTime(135, now + 0.055);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.22 * intensity, now + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.07);
    }
  }

  /** Soft filtered whisper when rolling in cork sand */
  public playSandWhisper(speed: number): void {
    const ctx = this.getContext();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;
    if (now - this.lastSandSoundAt < 0.12) return;
    this.lastSandSoundAt = now;

    const intensity = Math.min(1, speed / 5);
    if (intensity < 0.08) return;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 650;
    filter.Q.value = 1.2;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.06 * intensity, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.14);
  }

  /** Hollow brass cup drop rattle + celebratory harmonic fanfare */
  public playCupDrop(isHoleInOne: boolean, isUnderPar: boolean): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 1. Hollow cup rattle (two rapid woody-brass taps)
    [0, 0.075].forEach((offset, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(i === 0 ? 480 : 390, now + offset);
      osc.frequency.exponentialRampToValueAtTime(190, now + offset + 0.06);
      gain.gain.setValueAtTime(0.001, now + offset);
      gain.gain.linearRampToValueAtTime(i === 0 ? 0.2 : 0.14, now + offset + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.09);
    });

    // 2. Melodic celebration chord
    const notes = isHoleInOne
      ? [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98] // Radiant C-major 9th brass chime cascade
      : isUnderPar
        ? [523.25, 659.25, 783.99, 1046.5] // Warm Birdie/Eagle arpeggio
        : [440, 554.37, 659.25]; // Clean Par triad

    const spacing = isHoleInOne ? 0.075 : 0.085;
    notes.forEach((freq, idx) => {
      const t = now + 0.14 + idx * spacing;
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 2, t);

      const overtoneGain = ctx.createGain();
      overtoneGain.gain.value = isHoleInOne ? 0.18 : 0.08;

      const peak = isHoleInOne ? 0.14 : 0.11;
      const decay = isHoleInOne ? 0.75 : 0.45;
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(peak, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + decay);

      osc.connect(gain);
      overtone.connect(overtoneGain);
      overtoneGain.connect(gain);
      gain.connect(ctx.destination);

      osc.start(t);
      overtone.start(t);
      osc.stop(t + decay + 0.02);
      overtone.stop(t + decay + 0.02);
    });
  }

  /** Gentle muted downward wood marimba tone for Out of Bounds */
  public playOutOfBounds(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    [330, 247].forEach((freq, i) => {
      const t = now + i * 0.11;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.88, t + 0.14);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.14, t + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.17);
    });
  }

  /** Subtle UI tactile click */
  public playUiClick(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.03);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.035);
  }

  public dispose(): void {
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

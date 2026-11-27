/**
 * Browser-native Web Audio API repeating SOS siren generator.
 * Requires zero external MP3/WAV dependencies and works offline.
 */
class SosAlarmController {
  private audioCtx: AudioContext | null = null;
  private intervalId: number | null = null;
  private isPlaying = false;

  private playSirenPulse() {
    if (!this.audioCtx) return;

    const now = this.audioCtx.currentTime;
    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();

    osc.type = 'sawtooth';
    // Two-tone urgent emergency sweep (880Hz -> 1240Hz -> 880Hz)
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.linearRampToValueAtTime(1240, now + 0.35);
    osc.frequency.linearRampToValueAtTime(880, now + 0.7);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.45, now + 0.05);
    gain.gain.setValueAtTime(0.45, now + 0.65);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.78);

    osc.connect(gain);
    gain.connect(this.audioCtx.destination);

    osc.start(now);
    osc.stop(now + 0.8);
  }

  public start(): boolean {
    if (typeof window === 'undefined') return false;
    if (this.isPlaying) return true;

    try {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;

      if (!AudioContextClass) return false;

      if (!this.audioCtx) {
        this.audioCtx = new AudioContextClass();
      }
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }

      this.isPlaying = true;
      this.playSirenPulse();

      this.intervalId = window.setInterval(() => {
        if (this.isPlaying) {
          this.playSirenPulse();
        }
      }, 900);

      return true;
    } catch {
      this.isPlaying = false;
      return false;
    }
  }

  public stop(): void {
    this.isPlaying = false;
    if (this.intervalId !== null && typeof window !== 'undefined') {
      window.clearInterval(this.intervalId);
      this.intervalId = null;
    }
    if (this.audioCtx) {
      this.audioCtx.close().catch(() => {});
      this.audioCtx = null;
    }
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }
}

export const sosAlarm = new SosAlarmController();

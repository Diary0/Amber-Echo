// Clean, crackle-free procedural Web Audio SFX engine (background music removed).
// Uses short, smooth-enveloped single-shot sound effects through a gentle GainNode.

const SFX_PREF_KEY = 'amber_echo_sfx_muted_v1';

const SFX_MASTER_GAIN = 0.22;

function loadSfxMuted(): boolean {
  try {
    const raw = localStorage.getItem(SFX_PREF_KEY);
    if (raw !== null) {
      return raw === '1';
    }
    const legacy = localStorage.getItem('amber_echo_audio_prefs_v1');
    if (legacy) {
      const parsed = JSON.parse(legacy) as { sfxMuted?: boolean };
      return Boolean(parsed.sfxMuted);
    }
  } catch {
    // Ignore storage issues
  }
  return false;
}

function saveSfxMuted(muted: boolean): void {
  try {
    localStorage.setItem(SFX_PREF_KEY, muted ? '1' : '0');
  } catch {
    // Ignore storage issues
  }
}

class SoundEngine {
  private ctx: AudioContext | null = null;
  private sfxGain: GainNode | null = null;
  private sfxMuted = false;

  constructor() {
    this.sfxMuted = loadSfxMuted();
  }

  public unlock(): void {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      this.ctx = new AudioCtx();
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.setValueAtTime(this.sfxMuted ? 0 : SFX_MASTER_GAIN, this.ctx.currentTime);
      this.sfxGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public isSfxMuted(): boolean {
    return this.sfxMuted;
  }

  public setSfxMuted(mute: boolean): void {
    this.sfxMuted = mute;
    saveSfxMuted(mute);
    if (this.sfxGain && this.ctx) {
      const now = this.ctx.currentTime;
      const param = this.sfxGain.gain;
      param.cancelScheduledValues(now);
      param.setValueAtTime(param.value, now);
      param.linearRampToValueAtTime(mute ? 0 : SFX_MASTER_GAIN, now + 0.04);
    }
  }

  public toggleSfx(): boolean {
    this.unlock();
    this.setSfxMuted(!this.sfxMuted);
    return this.sfxMuted;
  }

  public stopAmberHum(): void {}

  public dispose(): void {}

  public haptic(pattern: number | number[]): void {
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(pattern);
      }
    } catch {
      // Ignore on unsupported browsers
    }
  }

  private playTone(
    type: OscillatorType,
    startFreq: number,
    endFreq: number,
    durationSec: number,
    peakGain: number,
    delaySec = 0
  ): void {
    if (this.sfxMuted) return;
    this.unlock();
    if (!this.ctx || !this.sfxGain) return;

    const start = this.ctx.currentTime + 0.005 + delaySec;
    const dur = Math.max(0.06, durationSec);
    const attack = Math.min(0.015, dur * 0.2);
    const end = start + dur;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, start);
    if (endFreq !== startFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), end);
    }

    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(peakGain, start + attack);
    gain.gain.linearRampToValueAtTime(0, end);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.onended = () => {
      try {
        osc.disconnect();
        gain.disconnect();
      } catch {
        // Ignore
      }
    };

    osc.start(start);
    osc.stop(end + 0.015);
  }

  public playEchoPulse(): void {
    this.haptic(15);
    this.playTone('sine', 440, 293.66, 0.22, 0.9, 0);
    this.playTone('sine', 587.33, 580, 0.2, 0.45, 0.05);
  }

  public playAmberThrow(): void {
    this.playTone('sine', 523.25, 783.99, 0.14, 0.65, 0);
  }

  public playAmberImpact(): void {
    this.haptic(15);
    this.playTone('sine', 880, 440, 0.2, 0.8, 0);
  }

  public playAmberRecall(): void {
    this.playTone('sine', 740, 370, 0.14, 0.65, 0);
  }

  public playJump(): void {
    this.playTone('sine', 230, 480, 0.12, 0.6, 0);
  }

  public playLand(intensity = 0.7): void {
    const vol = Math.min(0.55, 0.25 + intensity * 0.3);
    this.playTone('triangle', 120, 52, 0.075, vol, 0);
  }

  public playDeath(): void {
    this.haptic([20, 30, 25]);
    this.playTone('triangle', 420, 140, 0.2, 0.85, 0);
  }

  public playShard(): void {
    this.haptic(10);
    this.playTone('sine', 587.33, 880, 0.14, 0.65, 0);
    this.playTone('sine', 1174.66, 1479.98, 0.18, 0.55, 0.06);
  }

  public playSwitch(): void {
    this.haptic(15);
    this.playTone('triangle', 220, 440, 0.15, 0.65, 0);
    this.playTone('sine', 659.25, 659.25, 0.18, 0.55, 0.05);
  }

  public playBoulderBreak(): void {
    this.playTone('triangle', 92, 36, 0.16, 0.75, 0);
  }

  public playTurretFire(): void {
    this.playTone('triangle', 520, 190, 0.11, 0.45, 0);
  }

  public playShieldBlock(): void {
    this.playTone('triangle', 310, 120, 0.08, 0.45, 0);
  }

  public playPlateClick(): void {
    this.haptic(10);
    this.playTone('triangle', 180, 280, 0.09, 0.55, 0);
  }

  public playPortal(): void {
    this.haptic([15, 40, 20]);
    this.playTone('triangle', 293.66, 440, 0.18, 0.65, 0);
    this.playTone('sine', 587.33, 739.99, 0.22, 0.6, 0.07);
  }
}

export const soundEngine = new SoundEngine();

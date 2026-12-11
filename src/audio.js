(function () {
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.sfxEnabled = true;
      this.musicEnabled = true;
      this.muted = false;
      this.musicInterval = null;
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    canSfx() {
      return !this.muted && this.sfxEnabled;
    }

    canMusic() {
      return !this.muted && this.musicEnabled;
    }

    playTone(freq, duration, type = 'sine', volume = 0.08, delay = 0) {
      if (!this.canSfx()) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    // Piercing, grating hospital pager / Haikoo alert
    playPager(urgent = false) {
      if (urgent) {
        for (let b = 0; b < 4; b++) {
          const offset = b * 0.14;
          this.playTone(2350, 0.09, 'square', 0.085, offset);
          this.playTone(2960, 0.09, 'sawtooth', 0.055, offset + 0.04);
        }
      } else {
        this.playTone(1860, 0.1, 'square', 0.065, 0);
        this.playTone(1860, 0.1, 'square', 0.065, 0.14);
        this.playTone(2217, 0.14, 'square', 0.075, 0.28);
      }
    }

    // Annoying follow-up re-page chirp
    playNagChirp() {
      this.playTone(2489, 0.07, 'square', 0.06, 0);
      this.playTone(2489, 0.07, 'square', 0.06, 0.11);
    }

    playKnock() {
      if (!this.canSfx()) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      [0, 0.18, 0.36].forEach((offset) => {
        const now = ctx.currentTime + offset;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(115, now);
        osc.frequency.exponentialRampToValueAtTime(48, now + 0.08);
        gain.gain.setValueAtTime(0.19, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.12);
      });
    }

    playCanCrack() {
      // Crisp aluminum tab pop + fizz burst
      this.playTone(980, 0.05, 'triangle', 0.09, 0);
      this.playTone(1580, 0.07, 'sawtooth', 0.04, 0.06);
      this.playTone(620, 0.12, 'sine', 0.06, 0.16);
    }

    playDoorFootsteps() {
      this.playTone(140, 0.07, 'triangle', 0.08, 0);
      this.playTone(120, 0.06, 'triangle', 0.07, 0.18);
      this.playTone(135, 0.06, 'triangle', 0.07, 0.36);
    }

    playClick() {
      this.playTone(540, 0.04, 'sine', 0.04, 0);
    }

    playSignSuccess() {
      this.playTone(523.25, 0.12, 'sine', 0.07, 0);
      this.playTone(659.25, 0.16, 'sine', 0.07, 0.09);
    }

    playWarning() {
      this.playTone(240, 0.16, 'sawtooth', 0.06, 0);
      this.playTone(185, 0.24, 'sawtooth', 0.06, 0.17);
    }

    startAmbientMusic() {
      if (this.musicInterval || !this.canMusic()) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const chords = [
        [220, 261.63, 329.63, 493.88],
        [174.61, 220, 261.63, 329.63],
        [146.83, 220, 261.63, 329.63],
        [164.81, 246.94, 293.66, 392.0]
      ];
      let idx = 0;

      const triggerChord = () => {
        if (!this.canMusic() || !this.ctx) return;
        const notes = chords[idx % chords.length];
        idx += 1;
        notes.forEach((freq) => {
          const now = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now);
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.linearRampToValueAtTime(0.014, now + 1.4);
          gain.gain.linearRampToValueAtTime(0.0001, now + 5.6);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(now);
          osc.stop(now + 5.8);
        });
      };

      triggerChord();
      this.musicInterval = setInterval(triggerChord, 5800);
    }

    stopAmbientMusic() {
      if (this.musicInterval) {
        clearInterval(this.musicInterval);
        this.musicInterval = null;
      }
    }

    refreshMusic() {
      if (this.canMusic()) {
        this.startAmbientMusic();
      } else {
        this.stopAmbientMusic();
      }
    }
  }

  window.NightAudio = new SoundEngine();
})();

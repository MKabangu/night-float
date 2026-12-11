(function () {
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.sfxEnabled = true;
      this.musicEnabled = true;
      this.muted = false;
      this.musicInterval = null;
      this.unlocked = false;

      this.bindMobileUnlock();
    }

    bindMobileUnlock() {
      const unlock = () => {
        try {
          if (navigator.audioSession && navigator.audioSession.type !== 'playback') {
            navigator.audioSession.type = 'playback';
          }
        } catch (_) {}

        const ctx = this.ensureContext();
        if (!ctx) return;

        // Play 1-sample silent buffer synchronously inside gesture to unlock iOS Safari Web Audio
        if (!this.unlocked) {
          try {
            const buf = ctx.createBuffer(1, 1, 22050);
            const src = ctx.createBufferSource();
            src.buffer = buf;
            src.connect(ctx.destination);
            src.start(0);
            this.unlocked = true;
          } catch (_) {}
        }

        if (ctx.state === 'running' && this.canMusic() && !this.musicInterval && window.game && window.game.state === 'playing') {
          this.startAmbientMusic();
        }
      };

      ['touchstart', 'touchend', 'mousedown', 'keydown'].forEach((evt) => {
        window.addEventListener(evt, unlock, { passive: true, capture: true });
      });

      document.addEventListener('visibilitychange', () => {
        if (!document.hidden && this.ctx && this.ctx.state !== 'running') {
          this.ctx.resume().catch(() => {});
        }
      });
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state !== 'running') {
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

      const schedule = () => {
        const isMobile = window.innerWidth <= 768;
        const finalVol = Math.min(0.28, isMobile ? volume * 1.45 : volume);
        const now = ctx.currentTime + delay;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(finalVol, now + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.02);
      };

      if (ctx.state !== 'running') {
        ctx.resume().then(schedule).catch(() => {});
      } else {
        schedule();
      }
    }

    // Piercing, grating hospital pager / Haikoo alert
    playPager(urgent = false) {
      if (urgent) {
        for (let b = 0; b < 4; b++) {
          const offset = b * 0.14;
          this.playTone(2350, 0.09, 'square', 0.09, offset);
          this.playTone(2960, 0.09, 'sawtooth', 0.06, offset + 0.04);
        }
      } else {
        this.playTone(1860, 0.1, 'square', 0.075, 0);
        this.playTone(1860, 0.1, 'square', 0.075, 0.14);
        this.playTone(2217, 0.14, 'square', 0.085, 0.28);
      }
    }

    // Annoying follow-up re-page chirp
    playNagChirp() {
      this.playTone(2489, 0.07, 'square', 0.07, 0);
      this.playTone(2489, 0.07, 'square', 0.07, 0.11);
    }

    playKnock() {
      if (!this.canSfx()) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const run = () => {
        [0, 0.18, 0.36].forEach((offset) => {
          const now = ctx.currentTime + offset;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(115, now);
          osc.frequency.exponentialRampToValueAtTime(48, now + 0.08);
          gain.gain.setValueAtTime(0.22, now);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.12);
        });
      };
      if (ctx.state !== 'running') {
        ctx.resume().then(run).catch(() => {});
      } else {
        run();
      }
    }

    playCanCrack() {
      this.playTone(980, 0.05, 'triangle', 0.1, 0);
      this.playTone(1580, 0.07, 'sawtooth', 0.05, 0.06);
      this.playTone(620, 0.12, 'sine', 0.07, 0.16);
    }

    playDoorFootsteps() {
      this.playTone(140, 0.07, 'triangle', 0.09, 0);
      this.playTone(120, 0.06, 'triangle', 0.08, 0.18);
      this.playTone(135, 0.06, 'triangle', 0.08, 0.36);
    }

    playClick() {
      this.playTone(540, 0.04, 'sine', 0.05, 0);
    }

    playSignSuccess() {
      this.playTone(523.25, 0.12, 'sine', 0.08, 0);
      this.playTone(659.25, 0.16, 'sine', 0.08, 0.09);
    }

    playAhaReveal() {
      this.playTone(587.33, 0.11, 'sine', 0.06, 0);
      this.playTone(880.0, 0.18, 'sine', 0.07, 0.09);
    }

    playWarning() {
      this.playTone(240, 0.16, 'sawtooth', 0.07, 0);
      this.playTone(185, 0.24, 'sawtooth', 0.07, 0.17);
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
        if (!this.canMusic() || !this.ctx || this.ctx.state !== 'running') return;
        const notes = chords[idx % chords.length];
        idx += 1;
        notes.forEach((freq) => {
          const now = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now);
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.linearRampToValueAtTime(0.018, now + 1.4);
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

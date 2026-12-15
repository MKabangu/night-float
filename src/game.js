(function () {
  // Each patient who gets a harmful order or reply lowers the highest
  // Clinical Judgment score the player can reach by this many points.
  const HARM_CAP_POINTS = 15;

  class NightFloatGame {
    constructor() {
      this.room = new window.CallRoom3D();
      this.ui = new window.UIManager(this);

      this.settings = {
        sfx: true,
        music: true,
        timers: true,
        energyEnabled: true
      };

      this.state = 'title'; // 'title' | 'playing' | 'paused' | 'debrief'
      this.modeName = 'showcase';
      this.allPool = [];
      this.activeCases = [];
      this.nextSpawnIndex = 0;
      this.selectedCase = null;
      this.hasSatOnce = false;
      this.pendingKnock = null;

      this.energy = 100;
      this.energyDrainMultiplier = 1.0;
      this.baseEnergyDrainPerSec = 0.25;

      this.clinicalScore = 100;
      this.tensionScore = 0;
      this.clockMinutes = 23 * 60; // 11:00 PM
      this.clockStr = '11:00 PM';
      this.logs = [];
      this.tickInterval = null;

      this.bindUIEvents();
      this.bindKeyboard();
      this.room.onInteract = (id) => this.handleRoomInteract(id);
    }

    bindUIEvents() {
      document.getElementById('btn-title-controls').addEventListener('click', () => {
        window.NightAudio.playClick();
        this.ui.el.controlsModal.classList.remove('hidden');
      });
      document.getElementById('btn-title-full').addEventListener('click', () => {
        window.NightAudio.playClick();
        this.prepareShift('full');
      });
      document.getElementById('btn-title-showcase').addEventListener('click', () => {
        window.NightAudio.playClick();
        this.prepareShift('showcase');
      });
      document.getElementById('btn-title-settings').addEventListener('click', () => {
        window.NightAudio.playClick();
        this.ui.el.settingsModal.classList.remove('hidden');
      });
      document.getElementById('btn-title-credits').addEventListener('click', () => {
        window.NightAudio.playClick();
        this.ui.el.creditsModal.classList.remove('hidden');
      });

      document.getElementById('btn-welcome-begin').addEventListener('click', () => {
        window.NightAudio.playClick();
        this.ui.el.welcomeModal.classList.add('hidden');
        this.startShift();
      });

      document.getElementById('btn-controls-close').addEventListener('click', () => {
        window.NightAudio.playClick();
        this.ui.el.controlsModal.classList.add('hidden');
      });
      document.getElementById('btn-settings-close').addEventListener('click', () => {
        this.settings.sfx = document.getElementById('opt-sfx').checked;
        this.settings.music = document.getElementById('opt-music').checked;
        this.settings.timers = document.getElementById('opt-timers').checked;
        this.settings.energyEnabled = document.getElementById('opt-energy').checked;
        window.NightAudio.sfxEnabled = this.settings.sfx;
        window.NightAudio.musicEnabled = this.settings.music;
        window.NightAudio.refreshMusic();
        window.NightAudio.playClick();
        this.ui.el.settingsModal.classList.add('hidden');
        this.ui.updateHUD();
      });
      document.getElementById('btn-credits-close').addEventListener('click', () => {
        window.NightAudio.playClick();
        this.ui.el.creditsModal.classList.add('hidden');
      });
      document.getElementById('btn-log-close').addEventListener('click', () => {
        window.NightAudio.playClick();
        this.ui.el.logModal.classList.add('hidden');
      });

      document.getElementById('btn-hud-log').addEventListener('click', () => {
        window.NightAudio.playClick();
        this.ui.renderLog();
        this.ui.el.logModal.classList.remove('hidden');
      });
      document.getElementById('btn-hud-music').addEventListener('click', () => {
        this.settings.music = !this.settings.music;
        document.getElementById('opt-music').checked = this.settings.music;
        window.NightAudio.musicEnabled = this.settings.music;
        window.NightAudio.refreshMusic();
        this.ui.toast(`Ambient music ${this.settings.music ? 'enabled' : 'disabled'}.`);
      });
      document.getElementById('btn-hud-mute').addEventListener('click', () => {
        window.NightAudio.muted = !window.NightAudio.muted;
        window.NightAudio.refreshMusic();
        document.getElementById('btn-hud-mute').textContent = window.NightAudio.muted ? '🔇' : '🔊';
      });
      document.getElementById('btn-hud-pause').addEventListener('click', () => this.togglePause());

      document.getElementById('phone-mini').addEventListener('click', () => this.ui.togglePhone(true));
      document.getElementById('pill-pages').addEventListener('click', () => this.ui.togglePhone(true));
      document.getElementById('btn-ws-pages').addEventListener('click', () => {
        const curOpen = this.selectedCase && !this.selectedCase._pageReplied ? this.selectedCase : null;
        const unread = curOpen || this.activeCases.find((c) => !c._pageReplied);
        this.ui.togglePhone(true, (unread && unread.id) || null);
      });
      document.getElementById('bottom-page-banner').addEventListener('click', () => {
        this.ui.togglePhone(true, this.ui._bottomPageCaseId || null);
      });
      document.getElementById('hud-knock-banner').addEventListener('click', () => this.answerKnock());
      document.getElementById('pill-knock').addEventListener('click', () => this.answerKnock());
      document.getElementById('pill-bedside-door').addEventListener('click', () => this.leaveRoomForBedside());
      document.getElementById('pill-energy-drink').addEventListener('click', () => this.drinkEnergyDrink());
      document.getElementById('pill-rest-bed').addEventListener('click', () => this.restInBed());
      document.getElementById('pill-open-epoch').addEventListener('click', () => {
        window.NightAudio.playClick();
        this.ui.openWorkstation(this.selectedCase ? 'chart' : 'worklist');
      });
      document.getElementById('pill-sit-desk').addEventListener('click', () => this.sitDown());
      document.getElementById('pill-leave-seat').addEventListener('click', () => this.standUp());
      document.getElementById('pill-urgent-case').addEventListener('click', () => this.jumpToUrgentCase());

      // Haikoo Phone controls
      document.getElementById('btn-phone-lower').addEventListener('click', () => this.ui.togglePhone(false));
      document.getElementById('btn-phone-info').addEventListener('click', () => this.ui.togglePhone(false));
      document.getElementById('btn-phone-back').addEventListener('click', () => {
        window.NightAudio.playClick();
        this.ui.renderPhoneInbox();
      });
      document.getElementById('btn-phone-open-chart').addEventListener('click', () => {
        if (!this.ui.activePhoneThreadId) return;
        this.sitDown();
        this.ui.openWorkstation('chart', this.ui.activePhoneThreadId);
      });

      // Epoch 3-Tab Workstation controls
      document.querySelectorAll('.ws-tab').forEach((btn) => {
        btn.addEventListener('click', () => {
          window.NightAudio.playClick();
          this.ui.openWorkstation(btn.dataset.tab);
        });
      });
      document.getElementById('btn-ws-close').addEventListener('click', () => {
        window.NightAudio.playClick();
        this.ui.closeWorkstation();
      });
      document.getElementById('btn-open-selected-chart').addEventListener('click', () => {
        if (this.selectedCase) {
          window.NightAudio.playClick();
          this.ui.openWorkstation('chart', this.selectedCase.id);
        }
      });
      document.getElementById('btn-chart-to-orders').addEventListener('click', () => {
        window.NightAudio.playClick();
        this.ui.openWorkstation('orders');
      });
      document.getElementById('btn-chart-to-phone').addEventListener('click', () => {
        if (!this.selectedCase) return;
        this.ui.togglePhone(true, this.selectedCase.id);
      });

      // Bedside corridor return
      document.getElementById('btn-bedside-return').addEventListener('click', () => {
        window.NightAudio.playDoorFootsteps();
        this.ui.el.bedsideModal.classList.add('hidden');
        this.ui.updateHUD();
      });

      // Pause & Debrief
      document.getElementById('btn-pause-resume').addEventListener('click', () => this.togglePause(false));
      document.getElementById('btn-pause-controls').addEventListener('click', () => this.ui.el.controlsModal.classList.remove('hidden'));
      document.getElementById('btn-pause-settings').addEventListener('click', () => this.ui.el.settingsModal.classList.remove('hidden'));
      document.getElementById('btn-pause-quit').addEventListener('click', () => this.returnToTitle());

      document.getElementById('btn-debrief-replay').addEventListener('click', () => {
        this.ui.el.debriefModal.classList.add('hidden');
        this.prepareShift(this.modeName);
      });
      document.getElementById('btn-debrief-title').addEventListener('click', () => {
        this.ui.el.debriefModal.classList.add('hidden');
        this.returnToTitle();
      });
    }

    bindKeyboard() {
      window.addEventListener('keydown', (e) => {
        if (this.state !== 'playing' && this.state !== 'paused') return;

        if (e.code === 'KeyF') {
          e.preventDefault();
          if (this.hasSatOnce) this.ui.togglePhone();
        } else if (e.code === 'KeyC') {
          if (this.room.mode === 'standing') this.sitDown();
        } else if (e.code === 'KeyR') {
          if (this.hasSatOnce) this.drinkEnergyDrink();
        } else if (e.code === 'KeyE') {
          if (this.pendingKnock) {
            this.answerKnock();
          } else if (this.hasSatOnce) {
            this.leaveRoomForBedside();
          }
        } else if (e.code === 'KeyG') {
          this.jumpToUrgentCase();
        } else if (e.code === 'KeyL') {
          this.ui.renderLog();
          this.ui.el.logModal.classList.toggle('hidden');
        } else if (e.code === 'KeyM') {
          document.getElementById('btn-hud-mute').click();
        } else if (e.code === 'KeyN') {
          document.getElementById('btn-hud-music').click();
        } else if (e.code === 'KeyP') {
          this.togglePause();
        } else if (e.code === 'Digit1' && this.room.mode === 'seated') {
          this.ui.openWorkstation('worklist');
        } else if (e.code === 'Digit2' && this.room.mode === 'seated') {
          this.ui.openWorkstation('chart');
        } else if (e.code === 'Digit3' && this.room.mode === 'seated') {
          this.ui.openWorkstation('orders');
        } else if (e.code === 'Space' && this.room.mode === 'seated' && !this.ui.phoneRaised) {
          e.preventDefault();
          if (this.ui.isWorkstationOpen()) {
            this.ui.closeWorkstation();
          } else {
            this.ui.openWorkstation(this.selectedCase ? 'chart' : 'worklist');
          }
        } else if (e.code === 'Tab' && this.ui.isWorkstationOpen()) {
          e.preventDefault();
          const tabs = ['worklist', 'chart', 'orders'];
          const next = tabs[(tabs.indexOf(this.ui.activeTab) + 1) % tabs.length];
          this.ui.openWorkstation(next);
        } else if (e.code === 'Escape') {
          this.handleEscape();
        }
      });
    }

    handleEscape() {
      if (!this.ui.el.bedsideModal.classList.contains('hidden')) {
        this.ui.el.bedsideModal.classList.add('hidden');
      } else if (!this.ui.el.controlsModal.classList.contains('hidden')) {
        this.ui.el.controlsModal.classList.add('hidden');
      } else if (!this.ui.el.settingsModal.classList.contains('hidden')) {
        this.ui.el.settingsModal.classList.add('hidden');
      } else if (!this.ui.el.creditsModal.classList.contains('hidden')) {
        this.ui.el.creditsModal.classList.add('hidden');
      } else if (!this.ui.el.logModal.classList.contains('hidden')) {
        this.ui.el.logModal.classList.add('hidden');
      } else if (this.ui.phoneRaised) {
        this.ui.togglePhone(false);
      } else if (this.ui.isWorkstationOpen()) {
        this.ui.closeWorkstation();
      } else if (this.room.mode === 'seated') {
        this.standUp();
      } else {
        this.togglePause();
      }
    }

    prepareShift(modeName) {
      this.modeName = modeName;
      this.ui.el.titleScreen.classList.add('hidden');
      this.ui.el.welcomeModeBadge.textContent = modeName === 'showcase' ? 'SHOWCASE' : 'FULL NIGHT FLOAT';
      this.ui.el.welcomeHours.textContent = modeName === 'showcase' ? '11:00 PM → 1:00 AM' : '11:00 PM → 5:00 AM';
      this.ui.el.welcomeModal.classList.remove('hidden');
    }

    shuffleArray(arr) {
      if (!Array.isArray(arr) || arr.length < 2) return arr;
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    }

    getAhaRevealDelaySec() {
      const e = this.settings.energyEnabled ? this.energy : 100;
      const fatigue = Math.max(0, Math.min(1, (100 - e) / 100));
      return +(4.5 + fatigue * 9.5).toFixed(1);
    }

    startShift() {
      const raw = JSON.parse(JSON.stringify(window.NIGHT_CASES));
      this.allPool = this.modeName === 'showcase' ? raw.filter((c) => c.showcase) : raw;

      // Randomly distribute "Aha!" recall scenarios across non-tutorial cases
      const nonTut = this.allPool.filter((c) => !c.isTutorial);
      const shuffledNonTut = this.shuffleArray(nonTut.slice());
      const ahaTargetCount = this.modeName === 'showcase'
        ? Math.min(shuffledNonTut.length, 2)
        : Math.min(shuffledNonTut.length, 4 + Math.floor(Math.random() * 2));
      const ahaIds = new Set(shuffledNonTut.slice(0, ahaTargetCount).map((c) => c.id));

      this.allPool.forEach((c) => {
        c._isAhaCase = ahaIds.has(c.id);
        c._ahaReplyRevealed = !c._isAhaCase;
        c._ahaOrderRevealed = !c._isAhaCase;
        c._ahaReplyWaitSec = 0;
        c._ahaOrderWaitSec = 0;
        if (c.pagerThread && c.pagerThread.replies) this.shuffleArray(c.pagerThread.replies);
        if (c.orderPlan && c.orderPlan.options) this.shuffleArray(c.orderPlan.options);
        if (c.orderPlan && c.orderPlan.indications) this.shuffleArray(c.orderPlan.indications);
        if (c.knockData && c.knockData.choices) this.shuffleArray(c.knockData.choices);
      });
      this.activeCases = [];
      this.nextSpawnIndex = 0;
      this.selectedCase = null;
      this.hasSatOnce = false;
      this.pendingKnock = null;

      this.energy = 100;
      this.energyDrainMultiplier = 1.0;
      this.clinicalScore = 100;
      this.tensionScore = 0;
      this.clockMinutes = 23 * 60;
      this.updateClockString();
      this.logs = [];
      this.tickCounter = 0;

      this.state = 'playing';
      this.room.setMode('standing');
      this.room.playerPos = { x: 0.4, y: 1.62, z: 2.0 };
      this.room.yaw = 0.32;
      this.room.pitch = -0.06;

      this.ui.el.hud.classList.remove('hidden');
      this.ui.el.globalAlerts.classList.remove('hidden');
      this.refresh3DMonitors();
      this.ui.updateHUD();

      window.NightAudio.ensureContext();
      window.NightAudio.refreshMusic();

      if (this.tickInterval) clearInterval(this.tickInterval);
      this.tickInterval = setInterval(() => this.onTick(), 1000);
    }

    returnToTitle() {
      if (this.tickInterval) clearInterval(this.tickInterval);
      this.state = 'title';
      this.ui.closeWorkstation();
      this.ui.togglePhone(false);
      this.ui.el.bedsideModal.classList.add('hidden');
      this.ui.el.pauseModal.classList.add('hidden');
      this.ui.el.hud.classList.add('hidden');
      this.ui.el.globalAlerts.classList.add('hidden');
      this.ui.hidePageBanner();
      this.energy = 100;
      this.ui.updateFatigueBlur();
      this.ui.el.alarmFlash.classList.add('hidden');
      this.ui.el.titleScreen.classList.remove('hidden');
      window.NightAudio.stopAmbientMusic();
    }

    togglePause(force) {
      if (this.state !== 'playing' && this.state !== 'paused') return;
      const pauseNow = typeof force === 'boolean' ? force : this.state === 'playing';
      this.state = pauseNow ? 'paused' : 'playing';
      this.ui.el.pauseModal.classList.toggle('hidden', !pauseNow);
    }

    handleRoomInteract(id) {
      if (this.state !== 'playing') return;
      if (id === 'chair') {
        this.sitDown();
      } else if (id === 'energydrink') {
        this.drinkEnergyDrink();
      } else if (id === 'bed') {
        this.restInBed();
      } else if (id === 'door') {
        if (this.pendingKnock) {
          this.answerKnock();
        } else if (this.hasSatOnce) {
          this.leaveRoomForBedside();
        } else {
          window.NightAudio.playClick();
          this.ui.toast('Sit at your Epoch workstation first to get your sign-out list!', 'warn');
        }
      } else if (id.startsWith('monitor_')) {
        this.sitDown();
        this.ui.openWorkstation('worklist');
      }
    }

    drinkEnergyDrink() {
      if (!this.hasSatOnce) return;
      if (!this.settings.energyEnabled) {
        this.ui.toast('Energy meter is currently disabled in Settings.');
        return;
      }
      window.NightAudio.playCanCrack();
      this.energy = Math.min(100, this.energy + 55);
      this.energyDrainMultiplier = +(this.energyDrainMultiplier * 1.45).toFixed(2);
      this.ui.toast(
        `Chugged Energy Drink (+55 Energy, 0 min)! Caffeine crash rate now ×${this.energyDrainMultiplier.toFixed(1)}.`,
        'warn'
      );
      this.addLog('Self-Care', 'Energy Drink', `Restored +55 Energy with 0 min cost; drain rate increased to ×${this.energyDrainMultiplier.toFixed(1)}.`, true);
      this.ui.updateHUD();
    }

    restInBed() {
      if (!this.hasSatOnce) {
        this.ui.toast('Your shift literally just started—sit at the desk first!', 'warn');
        return;
      }
      window.NightAudio.playClick();
      this.advanceClock(25);
      this.energy = Math.min(100, this.energy + 75);
      this.energyDrainMultiplier = 1.0;

      // Resting costs time — active page timers tick down 45s!
      const openUnreplied = this.activeCases.filter((c) => !c._pageReplied);
      openUnreplied.forEach((c) => {
        if (c._remainingSec > 0) c._remainingSec = Math.max(5, c._remainingSec - 45);
      });

      this.ui.toast(
        `Power-napped 25 min (+75 Energy, drain rate reset to ×1.0).${openUnreplied.length ? ' Unanswered pages kept ticking!' : ''}`,
        openUnreplied.length ? 'urgent' : 'normal'
      );
      this.addLog('Self-Care', 'Call Bed Rest', 'Slept 25 min: restored +75 Energy and reset fatigue rate to normal (×1.0).', true);
      this.ui.updateHUD();
    }

    leaveRoomForBedside() {
      if (!this.hasSatOnce) return;
      window.NightAudio.playDoorFootsteps();
      if (this.room.mode === 'seated') {
        this.room.setMode('standing');
      }
      this.ui.openBedsideCorridor();
    }

    completeBedsideExam(c) {
      window.NightAudio.playDoorFootsteps();
      this.advanceClock(6);
      if (!c._bedsideExamined) {
        c._bedsideExamined = true;
        c._bedsideExamTime = this.clockStr;
        this.addLog(c.patient, 'Bedside Exam', c.bedsideExam.unlockNote, true);
      }
      this.refresh3DMonitors();
      this.ui.updateHUD();
    }

    sitDown() {
      window.NightAudio.playClick();
      this.room.setMode('seated');
      if (!this.hasSatOnce) {
        this.hasSatOnce = true;
        this.ui.showSubtitle('Orientation', 'Click the Epoch monitor (Space) · Haikoo pager (F) · Exit door (E) to examine patients at bedside.', 7000);
        const isFull = this.modeName === 'full';
        setTimeout(() => {
          if (this.state === 'playing') this.spawnNextCase();
        }, isFull ? 1200 : 900);
        setTimeout(() => {
          if (this.state === 'playing') this.spawnNextCase();
        }, isFull ? 18000 : 3800);
      }
      this.ui.updateHUD();
    }

    standUp() {
      window.NightAudio.playClick();
      this.ui.closeWorkstation();
      this.room.setMode('standing');
      this.ui.updateHUD();
    }

    spawnNextCase() {
      if (this.nextSpawnIndex >= this.allPool.length) return;
      const c = this.allPool[this.nextSpawnIndex];
      this.nextSpawnIndex += 1;
      c._resolved = false;
      c._pageReplied = false;
      c._chartInspected = false;
      c._bedsideExamined = false;
      c._clarified = false;
      c._nagCount = 0;
      c._workupStates = {};
      c._workupResults = [];
      c._remainingSec = this.modeName === 'full' ? c.timerSeconds + 60 : c.timerSeconds;
      c._messages = c.pagerThread.initialMessages.slice();

      this.activeCases.push(c);
      if (!this.selectedCase) this.selectedCase = c;

      window.NightAudio.playPager(c.priority === 'STAT');
      this.ui.showSubtitle('Pager', c.priority === 'STAT' ? '*BEEP BEEP BEEP* (urgent page)' : '*beep beep* (new page)', 2400);
      this.ui.showPageBanner(c, c.pagerThread.initialMessages[0].text);

      if (c.hasKnock && !this.pendingKnock) {
        setTimeout(() => {
          if (this.state === 'playing' && !c._resolved) {
            this.pendingKnock = c;
            window.NightAudio.playKnock();
            this.ui.showSubtitle('Door', '*knock knock*', 2400);
            this.ui.updateHUD();
          }
        }, 2500);
      }

      this.refresh3DMonitors();
      this.ui.updateHUD();
      if (this.ui.isWorkstationOpen() && this.ui.activeTab === 'worklist') {
        this.ui.renderWorklistTab();
      }
    }

    answerKnock() {
      if (!this.pendingKnock) return;
      window.NightAudio.playClick();
      this.ui.showKnockModal(this.pendingKnock);
    }

    resolveKnock(caseObj, choice) {
      window.NightAudio.playClick();
      this.pendingKnock = null;
      this.adjustScores(choice.clinicalDelta, choice.tensionDelta);
      this.ui.showSubtitle(caseObj.knockData.speaker, choice.subtitle, 6500);
      this.addLog(caseObj.patient, 'Door Knock', `${choice.label} → ${choice.subtitle}`, choice.clinicalDelta >= 0);
      this.ui.updateHUD();
    }

    selectCase(caseId) {
      const found = this.activeCases.find((c) => c.id === caseId);
      if (found) {
        this.selectedCase = found;
        this.refresh3DMonitors();
      }
    }

    jumpToUrgentCase() {
      const stat = this.activeCases.find((c) => !c._resolved && c.priority === 'STAT');
      if (!stat) return;
      this.sitDown();
      this.ui.openWorkstation('chart', stat.id);
    }

    askClarifyingQuestion(c) {
      window.NightAudio.playClick();
      c._clarified = true;
      c._messages.push({
        from: 'outgoing',
        time: this.clockStr,
        text: c.pagerThread.clarifyOption.label.replace(/^Ask[^:]*:\s*"|"$/g, '')
      });
      c._messages.push({
        from: 'incoming',
        time: this.clockStr,
        text: c.pagerThread.clarifyOption.unlockNote
      });
      this.addLog(c.patient, 'Clarified Context', c.pagerThread.clarifyOption.unlockNote, true);
    }

    replyToPage(c, replyOpt) {
      window.NightAudio.playClick();
      let cDelta = replyOpt.clinicalDelta;
      let tDelta = replyOpt.tensionDelta;
      let outcome = replyOpt.outcome;
      let respText = replyOpt.responseMsg;
      let logNote = replyOpt.logNote;

      if (!c.isTutorial && replyOpt.outcome === 'good') {
        const missingBedside = replyOpt.requiresBedside && !c._bedsideExamined;
        const missingWorkup = replyOpt.requiresWorkupId && !(c._workupStates && c._workupStates[replyOpt.requiresWorkupId] && c._workupStates[replyOpt.requiresWorkupId].status === 'done');
        const missingChart = replyOpt.requiresChart && !c._chartInspected;
        if (missingBedside || missingWorkup || missingChart) {
          cDelta = -10;
          tDelta += 10;
          outcome = 'mixed';
          const gaps = [
            missingChart ? 'checking Epoch Summary' : '',
            missingWorkup ? 'awaiting diagnostic workup' : '',
            missingBedside ? 'examining the patient at bedside' : ''
          ].filter(Boolean).join(', ');
          respText = `Wait — you sent that reply without actually ${gaps}!`;
          logNote = `Claimed plan without ${gaps}.`;
        }
      }

      c._pageReplied = true;
      c._pageOutcome = outcome;
      // Saved for the case review at the end of the shift
      c._replyResponse = respText;
      c._replyNote = logNote;
      c._messages.push({
        from: 'outgoing',
        time: this.clockStr,
        text: replyOpt.label
      });
      c._messages.push({
        from: 'incoming',
        time: this.clockStr,
        text: respText
      });

      this.adjustScores(cDelta, tDelta);
      if (outcome === 'bad' || outcome === 'mixed') {
        window.NightAudio.playWarning();
        this.ui.toast(respText, outcome === 'bad' ? 'urgent' : 'warn');
      } else {
        window.NightAudio.playSignSuccess();
      }

      this.addLog(c.patient, 'Haikoo Reply', logNote, outcome === 'good');
      this.ui.updateHUD();
      this.checkShiftCompletion();
    }

    orderWorkup(c, wu) {
      if (!c._workupStates) c._workupStates = {};
      if (c._workupStates[wu.id] && c._workupStates[wu.id].status !== 'idle') return;
      window.NightAudio.playClick();
      c._workupStates[wu.id] = {
        status: 'pending',
        remaining: wu.durationSec,
        def: wu
      };
      this.ui.toast(`Ordered ${wu.title} for ${c.patient} — notifying when resulted...`);
      this.addLog(c.patient, 'Diagnostic Order', `Placed ${wu.title} (pending result).`, true);
    }

    commitOrderPlan(c, orderOpt, indicationId) {
      let cDelta = orderOpt.clinicalDelta;
      let tDelta = orderOpt.tensionDelta;
      let feedback = orderOpt.feedback;
      let quality = orderOpt.quality;

      if (indicationId && c.orderPlan.indications) {
        const ind = c.orderPlan.indications.find((i) => i.id === indicationId);
        if (ind && ind.quality === 'bad') {
          cDelta -= 6;
          tDelta += 8;
          quality = quality === 'good' ? 'mixed' : 'bad';
          feedback += ` (Radiology/Consult note: "${ind.text}" is an inadequate clinical indication.)`;
        }
      }

      if (!c.isTutorial && orderOpt.quality === 'good') {
        const missingBedside = orderOpt.requiresBedside && !c._bedsideExamined;
        const missingWorkup = orderOpt.requiresWorkupId && !(c._workupStates && c._workupStates[orderOpt.requiresWorkupId] && c._workupStates[orderOpt.requiresWorkupId].status === 'done');
        if (missingBedside || missingWorkup) {
          cDelta = -10;
          tDelta += 8;
          quality = 'mixed';
          const gaps = [
            missingWorkup ? 'completing the diagnostic workup' : '',
            missingBedside ? 'examining the patient at bedside' : ''
          ].filter(Boolean).join(' and ');
          feedback += ` (Safety check: you signed these orders without ${gaps} first.)`;
          c._skippedSteps = gaps;
        }
      }

      c._resolved = true;
      c._chosenOrderTitle = orderOpt.title;
      c._chosenFeedback = feedback;
      c._patientOutcome = orderOpt.patientOutcome;
      c._orderQuality = quality;
      if (quality === 'good' && c._isAhaCase) {
        c._ahaReplyRevealed = true;
      }

      this.adjustScores(cDelta, tDelta);
      if (quality === 'good') {
        window.NightAudio.playSignSuccess();
        this.ui.toast(
          c._pageReplied
            ? `Signed Epoch orders for ${c.patient} ✓`
            : `Signed Epoch orders for ${c.patient} ✓ — remember to reply to ${c.sender} on Haikoo (F)`
        );
      } else {
        window.NightAudio.playWarning();
        this.ui.toast(`Concern flagged on ${c.patient} — see Attending Note`, 'urgent');
      }

      this.addLog(c.patient, 'Epoch Orders', `${orderOpt.title} — ${feedback}`, quality === 'good');
      this.refresh3DMonitors();
      this.ui.updateHUD();

      this.advanceClock(20);
      const isFull = this.modeName === 'full';
      const maxConcurrent = isFull ? 2 : 3;
      const nextDelay = isFull ? 7500 : 1400;
      const unresolvedCount = this.activeCases.filter((x) => !x._resolved).length;
      if (this.nextSpawnIndex < this.allPool.length && unresolvedCount < maxConcurrent) {
        setTimeout(() => {
          if (this.state === 'playing') this.spawnNextCase();
        }, nextDelay);
      }

      this.checkShiftCompletion();
    }

    checkShiftCompletion() {
      const allSpawned = this.nextSpawnIndex >= this.allPool.length;
      const allResolved = this.activeCases.length > 0 && this.activeCases.every((c) => c._resolved && c._pageReplied);
      if (allSpawned && allResolved) {
        setTimeout(() => {
          if (this.state === 'playing') {
            this.state = 'debrief';
            if (this.tickInterval) clearInterval(this.tickInterval);
            this.ui.closeWorkstation();
            this.ui.togglePhone(false);
            this.ui.el.bedsideModal.classList.add('hidden');
            this.ui.el.globalAlerts.classList.add('hidden');
            this.ui.hidePageBanner();
            this.energy = 100;
            this.ui.updateFatigueBlur();
            this.ui.el.alarmFlash.classList.add('hidden');
            this.ui.showDebrief();
          }
        }, 1200);
      }
    }

    onTick() {
      if (this.state !== 'playing' || !this.hasSatOnce) return;

      this.tickCounter += 1;

      // Deplete Energy slowly -> progressive screen blur (when enabled)
      if (this.settings.energyEnabled) {
        this.energy = Math.max(0, this.energy - this.baseEnergyDrainPerSec * this.energyDrainMultiplier);
        if (this.tickCounter % 15 === 0 && this.energy < 25) {
          this.ui.toast('Your vision is blurring from exhaustion—drink an Energy Drink [R] or rest in bed!', 'warn');
        }
      }

      const isFull = this.modeName === 'full';
      const nagInterval = isFull ? 32 : 18;
      const spawnInterval = isFull ? 95 : 42;
      const maxConcurrent = isFull ? 2 : 3;

      // Annoying re-page nagging on unanswered pages
      if (this.tickCounter % nagInterval === 0) {
        const waiting = this.activeCases.filter((c) => !c._pageReplied);
        if (waiting.length > 0) {
          const target = waiting[0];
          const nags = target.repageNags || [];
          const nagText = nags[target._nagCount % Math.max(1, nags.length)] || '?? Still waiting on your response!';
          target._nagCount += 1;
          target._messages.push({ from: 'incoming', time: this.clockStr, text: nagText });
          window.NightAudio.playNagChirp();
          this.ui.showPageBanner(target, nagText);
          if (this.ui.phoneRaised && this.ui.activePhoneThreadId === target.id) {
            this.ui.openPhoneThread(target.id);
          }
        }
      }

      // Spawn remaining cases periodically
      if (this.tickCounter % spawnInterval === 0 && this.nextSpawnIndex < this.allPool.length) {
        const unresolved = this.activeCases.filter((c) => !c._resolved).length;
        if (unresolved < maxConcurrent) this.spawnNextCase();
      }

      // Process sequential diagnostic workup orders & notify on completion
      let workupChanged = false;
      this.activeCases.forEach((c) => {
        if (!c._workupStates) return;
        Object.keys(c._workupStates).forEach((id) => {
          const st = c._workupStates[id];
          if (st.status === 'pending') {
            st.remaining -= 1;
            workupChanged = true;
            if (st.remaining <= 0) {
              st.status = 'done';
              const wu = st.def;
              this.advanceClock(wu.clockMins || 8);
              if (wu.unlocksEcg && c.chart.ecg) {
                c.chart.ecg.confirmed12Lead = true;
              }
              if (!c._workupResults) c._workupResults = [];
              c._workupResults.push(`${this.clockStr} · ${wu.resultText}`);
              window.NightAudio.playSignSuccess();
              this.ui.toast(wu.notification);
              this.addLog(c.patient, 'Result Ready', wu.resultText, true);
              if (this.ui.phoneRaised && this.ui.activePhoneThreadId === c.id) {
                this.ui.openPhoneThread(c.id);
              }
            }
          }
        });
      });

      if (workupChanged && this.ui.isWorkstationOpen() && this.selectedCase) {
        if (this.ui.activeTab === 'orders') this.ui.renderOrdersTab();
        else if (this.ui.activeTab === 'chart') this.ui.renderChartTab();
      }

      // "Aha!" recall timer: waiting before deciding reveals the overlooked optimal choice (longer when tired)
      const ahaDelay = this.getAhaRevealDelaySec();
      if (this.ui.phoneRaised && this.ui.activePhoneThreadId) {
        const cur = this.activeCases.find((x) => x.id === this.ui.activePhoneThreadId);
        if (cur && cur._isAhaCase && !cur._pageReplied && !cur._ahaReplyRevealed) {
          cur._ahaReplyWaitSec += 1;
          if (cur._ahaReplyWaitSec >= ahaDelay) {
            cur._ahaReplyRevealed = true;
            cur.pagerThread.replies.forEach((r) => {
              if (r.outcome === 'good') r._justRevealedAha = true;
            });
            window.NightAudio.playAhaReveal();
            this.ui.openPhoneThread(cur.id);
          }
        }
      }

      if (this.ui.isWorkstationOpen() && this.ui.activeTab === 'orders' && this.selectedCase) {
        const cur = this.selectedCase;
        if (cur._isAhaCase && !cur._resolved && !cur._ahaOrderRevealed) {
          cur._ahaOrderWaitSec += 1;
          if (cur._ahaOrderWaitSec >= ahaDelay) {
            cur._ahaOrderRevealed = true;
            cur.orderPlan.options.forEach((o) => {
              if (o.quality === 'good') o._justRevealedAha = true;
            });
            window.NightAudio.playAhaReveal();
            this.ui.renderOrdersTab();
          }
        }
      }

      if (this.settings.timers) {
        this.activeCases.forEach((c) => {
          if ((!c._pageReplied || !c._resolved) && c._remainingSec > 0) {
            c._remainingSec -= 1;
            if (c._remainingSec === 0) {
              this.adjustScores(-6, 10);
              window.NightAudio.playWarning();
              this.ui.toast(`Delayed response on ${c.patient} — ${c.sender} escalating!`, 'urgent');
              this.addLog(c.patient, 'Timer Expired', `${c.sender} waited too long for response.`, false);
            }
          }
        });
      }

      this.ui.updateHUD();
      if (this.ui.phoneRaised && this.ui.activePhoneThreadId) {
        const cur = this.activeCases.find((x) => x.id === this.ui.activePhoneThreadId);
        if (cur && this.settings.timers && !cur._pageReplied) {
          this.ui.el.phoneTimerSecs.textContent = `${Math.max(0, Math.ceil(cur._remainingSec))}s`;
        }
      }
    }

    // Patients who got a harmful order or reply (each patient counts once)
    getHarmedCases() {
      return this.activeCases.filter((c) => c._orderQuality === 'bad' || c._pageOutcome === 'bad');
    }

    // The best Clinical Judgment score still possible this shift
    getClinicalCap() {
      return Math.max(0, 100 - HARM_CAP_POINTS * this.getHarmedCases().length);
    }

    adjustScores(clinicalDelta, tensionDelta) {
      this.clinicalScore = Math.max(0, Math.min(this.getClinicalCap(), this.clinicalScore + clinicalDelta));
      this.tensionScore = Math.max(0, Math.min(100, this.tensionScore + tensionDelta));
    }

    advanceClock(mins) {
      this.clockMinutes += mins;
      this.updateClockString();
    }

    updateClockString() {
      const mTotal = this.clockMinutes % (24 * 60);
      const hr24 = Math.floor(mTotal / 60);
      const min = mTotal % 60;
      const ampm = hr24 >= 12 ? 'PM' : 'AM';
      const hr12 = hr24 % 12 === 0 ? 12 : hr24 % 12;
      this.clockStr = `${hr12}:${min < 10 ? '0' : ''}${min} ${ampm}`;
    }

    addLog(patient, tag, text, good) {
      this.logs.push({ time: this.clockStr, patient, tag, text, good });
    }

    refresh3DMonitors() {
      this.room.updateMonitors({
        cases: this.activeCases,
        selectedCase: this.selectedCase,
        clockStr: this.clockStr
      });
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    window.game = new NightFloatGame();
  });
})();

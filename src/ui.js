(function () {
  class UIManager {
    constructor(game) {
      this.game = game;
      this.activeTab = 'worklist'; // 'worklist' | 'chart' | 'orders'
      this.phoneRaised = false;
      this.activePhoneThreadId = null;
      this.selectedReplyId = null;
      this.selectedOrderId = null;
      this.selectedIndicationId = null;
      this.subtitleTimer = null;
      this.pageBannerTimer = null;
      this._bottomPageCaseId = null;
      this._returnToWorkstation = false;

      this.cacheElements();
    }

    cacheElements() {
      this.el = {
        titleScreen: document.getElementById('title-screen'),
        welcomeModal: document.getElementById('welcome-modal'),
        welcomeModeBadge: document.getElementById('welcome-mode-badge'),
        welcomeHours: document.getElementById('welcome-hours'),
        blurOverlay: document.getElementById('fatigue-blur-overlay'),
        alarmFlash: document.getElementById('pager-alarm-flash'),

        hud: document.getElementById('hud'),
        hudClock: document.getElementById('hud-clock'),
        hudMode: document.getElementById('hud-mode'),
        hudStatus: document.getElementById('hud-status'),
        knockBanner: document.getElementById('hud-knock-banner'),
        timerBanner: document.getElementById('hud-timer-banner'),
        timerSender: document.getElementById('timer-sender'),
        timerClock: document.getElementById('timer-clock'),
        timerReason: document.getElementById('timer-reason'),
        toastStack: document.getElementById('hud-toast-stack'),

        meterGroupEnergy: document.getElementById('meter-group-energy'),
        barEnergy: document.getElementById('bar-energy'),
        valEnergy: document.getElementById('val-energy'),
        energyRateBadge: document.getElementById('energy-rate-badge'),
        barClinical: document.getElementById('bar-clinical'),
        valClinical: document.getElementById('val-clinical'),
        barTension: document.getElementById('bar-tension'),
        valTension: document.getElementById('val-tension'),

        pillUrgent: document.getElementById('pill-urgent-case'),
        pillUrgentText: document.getElementById('pill-urgent-text'),
        pillKnock: document.getElementById('pill-knock'),
        pillBedsideDoor: document.getElementById('pill-bedside-door'),
        pillEnergyDrink: document.getElementById('pill-energy-drink'),
        pillRestBed: document.getElementById('pill-rest-bed'),
        pillPages: document.getElementById('pill-pages'),
        pillPagesCount: document.getElementById('pill-pages-count'),
        pillOpenEpoch: document.getElementById('pill-open-epoch'),
        pillSitDesk: document.getElementById('pill-sit-desk'),
        pillLeaveSeat: document.getElementById('pill-leave-seat'),

        phoneMini: document.getElementById('phone-mini'),
        phoneMiniTime: document.getElementById('phone-mini-time'),
        phoneMiniBadge: document.getElementById('phone-mini-badge'),
        phoneMiniList: document.getElementById('phone-mini-list'),
        subtitleBox: document.getElementById('subtitle-box'),

        phoneBackdrop: document.getElementById('phone-raised-backdrop'),
        phoneTime: document.getElementById('phone-time'),
        phoneInboxView: document.getElementById('phone-view-inbox'),
        phoneInboxItems: document.getElementById('phone-inbox-items'),
        phoneThreadView: document.getElementById('phone-view-thread'),
        phoneThreadSender: document.getElementById('phone-thread-sender'),
        haikooPtInitials: document.getElementById('haikoo-pt-initials'),
        haikooPtName: document.getElementById('haikoo-pt-name'),
        haikooPtMrn: document.getElementById('haikoo-pt-mrn'),
        haikooPtProb: document.getElementById('haikoo-pt-prob'),
        haikooPtDemo: document.getElementById('haikoo-pt-demo'),
        haikooPtRoom: document.getElementById('haikoo-pt-room'),
        haikooPtTag: document.getElementById('haikoo-pt-tag'),
        phoneMessages: document.getElementById('phone-messages'),
        phoneTimerStrip: document.getElementById('phone-timer-strip'),
        phoneTimerSecs: document.getElementById('phone-timer-secs'),
        phoneReplyArea: document.getElementById('phone-reply-area'),
        btnPhoneSend: document.getElementById('btn-phone-send'),

        wsModal: document.getElementById('workstation-modal'),
        wsClock: document.getElementById('ws-clock'),
        tabBadgeCount: document.getElementById('tab-badge-count'),
        btnWsPages: document.getElementById('btn-ws-pages'),
        globalAlerts: document.getElementById('global-alerts'),
        bottomPageBanner: document.getElementById('bottom-page-banner'),
        bpbHead: document.getElementById('bpb-head'),
        bpbMsg: document.getElementById('bpb-msg'),
        sbAvatar: document.getElementById('sb-avatar'),
        sbName: document.getElementById('sb-name'),
        sbDemo: document.getElementById('sb-demo'),
        sbFacts: document.getElementById('sb-facts'),
        sbBedsideStatus: document.getElementById('sb-bedside-status'),
        sbFlags: document.getElementById('sb-flags'),
        worklistTbody: document.getElementById('worklist-tbody'),
        worklistFooterSummary: document.getElementById('worklist-footer-summary'),
        btnOpenSelectedChart: document.getElementById('btn-open-selected-chart'),
        chartContent: document.getElementById('chart-content'),
        ordersContainer: document.getElementById('orders-container'),

        bedsideModal: document.getElementById('bedside-modal'),
        bedsideRoomList: document.getElementById('bedside-room-list'),
        bedsideExamView: document.getElementById('bedside-exam-view'),

        knockModal: document.getElementById('knock-modal'),
        knockSpeakerRole: document.getElementById('knock-speaker-role'),
        knockSpeakerName: document.getElementById('knock-speaker-name'),
        knockDialogue: document.getElementById('knock-dialogue'),
        knockChoices: document.getElementById('knock-choices'),

        controlsModal: document.getElementById('controls-modal'),
        settingsModal: document.getElementById('settings-modal'),
        creditsModal: document.getElementById('credits-modal'),
        logModal: document.getElementById('log-modal'),
        logEntries: document.getElementById('log-entries'),
        pauseModal: document.getElementById('pause-modal'),
        debriefModal: document.getElementById('debrief-modal'),
        debriefScores: document.getElementById('debrief-scores'),
        debriefSummary: document.getElementById('debrief-summary'),
        debriefCases: document.getElementById('debrief-cases')
      };
    }

    toast(message, variant = 'normal') {
      const item = document.createElement('div');
      item.className = `toast-item ${variant}`;
      item.textContent = message;
      this.el.toastStack.appendChild(item);
      setTimeout(() => item.remove(), 4600);
    }

    showSubtitle(speaker, text, duration = 6000) {
      this.el.subtitleBox.innerHTML = `<span class="subtitle-speaker">${speaker}:</span> ${text}`;
      this.el.subtitleBox.classList.remove('hidden');
      if (this.subtitleTimer) clearTimeout(this.subtitleTimer);
      this.subtitleTimer = setTimeout(() => {
        this.el.subtitleBox.classList.add('hidden');
      }, duration);
    }

    showPageBanner(c, text) {
      this._bottomPageCaseId = c.id;
      this.el.bpbHead.textContent = `PAGE · ${c.sender.toUpperCase()} · TAP TO REPLY`;
      this.el.bpbMsg.textContent = text;
      this.el.bottomPageBanner.classList.remove('hidden');
      if (this.pageBannerTimer) clearTimeout(this.pageBannerTimer);
      this.pageBannerTimer = setTimeout(() => {
        this.el.bottomPageBanner.classList.add('hidden');
      }, 9500);
    }

    hidePageBanner() {
      this.el.bottomPageBanner.classList.add('hidden');
      if (this.pageBannerTimer) clearTimeout(this.pageBannerTimer);
    }

    updateFatigueBlur() {
      if (!this.game.settings.energyEnabled) {
        document.documentElement.style.setProperty('--fatigue-blur', '0px');
        document.documentElement.style.setProperty('--fatigue-dim', '0');
        return;
      }
      const e = this.game.energy;
      let blurPx = 0;
      let dim = 0;
      if (e < 70) {
        const ratio = (70 - e) / 70; // 0 -> 1
        blurPx = +(Math.pow(ratio, 1.35) * 5.2).toFixed(2);
        dim = +(ratio * 0.22).toFixed(2);
      }
      document.documentElement.style.setProperty('--fatigue-blur', `${blurPx}px`);
      document.documentElement.style.setProperty('--fatigue-dim', `${dim}`);
    }

    updateHUD() {
      const g = this.game;
      this.el.hudClock.textContent = g.clockStr;
      this.el.wsClock.textContent = g.clockStr;
      this.el.phoneMiniTime.textContent = g.clockStr;
      this.el.phoneTime.textContent = g.clockStr;
      this.el.hudMode.textContent = g.modeName.toUpperCase();

      const openCases = g.activeCases.filter((c) => !(c._resolved && c._pageReplied));
      const unreadPages = g.activeCases.filter((c) => !c._pageReplied).length;
      const hasStat = g.activeCases.some((c) => !c._pageReplied && c.priority === 'STAT');

      if (!g.hasSatOnce) {
        this.el.hudStatus.textContent = 'Walk to the chair and click (or press C) to sit at your Epoch terminal.';
      } else {
        this.el.hudStatus.textContent = `${openCases.length} open task${openCases.length === 1 ? '' : 's'} · ${unreadPages} unanswered page${unreadPages === 1 ? '' : 's'}`;
      }

      // Energy Meter + Caffeine Drain Badge + Screen Blur
      const energyOn = g.settings.energyEnabled;
      this.el.meterGroupEnergy.classList.toggle('hidden', !energyOn);
      if (energyOn) {
        this.el.barEnergy.style.width = `${Math.max(0, Math.min(100, g.energy))}%`;
        this.el.barEnergy.style.background =
          g.energy >= 55 ? '#38bdf8' : g.energy >= 28 ? 'var(--amber)' : 'var(--red)';
        this.el.valEnergy.textContent = Math.round(g.energy);
        if (g.energyDrainMultiplier > 1.05) {
          this.el.energyRateBadge.textContent = `×${g.energyDrainMultiplier.toFixed(1)}`;
          this.el.energyRateBadge.classList.remove('hidden');
        } else {
          this.el.energyRateBadge.classList.add('hidden');
        }
      }
      this.updateFatigueBlur();

      // Clinical & Tension meters
      this.el.barClinical.style.width = `${Math.max(0, Math.min(100, g.clinicalScore))}%`;
      this.el.barClinical.style.background =
        g.clinicalScore >= 75 ? 'var(--emerald)' : g.clinicalScore >= 50 ? 'var(--amber)' : 'var(--red)';
      this.el.valClinical.textContent = Math.round(g.clinicalScore);

      this.el.barTension.style.width = `${Math.max(0, Math.min(100, g.tensionScore))}%`;
      this.el.barTension.style.background =
        g.tensionScore < 35 ? 'var(--emerald)' : g.tensionScore < 70 ? 'var(--amber)' : 'var(--red)';
      this.el.valTension.textContent = Math.round(g.tensionScore);

      // Alarming pager edge flash when STAT or >0 unanswered pages
      this.el.alarmFlash.classList.toggle('hidden', !g.hasSatOnce || !hasStat);

      // Action pills
      this.el.pillSitDesk.classList.toggle('hidden', g.room.mode === 'seated');
      this.el.pillOpenEpoch.classList.toggle('hidden', g.room.mode !== 'seated' || !g.hasSatOnce);
      this.el.pillLeaveSeat.classList.toggle('hidden', g.room.mode !== 'seated');
      this.el.pillKnock.classList.toggle('hidden', !g.pendingKnock);
      this.el.knockBanner.classList.toggle('hidden', !g.pendingKnock);
      this.el.pillBedsideDoor.classList.toggle('hidden', !g.hasSatOnce || Boolean(g.pendingKnock));
      this.el.pillEnergyDrink.classList.toggle('hidden', !energyOn || !g.hasSatOnce || g.energy > 85);
      this.el.pillRestBed.classList.toggle('hidden', !energyOn || !g.hasSatOnce || g.energy > 75);

      if (unreadPages > 0) {
        this.el.pillPages.classList.remove('hidden');
        this.el.pillPagesCount.textContent = `${unreadPages} unanswered page${unreadPages === 1 ? '' : 's'}`;
      } else {
        this.el.pillPages.classList.add('hidden');
      }

      const statCase = openCases.find((c) => c.priority === 'STAT');
      if (statCase) {
        this.el.pillUrgent.classList.remove('hidden');
        this.el.pillUrgentText.textContent = `STAT: ${statCase.patient.split(' ')[0]} (${statCase.room.split(' ')[0]})`;
      } else {
        this.el.pillUrgent.classList.add('hidden');
      }

      const timedCases = g.activeCases
        .filter((c) => (!c._pageReplied || !c._resolved) && c._remainingSec !== undefined && c._remainingSec > 0)
        .sort((a, b) => a._remainingSec - b._remainingSec);

      if (g.settings.timers && timedCases.length > 0 && g.hasSatOnce) {
        const top = timedCases[0];
        this.el.timerBanner.classList.remove('hidden');
        this.el.timerSender.textContent = `🔴 ${top.sender.toUpperCase()} · ${top.patient.toUpperCase()}`;
        const m = Math.floor(top._remainingSec / 60);
        const s = Math.floor(top._remainingSec % 60);
        this.el.timerClock.textContent = `${m}:${s < 10 ? '0' : ''}${s}`;
        this.el.timerReason.textContent = top.issueShort;
      } else {
        this.el.timerBanner.classList.add('hidden');
      }

      this.renderMiniPhone(unreadPages);
      this.el.tabBadgeCount.textContent = openCases.length;
      if (this.el.btnWsPages) {
        this.el.btnWsPages.textContent = unreadPages > 0 ? `Pages (${unreadPages})` : 'Pages';
        this.el.btnWsPages.classList.toggle('has-unread', unreadPages > 0);
      }
    }

    renderMiniPhone(unreadCount) {
      const g = this.game;
      if (!g.hasSatOnce || this.phoneRaised) {
        this.el.phoneMini.classList.add('hidden');
        return;
      }
      this.el.phoneMini.classList.remove('hidden');
      this.el.phoneMini.classList.toggle('pager-vibrate', unreadCount > 0);
      this.el.phoneMiniBadge.textContent = `${unreadCount} NEW`;
      this.el.phoneMiniList.innerHTML = '';

      const previewList = g.activeCases.slice().reverse().slice(0, 2);
      previewList.forEach((c) => {
        const lastMsg = (c._messages && c._messages[c._messages.length - 1]) || c.pagerThread.initialMessages[0];
        const div = document.createElement('div');
        div.className = 'phone-mini-item';
        div.innerHTML = `
          <div class="phone-mini-item-top">
            <span>${c.sender.split(' ')[0]} ${c.sender.split(' ')[1] || ''}</span>
            <span style="color:${c._pageReplied ? '#047857' : '#c81e3a'}">${c._pageReplied ? 'Replied' : c.priority}</span>
          </div>
          <div class="phone-mini-item-msg">${lastMsg.text}</div>
        `;
        this.el.phoneMiniList.appendChild(div);
      });
    }

    togglePhone(forceState, targetCaseId = null) {
      const next = typeof forceState === 'boolean' ? forceState : !this.phoneRaised;
      this.phoneRaised = next;
      window.NightAudio.playClick();
      if (next) {
        this.hidePageBanner();
        if (this.isWorkstationOpen()) {
          this._returnToWorkstation = true;
          this.el.wsModal.classList.add('hidden');
        }
        this.el.phoneBackdrop.classList.remove('hidden');
        this.renderPhoneInbox();
        const openId = targetCaseId || this.activePhoneThreadId;
        if (openId) {
          this.openPhoneThread(openId);
        }
      } else {
        this.el.phoneBackdrop.classList.add('hidden');
        if (this._returnToWorkstation) {
          this._returnToWorkstation = false;
          this.el.wsModal.classList.remove('hidden');
          this.renderWorkstation();
        }
      }
      this.updateHUD();
    }

    renderPhoneInbox() {
      this.el.phoneInboxView.classList.remove('hidden');
      this.el.phoneThreadView.classList.add('hidden');
      this.activePhoneThreadId = null;

      this.el.phoneInboxItems.innerHTML = '';
      this.game.activeCases
        .slice()
        .reverse()
        .forEach((c) => {
          const lastMsg = (c._messages && c._messages[c._messages.length - 1]) || c.pagerThread.initialMessages[0];
          const btn = document.createElement('button');
          btn.className = `phone-inbox-row ${!c._pageReplied ? 'unread' : ''} ${c.priority === 'STAT' ? 'stat' : ''}`;
          btn.innerHTML = `
            <div class="phone-mini-item-top">
              <span>${c.sender}</span>
              <span style="color:${c._pageReplied ? '#047857' : '#c81e3a'}">${c._pageReplied ? '✓ Replied' : c.priority}</span>
            </div>
            <div style="font-size:11.5px; color:#3c5d75; margin-bottom:3px;">${c.patient} · ${c.room}</div>
            <div class="phone-mini-item-msg">${lastMsg.text}</div>
          `;
          btn.addEventListener('click', () => {
            window.NightAudio.playClick();
            this.openPhoneThread(c.id);
          });
          this.el.phoneInboxItems.appendChild(btn);
        });
    }

    openPhoneThread(caseId) {
      const c = this.game.activeCases.find((x) => x.id === caseId);
      if (!c) return;
      if (this.activePhoneThreadId !== caseId) {
        this.selectedReplyId = null;
      }
      this.activePhoneThreadId = caseId;
      this.el.phoneInboxView.classList.add('hidden');
      this.el.phoneThreadView.classList.remove('hidden');

      this.el.phoneThreadSender.textContent = c.sender;

      // Populate Haikoo Patient Banner
      const parts = c.patient.split(' ');
      const first = parts[0] || '';
      const last = (parts[1] || '').replace(/[()]/g, '');
      const demo = parts[2] || '';
      const isTut = Boolean(c.isTutorial);
      this.el.haikooPtInitials.textContent = `${first[0] || ''}${last[0] || ''}`.toUpperCase();
      this.el.haikooPtName.textContent = `${last}, ${first}`;
      this.el.haikooPtMrn.textContent = c.chart.mrn;
      this.el.haikooPtProb.textContent = isTut ? `${c.issueShort} · Tap to open Epoch` : c.issueShort;
      this.el.haikooPtDemo.textContent = demo.replace(/[()]/g, '');
      this.el.haikooPtRoom.textContent = c.room.split('·')[0].trim();
      this.el.haikooPtTag.textContent = c.priority;

      this.el.phoneMessages.innerHTML = '';
      const msgs = c._messages || c.pagerThread.initialMessages;
      msgs.forEach((m) => {
        const b = document.createElement('div');
        b.className = `msg-bubble ${m.from}`;
        b.innerHTML = `${m.text}<div class="msg-time">${m.time}</div>`;
        this.el.phoneMessages.appendChild(b);
      });
      this.el.phoneMessages.scrollTop = this.el.phoneMessages.scrollHeight;

      if (this.game.settings.timers && !c._pageReplied && c._remainingSec > 0) {
        this.el.phoneTimerStrip.classList.remove('hidden');
        this.el.phoneTimerSecs.textContent = `${Math.ceil(c._remainingSec)}s`;
      } else {
        this.el.phoneTimerStrip.classList.add('hidden');
      }

      this.el.phoneReplyArea.innerHTML = '';
      if (c._pageReplied) {
        this.el.btnPhoneSend.disabled = true;
        this.el.btnPhoneSend.textContent = 'Reply Sent ✓';
        const doneNote = document.createElement('div');
        doneNote.style.cssText = 'font-size:12px; color:#047857; font-weight:700; text-align:center; padding:8px;';
        doneNote.textContent = c._resolved
          ? '✓ Page answered & Epoch Orders signed.'
          : '✓ Page answered — finalize orders in Epoch Tab 3.';
        this.el.phoneReplyArea.appendChild(doneNote);
        return;
      }

      if (c.pagerThread.clarifyOption && !c._clarified) {
        const qBtn = document.createElement('button');
        qBtn.className = 'phone-reply-option';
        qBtn.style.borderColor = '#28a9e0';
        qBtn.innerHTML = `<strong style="color:#1b76a8;">Quick Question:</strong> ${c.pagerThread.clarifyOption.label}`;
        qBtn.addEventListener('click', () => {
          this.game.askClarifyingQuestion(c);
          this.openPhoneThread(c.id);
        });
        this.el.phoneReplyArea.appendChild(qBtn);
      }

      let selectedObj = null;
      c.pagerThread.replies.forEach((r) => {
        if (c._isAhaCase && !c._ahaReplyRevealed && r.outcome === 'good' && !r.alwaysVisible) return;
        const missingChart = r.requiresChart && !c._chartInspected;
        const missingBedside = r.requiresBedside && !c._bedsideExamined;
        const missingWorkup = r.requiresWorkupId && !(c._workupStates && c._workupStates[r.requiresWorkupId] && c._workupStates[r.requiresWorkupId].status === 'done');
        const blockedByWrongOrder = c._resolved && c._orderQuality !== 'good' && r.outcome === 'good';
        const locked = blockedByWrongOrder || (isTut && (missingChart || missingBedside || missingWorkup));
        let lockReason = '';
        if (blockedByWrongOrder) {
          lockReason = `Blocked — contradicts signed Epoch order (${c._chosenOrderTitle})`;
        } else if (locked) {
          const partsNeeded = [];
          if (missingChart) partsNeeded.push('Open Epoch 2 Summary');
          if (missingWorkup) {
            const wuObj = (c.orderPlan.workupOrders || []).find((w) => w.id === r.requiresWorkupId);
            partsNeeded.push(`Complete ${wuObj ? wuObj.title : 'diagnostic order'} in 3 Orders`);
          }
          if (missingBedside) partsNeeded.push('Examine patient at bedside (exit door [E])');
          lockReason = `${partsNeeded.join(' & ')} first`;
        }
        const isSel = !locked && this.selectedReplyId === r.id;
        if (isSel) selectedObj = r;
        const btn = document.createElement('button');
        btn.className = `phone-reply-option ${isSel ? 'selected' : ''} ${r._justRevealedAha ? 'aha-revealed' : ''}`;
        btn.disabled = locked;
        btn.innerHTML = `
          ${r._justRevealedAha ? '<span class="aha-tag">💡 Recall</span>' : ''}${r.label}
          ${locked ? `<span class="reply-lock-note">🔒 ${lockReason}</span>` : ''}
        `;
        btn.addEventListener('click', () => {
          window.NightAudio.playClick();
          this.selectedReplyId = r.id;
          this.openPhoneThread(c.id);
        });
        this.el.phoneReplyArea.appendChild(btn);
      });

      this.el.btnPhoneSend.disabled = !selectedObj;
      this.el.btnPhoneSend.textContent = selectedObj ? 'Send' : 'Select a reply above to Send';
      this.el.btnPhoneSend.onclick = () => {
        if (!selectedObj) return;
        this.selectedReplyId = null;
        this.game.replyToPage(c, selectedObj);
        this.openPhoneThread(c.id);
      };
    }

    openWorkstation(tab = 'worklist', caseId = null) {
      this._returnToWorkstation = false;
      if (this.phoneRaised) this.togglePhone(false);
      if (caseId) {
        this.game.selectCase(caseId);
      } else if (!this.game.selectedCase && this.game.activeCases.length > 0) {
        const firstOpen = this.game.activeCases.find((c) => !c._resolved) || this.game.activeCases[0];
        this.game.selectCase(firstOpen.id);
      }
      this.activeTab = tab;
      this.el.wsModal.classList.remove('hidden');
      this.renderWorkstation();
    }

    closeWorkstation() {
      this.el.wsModal.classList.add('hidden');
    }

    isWorkstationOpen() {
      return !this.el.wsModal.classList.contains('hidden');
    }

    renderWorkstation() {
      document.querySelectorAll('.ws-tab').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.tab === this.activeTab);
      });
      document.getElementById('ws-pane-worklist').classList.toggle('hidden', this.activeTab !== 'worklist');
      document.getElementById('ws-pane-chart').classList.toggle('hidden', this.activeTab !== 'chart');
      document.getElementById('ws-pane-orders').classList.toggle('hidden', this.activeTab !== 'orders');

      this.renderStoryboard();
      if (this.activeTab === 'worklist') this.renderWorklistTab();
      if (this.activeTab === 'chart') this.renderChartTab();
      if (this.activeTab === 'orders') this.renderOrdersTab();
    }

    renderStoryboard() {
      const c = this.game.selectedCase;
      if (!c) {
        this.el.sbAvatar.textContent = '--';
        this.el.sbName.textContent = 'No Patient Open';
        this.el.sbDemo.textContent = 'Select from Patient List';
        this.el.sbBedsideStatus.textContent = '—';
        this.el.sbFlags.innerHTML = '';
        return;
      }

      const parts = c.patient.split(' ');
      this.el.sbAvatar.textContent = `${parts[0][0] || ''}${(parts[1] || 'X')[0] || ''}`.toUpperCase();
      this.el.sbName.textContent = c.patient;
      this.el.sbDemo.textContent = c.room;

      const allergyColor = c.chart.allergies.includes('Contrast') || c.chart.allergies.includes('Anaphylaxis') ? '#b71c1c' : '#0f2b40';
      this.el.sbFacts.innerHTML = `
        <div class="sb-fact"><span class="k">MRN:</span> <span class="v">${c.chart.mrn}</span></div>
        <div class="sb-fact"><span class="k">Code:</span> <span class="v">${c.chart.codeStatus}</span></div>
        <div class="sb-fact"><span class="k">Allergies:</span> <span class="v" style="color:${allergyColor}">${c.chart.allergies}</span></div>
      `;

      const isTut = Boolean(c.isTutorial);
      if (c._bedsideExamined) {
        this.el.sbBedsideStatus.style.color = '#047857';
        this.el.sbBedsideStatus.style.background = '#dff4ec';
        this.el.sbBedsideStatus.textContent = '✓ Examined at bedside';
      } else {
        this.el.sbBedsideStatus.style.color = isTut && c.needsBedsideFirst ? '#b45309' : '#3c5d75';
        this.el.sbBedsideStatus.style.background = '#ffffff';
        this.el.sbBedsideStatus.textContent = isTut && c.needsBedsideFirst
          ? '⚠ Bedside exam needed (exit room [E])'
          : 'No bedside exam documented';
      }

      const flags = [];
      c.chart.labs.forEach((l) => {
        if (l.flag === 'high' || l.flag === 'low') flags.push(`! ${l.name}: ${l.val}`);
      });
      if (c.chart.ecg) flags.push('! ECG / Tele Attached');
      this.el.sbFlags.innerHTML = flags.slice(0, 4).map((f) => `<div class="sb-flag-item">${f}</div>`).join('');
    }

    renderWorklistTab() {
      const g = this.game;
      this.el.worklistTbody.innerHTML = '';

      g.activeCases.forEach((c) => {
        const tr = document.createElement('tr');
        const isSelected = g.selectedCase && g.selectedCase.id === c.id;
        const bothDone = c._resolved && c._pageReplied;
        const statusText = bothDone
          ? '✓ Done'
          : c._resolved
            ? 'Reply Needed'
            : c._pageReplied
              ? 'Orders Needed'
              : 'Open';
        tr.className = `${isSelected ? 'selected' : ''} ${bothDone ? 'resolved' : ''}`;
        const prioClass = c.priority === 'STAT' ? 'stat' : c.priority === 'URGENT' ? 'urgent' : 'priority';
        tr.innerHTML = `
          <td><span class="prio-badge ${prioClass}">${c.priority}</span></td>
          <td><strong>${c.patient}</strong></td>
          <td>${c.room}</td>
          <td>${c.issueShort}</td>
          <td>${c.arrivalTime}</td>
          <td style="font-weight:700; color:${c._bedsideExamined ? '#047857' : c.isTutorial && c.needsBedsideFirst ? '#b45309' : '#64748b'}">
            ${c._bedsideExamined ? '✓ Examined' : c.isTutorial && c.needsBedsideFirst ? 'Need Exam' : '—'}
          </td>
          <td><span class="status-pill ${bothDone ? 'done' : 'open'}">${statusText}</span></td>
        `;
        tr.addEventListener('click', () => {
          window.NightAudio.playClick();
          g.selectCase(c.id);
          this.renderStoryboard();
          this.renderWorklistTab();
        });
        tr.addEventListener('dblclick', () => {
          g.selectCase(c.id);
          this.openWorkstation('chart', c.id);
        });
        this.el.worklistTbody.appendChild(tr);
      });

      if (g.selectedCase) {
        this.el.btnOpenSelectedChart.disabled = false;
        this.el.worklistFooterSummary.textContent = `${g.selectedCase.patient} · ${g.selectedCase.issueShort} (${g.selectedCase.sender})`;
      } else {
        this.el.btnOpenSelectedChart.disabled = true;
        this.el.worklistFooterSummary.textContent = 'Select a patient from your cross-cover list.';
      }
    }

    renderChartTab() {
      const c = this.game.selectedCase;
      if (!c) {
        this.el.chartContent.innerHTML = '<div class="epoch-card"><div class="epoch-card-body">Select a patient from Tab 1 (Patient List).</div></div>';
        return;
      }

      if (!c._chartInspected) {
        c._chartInspected = true;
        this.updateHUD();
      }

      const isTut = Boolean(c.isTutorial);
      const hintEl = document.getElementById('chart-footer-hint');
      if (hintEl) {
        hintEl.textContent = isTut
          ? 'Tutorial: Review Vital Signs, Labs, MAR, and Telemetry. Order a formal 12-Lead EKG in Tab 3 before calling or deferring Cardiology.'
          : '';
      }

      this.el.chartContent.innerHTML = `
        <div class="epoch-card">
          <div class="epoch-card-head green">
            <span>Vital Signs &amp; Handoff</span>
            <span>${c.arrivalTime}</span>
          </div>
          <div class="epoch-card-body">
            <div class="epoch-vitals-row" style="margin-bottom:10px;">
              ${c.chart.vitals.map((v) => `<div class="epoch-vital ${v.abnormal ? 'abnormal' : ''}">${v.label}: ${v.val}${v.abnormal ? ' !' : ''}</div>`).join('')}
            </div>
            <div><strong>Sign-Out:</strong> ${c.chart.signout}</div>
          </div>
        </div>

        <div class="epoch-card">
          <div class="epoch-card-head purple">
            <span>Selected Labs &amp; Pending</span>
            <span>Last 24h</span>
          </div>
          <div class="epoch-card-body">
            <div class="epoch-labs-list">
              ${c.chart.labs
                .map(
                  (l) => `
                <div class="epoch-lab ${l.flag}">
                  <div style="font-size:11px; color:#456277;">${l.name}</div>
                  <div class="val">${l.val}${l.flag === 'high' || l.flag === 'low' ? ' !' : ''}</div>
                  <div style="font-size:10.5px; color:#647d8f;">Ref: ${l.ref}</div>
                </div>`
                )
                .join('')}
            </div>
          </div>
        </div>

        <div class="epoch-card">
          <div class="epoch-card-head pink">
            <span>Medications &amp; MAR</span>
            <span>Active</span>
          </div>
          <div class="epoch-card-body">
            <ul style="padding-left:18px; display:flex; flex-direction:column; gap:5px;">
              ${c.chart.meds.map((m) => `<li>${m}</li>`).join('')}
            </ul>
          </div>
        </div>

        <div class="epoch-card">
          <div class="epoch-card-head blue">
            <span>Clinical Notes &amp; Bedside Exam</span>
            <span>${c._bedsideExamined ? 'Examined ✓' : 'Not Examined'}</span>
          </div>
          <div class="epoch-card-body">
            ${c.chart.notes.map((n) => `<p style="margin-bottom:6px;">${n}</p>`).join('')}
            ${
              c._bedsideExamined
                ? `<p style="margin-top:8px; padding:8px; background:#dff4ec; border-radius:4px; color:#0e5a40;"><strong>Your Bedside Exam${c._bedsideExamTime ? ` (${c._bedsideExamTime})` : ''}:</strong> ${c.bedsideExam.summary}</p>`
                : isTut
                  ? `<p style="margin-top:8px; color:#b45309; font-weight:700;">No intern bedside exam documented yet. Stand up (Esc) and exit through the call room door [E] to examine the patient.</p>`
                  : `<p style="margin-top:8px; color:#647d8f;">No intern bedside exam documented.</p>`
            }
          </div>
        </div>

        ${
          c.chart.ecg
            ? `<div class="epoch-card full-span">
                 <div class="epoch-card-head purple">
                   <span>${c.chart.ecg.confirmed12Lead === false ? 'Single-Lead Telemetry (Screening Only)' : 'Formal 12-Lead EKG'}</span>
                   <span>${c.chart.ecg.confirmed12Lead === false ? 'No 12-Lead on File' : 'Resulted ✓'}</span>
                 </div>
                 <div class="epoch-card-body">
                   ${
                     c.chart.ecg.confirmed12Lead === false
                       ? `<p style="font-weight:700; color:#92400e; background:#fef3c7; padding:8px; border-radius:4px; margin-bottom:6px;">${c.chart.ecg.teleCaption}</p>
                          ${isTut ? '<p style="font-size:12px; color:#476880;">Tutorial Hint: Go to Tab 3 (Orders) to order a <strong>STAT 12-Lead EKG</strong> if you need to diagnose arrhythmias, QTc, or ischemic/electrolyte changes.</p>' : ''}`
                       : `<div class="ecg-canvas-box"><canvas id="ecg-strip-canvas" width="760" height="115"></canvas></div>
                          <p style="margin-top:6px; font-weight:700;">${c.chart.ecg.caption}</p>`
                   }
                 </div>
               </div>`
            : ''
        }
        ${
          c._workupResults && c._workupResults.length > 0
            ? `<div class="epoch-card full-span">
                 <div class="epoch-card-head green"><span>Completed Diagnostic Workup</span><span>${c._workupResults.length} Result(s)</span></div>
                 <div class="epoch-card-body">
                   ${c._workupResults.map((res) => `<p style="margin-bottom:5px; font-weight:700; color:#0e5a40;">✓ ${res}</p>`).join('')}
                 </div>
               </div>`
            : ''
        }
      `;

      if (c.chart.ecg && c.chart.ecg.confirmed12Lead !== false) {
        this.drawECGStrip(c.chart.ecg.mode);
      }
    }

    drawECGStrip(mode) {
      const canvas = document.getElementById('ecg-strip-canvas');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const w = canvas.width;
      const h = canvas.height;

      ctx.fillStyle = '#06110d';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(95, 214, 165, 0.12)';
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 20) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += 20) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      ctx.strokeStyle = '#5fd6a5';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      const base = h * 0.62;
      const cycle = mode === 'sinus_tach' ? 115 : mode === 'hyperkalemia' ? 190 : 155;

      for (let x = 0; x < w; x++) {
        const t = (x % cycle) / cycle;
        let dy = 0;
        if (t > 0.1 && t < 0.2) {
          dy = -Math.sin(((t - 0.1) / 0.1) * Math.PI) * (mode === 'hyperkalemia' ? 3 : 8);
        }
        const qrsWidth = mode === 'hyperkalemia' ? 0.08 : 0.045;
        if (t >= 0.26 && t < 0.26 + qrsWidth) {
          const qt = (t - 0.26) / qrsWidth;
          if (qt < 0.2) dy = 8;
          else if (qt < 0.55) dy = -44;
          else dy = 12;
        }
        const tStart = mode === 'prolonged_qt' ? 0.44 : 0.36;
        const tLen = mode === 'prolonged_qt' ? 0.22 : 0.16;
        if (t >= tStart && t < tStart + tLen) {
          const tt = (t - tStart) / tLen;
          const amp = mode === 'hyperkalemia' ? 36 : mode === 'lv_strain' ? -11 : 15;
          dy = -Math.pow(Math.sin(tt * Math.PI), mode === 'hyperkalemia' ? 2 : 1) * amp;
        }
        if (x === 0) ctx.moveTo(x, base + dy);
        else ctx.lineTo(x, base + dy);
      }
      ctx.stroke();
    }

    renderOrdersTab() {
      const c = this.game.selectedCase;
      if (!c) {
        this.el.ordersContainer.innerHTML = '<p style="color:#46667d;">Select a patient from Tab 1 first.</p>';
        return;
      }

      const replyStripHtml = c._pageReplied
        ? `<div class="orders-reply-strip done">✓ Replied to <strong>${c.sender}</strong> on Haikoo.</div>`
        : `<div class="orders-reply-strip">
             <span>💬 <strong>${c.sender}</strong> is waiting on a reply.</span>
             <button class="epoch-btn-secondary" id="btn-orders-reply-phone">Reply on Haikoo (F)</button>
           </div>`;

      const bindReplyStrip = () => {
        const replyBtn = document.getElementById('btn-orders-reply-phone');
        if (replyBtn) {
          replyBtn.addEventListener('click', () => {
            this.selectedReplyId = null;
            this.togglePhone(true, c.id);
          });
        }
      };

      if (c._resolved) {
        const badgeColor = c._orderQuality === 'good' ? '#047857' : c._orderQuality === 'mixed' ? '#b45309' : '#b71c1c';
        const borderColor = c._orderQuality === 'good' ? '#10b981' : c._orderQuality === 'mixed' ? '#f59e0b' : '#ef4444';
        const bgColor = c._orderQuality === 'good' ? '#ecfdf5' : c._orderQuality === 'mixed' ? '#fffbeb' : '#fef2f2';
        this.el.ordersContainer.innerHTML = `
          <div class="order-choice selected" style="border-color:${borderColor}; background:${bgColor}; cursor:default;">
            <div class="order-radio" style="border-color:${badgeColor}; background:${badgeColor};"></div>
            <div style="flex:1;">
              <div style="display:flex; justify-content:space-between; gap:8px; align-items:center;">
                <div class="order-choice-title">${c._chosenOrderTitle}</div>
                <span style="font-size:11.5px; font-weight:800; color:${badgeColor};">✓ signed</span>
              </div>
            </div>
          </div>
          <div class="epoch-card" style="border-color:${borderColor};">
            <div class="epoch-card-head ${c._orderQuality === 'good' ? 'green' : 'pink'}">
              <span>${c._orderQuality === 'good' ? 'SUPPORTED BY CLINICAL DATA' : 'ATTENDING REVIEW'}</span>
            </div>
            <div class="epoch-card-body">
              <p style="margin-bottom:8px;">${c._chosenFeedback}</p>
              <p style="color:#92400e; background:#fef3c7; padding:8px; border-radius:4px;"><strong>Pearl:</strong> ${c.teachingPearl}</p>
            </div>
          </div>
          ${replyStripHtml}
        `;
        bindReplyStrip();
        return;
      }

      const isTut = Boolean(c.isTutorial);
      const selectedOpt = c.orderPlan.options.find((o) => o.id === this.selectedOrderId) || null;
      const needsInd = selectedOpt && selectedOpt.needsIndication && c.orderPlan.indications.length > 0;
      const workups = c.orderPlan.workupOrders || [];

      this.el.ordersContainer.innerHTML = `
        <div class="order-request-banner">
          <div class="label">Incoming Request (${c.sender})</div>
          <div>${c.pagerThread.initialMessages[0].text}</div>
        </div>
        ${workups.length > 0 ? `<div class="workup-section" id="workup-section"><div style="font-size:13.5px; font-weight:800; color:#155680; margin-bottom:6px;">${isTut ? 'Step 1 · Sequential Diagnostic Workup (Notifies when resulted)' : 'Diagnostic Orders'}</div><div class="workup-list" id="workup-list"></div></div>` : ''}
        <div style="font-size:15px; font-weight:800; color:#133b56;">${isTut && workups.length > 0 ? 'Step 2 · ' : ''}${c.orderPlan.prompt}</div>
        <div class="order-options-list" id="order-options-list"></div>
        ${needsInd ? `<div class="indication-box" id="indication-box"><label>Enter / Select Clinical Indication for Order:</label><div class="indication-chips" id="indication-chips"></div></div>` : ''}
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-top:4px;">
          <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
            <button class="epoch-btn-primary" id="btn-sign-order" ${!selectedOpt || (needsInd && !this.selectedIndicationId) ? 'disabled' : ''}>
              Sign &amp; Execute Orders
            </button>
            <span style="font-size:12px; color:#476880;">${selectedOpt ? (needsInd && !this.selectedIndicationId ? 'Select a clinical indication above.' : 'Ready to sign.') : 'Choose the plan the patient data supports.'}</span>
          </div>
          <button class="epoch-btn-secondary" id="btn-orders-back-chart">← Back to Summary</button>
        </div>
        ${replyStripHtml}
      `;
      bindReplyStrip();

      if (workups.length > 0) {
        const wuList = document.getElementById('workup-list');
        workups.forEach((wu) => {
          const st = (c._workupStates && c._workupStates[wu.id]) || { status: 'idle', remaining: wu.durationSec };
          const btn = document.createElement('button');
          btn.className = `workup-btn ${st.status}`;
          btn.disabled = st.status !== 'idle';
          let statusLabel = `Place Order (~${wu.durationSec}s)`;
          if (st.status === 'pending') statusLabel = `⏳ Running (${Math.ceil(st.remaining)}s)...`;
          if (st.status === 'done') statusLabel = `✓ Resulted: ${wu.resultText}`;
          btn.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
              <strong>${wu.title}</strong>
              <span class="wu-status-tag ${st.status}">${statusLabel}</span>
            </div>
            ${isTut ? `<div style="font-size:11.5px; color:#456277; margin-top:3px;">${wu.desc}</div>` : ''}
          `;
          btn.addEventListener('click', () => {
            this.game.orderWorkup(c, wu);
            this.renderOrdersTab();
          });
          wuList.appendChild(btn);
        });
      }

      const listEl = document.getElementById('order-options-list');
      c.orderPlan.options.forEach((opt) => {
        if (c._isAhaCase && !c._ahaOrderRevealed && opt.quality === 'good' && !opt.alwaysVisible) return;
        const lockedByBedside = isTut && opt.requiresBedside && !c._bedsideExamined;
        const lockedByWorkup = isTut && opt.requiresWorkupId && !(c._workupStates && c._workupStates[opt.requiresWorkupId] && c._workupStates[opt.requiresWorkupId].status === 'done');
        const btn = document.createElement('button');
        btn.className = `order-choice ${this.selectedOrderId === opt.id ? 'selected' : ''} ${opt._justRevealedAha ? 'aha-revealed' : ''}`;
        btn.disabled = lockedByBedside || lockedByWorkup;
        let lockHtml = '';
        if (lockedByWorkup) {
          const wuObj = workups.find((w) => w.id === opt.requiresWorkupId);
          lockHtml += `<div style="font-size:11.5px; color:#155680; font-weight:700; margin-top:4px;">🔒 Tutorial: Order &amp; await ${wuObj ? wuObj.title : 'diagnostic workup'} result first.</div>`;
        }
        if (lockedByBedside) {
          lockHtml += `<div style="font-size:11.5px; color:#b45309; font-weight:700; margin-top:4px;">🔒 Tutorial: Leave call room through the door [E] and examine ${c.patient.split(' ')[0]} at bedside first.</div>`;
        }
        btn.innerHTML = `
          <div class="order-radio"></div>
          <div>
            <div class="order-choice-title">${opt._justRevealedAha ? '<span class="aha-tag">💡 Recall</span>' : ''}${opt.title}</div>
            ${isTut ? `<div class="order-choice-desc">${opt.desc}</div>` : ''}
            ${lockHtml}
          </div>
        `;
        btn.addEventListener('click', () => {
          window.NightAudio.playClick();
          this.selectedOrderId = opt.id;
          this.selectedIndicationId = null;
          this.renderOrdersTab();
        });
        listEl.appendChild(btn);
      });

      if (needsInd) {
        const chipsEl = document.getElementById('indication-chips');
        c.orderPlan.indications.forEach((ind) => {
          if (!c._chartInspected && (ind.quality !== 'bad' || ind.requiresChart)) return;
          const chip = document.createElement('button');
          chip.className = `indication-chip ${this.selectedIndicationId === ind.id ? 'selected' : ''}`;
          chip.textContent = ind.text;
          chip.addEventListener('click', () => {
            window.NightAudio.playClick();
            this.selectedIndicationId = ind.id;
            this.renderOrdersTab();
          });
          chipsEl.appendChild(chip);
        });
      }

      document.getElementById('btn-orders-back-chart').addEventListener('click', () => {
        this.openWorkstation('chart', c.id);
      });

      document.getElementById('btn-sign-order').addEventListener('click', () => {
        this.game.commitOrderPlan(c, selectedOpt, this.selectedIndicationId);
        this.selectedOrderId = null;
        this.selectedIndicationId = null;
        this.renderOrdersTab();
      });
    }

    openBedsideCorridor() {
      this.closeWorkstation();
      if (this.phoneRaised) this.togglePhone(false);
      this.el.bedsideExamView.classList.add('hidden');
      this.el.bedsideRoomList.classList.remove('hidden');
      this.el.bedsideRoomList.innerHTML = '';

      this.game.activeCases.forEach((c) => {
        const btn = document.createElement('button');
        btn.className = `bedside-room-btn ${c._bedsideExamined ? 'done' : ''}`;
        const badgeText = c._bedsideExamined
          ? '✓ EXAMINED'
          : c.isEdConsult
            ? '🚑 ED ADMIT CONSULT'
            : c.isTutorial && c.needsBedsideFirst
              ? '⚠ NEEDS BEDSIDE EXAM'
              : 'FLOOR PATIENT';
        const badgeColor = c._bedsideExamined
          ? 'var(--emerald)'
          : c.isEdConsult
            ? '#38bdf8'
            : c.isTutorial && c.needsBedsideFirst
              ? 'var(--amber)'
              : 'var(--text-secondary)';
        btn.innerHTML = `
          <div style="font-size:11px; color:${badgeColor}; font-weight:800; margin-bottom:4px;">
            ${badgeText}
          </div>
          <div style="font-size:14.5px; font-weight:800; margin-bottom:3px;">${c.room.split('·')[0].trim()} · ${c.patient}</div>
          <div style="font-size:12px; color:var(--text-secondary);">${c.issueShort}</div>
        `;
        btn.addEventListener('click', () => this.performBedsideExam(c));
        this.el.bedsideRoomList.appendChild(btn);
      });

      this.el.bedsideModal.classList.remove('hidden');
    }

    performBedsideExam(c) {
      this.game.completeBedsideExam(c);
      this.el.bedsideRoomList.classList.add('hidden');
      this.el.bedsideExamView.classList.remove('hidden');
      this.el.bedsideExamView.innerHTML = `
        <div style="font-size:11px; font-weight:800; color:var(--emerald); letter-spacing:0.08em; margin-bottom:6px;">
          AT BEDSIDE · ${c.room} · ${c.patient} (+6 min)
        </div>
        <p style="font-size:14px; line-height:1.55; margin-bottom:12px;">${c.bedsideExam.summary}</p>
        <div style="font-size:12px; color:var(--amber); font-weight:700;">
          ✓ Physical exam documented in Epoch Summary &amp; Haikoo replies unlocked!
        </div>
      `;
    }

    showKnockModal(caseObj) {
      const kd = caseObj.knockData;
      this.el.knockSpeakerRole.textContent = kd.role;
      this.el.knockSpeakerName.textContent = kd.speaker;
      this.el.knockDialogue.textContent = kd.dialogue;
      this.el.knockChoices.innerHTML = '';

      kd.choices.forEach((ch) => {
        const btn = document.createElement('button');
        btn.className = 'knock-choice-btn';
        btn.textContent = ch.label;
        btn.addEventListener('click', () => {
          this.el.knockModal.classList.add('hidden');
          this.game.resolveKnock(caseObj, ch);
        });
        this.el.knockChoices.appendChild(btn);
      });

      this.el.knockModal.classList.remove('hidden');
    }

    renderLog() {
      this.el.logEntries.innerHTML = '';
      if (this.game.logs.length === 0) {
        this.el.logEntries.innerHTML = '<p style="color:var(--text-muted);">No clinical actions logged yet.</p>';
        return;
      }
      this.game.logs
        .slice()
        .reverse()
        .forEach((entry) => {
          const div = document.createElement('div');
          div.className = 'log-entry';
          div.innerHTML = `
            <div class="log-entry-head">
              <span>${entry.time} · ${entry.patient}</span>
              <span style="color:${entry.good ? 'var(--emerald)' : 'var(--amber)'}">${entry.tag}</span>
            </div>
            <div class="log-entry-body">${entry.text}</div>
          `;
          this.el.logEntries.appendChild(div);
        });
    }

    // Works out what to show for one case at the end of the shift:
    // what happened to the patient, and why.
    getCaseReview(c) {
      // If steps were skipped, don't praise the player for doing them
      const why = c._skippedSteps
        ? `Right plan, but you signed it without ${c._skippedSteps} first. It worked out this time.`
        : (c._chosenFeedback || '').replace(/^Attending Note:\s*/, '');
      const goodOrders = c._orderQuality === 'good';

      // Right orders, but the message sent to the team caused harm first
      if (goodOrders && c._pageOutcome === 'bad') {
        return {
          happened: c._replyResponse,
          why: 'Your signed orders were right, but your Haikoo reply told the team to do something else.'
        };
      }

      return {
        happened: c._patientOutcome || '',
        why,
        replyNote: c._pageOutcome && c._pageOutcome !== 'good' ? c._replyNote : ''
      };
    }

    showDebrief() {
      const g = this.game;
      const total = g.activeCases.length;
      const goodCount = g.activeCases.filter((c) => c._orderQuality === 'good' && c._pageOutcome !== 'bad').length;
      const cScore = Math.round(g.clinicalScore);
      const tScore = Math.round(g.tensionScore);

      this.el.debriefScores.innerHTML = `
        <div class="score-tile">
          <div class="score-tile-val">${cScore}</div>
          <div class="score-tile-lbl">Clinical Judgment</div>
        </div>
        <div class="score-tile">
          <div class="score-tile-val" style="color:${tScore < 40 ? 'var(--emerald)' : 'var(--amber)'}">${tScore}</div>
          <div class="score-tile-lbl">Team Tension</div>
        </div>
        <div class="score-tile">
          <div class="score-tile-val">${goodCount}/${total}</div>
          <div class="score-tile-lbl">Safe &amp; Optimal Calls</div>
        </div>
      `;

      let verdict = 'Solid night float performance! You checked Epoch, examined patients at bedside, pushed back with data, and managed your fatigue.';
      if (cScore < 65) {
        verdict = 'Tough overnight shift. Several premature or unsafe requests slipped through—always verify Epoch labs, vitals, and bedside exam before signing.';
      } else if (tScore > 55) {
        verdict = 'Good clinical instincts, though friction with nursing and seniors ran high. Lead with shared patient safety goals.';
      }
      const reviewFirst = g.getHarmedCases()
        .map((c) => c.patient.replace(/\s*\(.*\)/, ''));
      if (reviewFirst.length > 0 && cScore >= 65 && tScore <= 55) {
        verdict = 'You made good calls tonight, but not on every patient.';
      }
      if (reviewFirst.length > 0) {
        verdict += ` Review first: ${reviewFirst.join(', ')}.`;
        verdict += ` After those calls, the most you could score for Clinical Judgment was ${g.getClinicalCap()}.`;
      }
      this.el.debriefSummary.textContent = verdict;

      this.el.debriefCases.innerHTML = '';
      g.activeCases.forEach((c) => {
        const cls = c._orderQuality === 'good' && c._pageOutcome !== 'bad' ? 'good' : c._orderQuality === 'bad' || c._pageOutcome === 'bad' ? 'bad' : 'mixed';
        const review = this.getCaseReview(c);
        const card = document.createElement('div');
        card.className = `debrief-case-card ${cls}`;
        card.innerHTML = `
          <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
            <strong>${c.patient} — ${c.issueShort}</strong>
            <span style="font-size:12px; color:var(--text-muted);">${c.sender}</span>
          </div>
          <div style="font-size:12.5px; color:var(--text-secondary); margin-bottom:6px;">
            Your plan: ${c._chosenOrderTitle || 'Unresolved'}
          </div>
          <div class="debrief-line"><strong>What happened:</strong> ${review.happened}</div>
          <div class="debrief-line"><strong>Why:</strong> ${review.why}</div>
          ${review.replyNote ? `<div class="debrief-line"><strong>Your reply:</strong> ${review.replyNote}</div>` : ''}
          <div style="font-size:12.5px; color:var(--amber);">
            <strong>Pearl:</strong> ${c.teachingPearl}
          </div>
        `;
        this.el.debriefCases.appendChild(card);
      });

      this.el.debriefModal.classList.remove('hidden');
    }
  }

  window.UIManager = UIManager;
})();

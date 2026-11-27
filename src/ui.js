import { formatClock, formatDuration, formatHumanityPercent, formatNumber } from './format.js';

const ICONS = {
  megaphone:
    '<path d="M3 11v2a2 2 0 0 0 2 2h2l3 4h2l-1.5-4H13l6 3V6l-6 3H5a2 2 0 0 0-2 2Z" fill="currentColor"/>',
  expand:
    '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5M9 9 4 4M15 9l5-5M9 15l-5 5M15 15l5 5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
  zap: '<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" fill="currentColor"/>',
  droplet:
    '<path d="M12 2.5C12 2.5 5.5 10 5.5 14.5a6.5 6.5 0 0 0 13 0C18.5 10 12 2.5 12 2.5Z" fill="currentColor"/>',
  chevrons:
    '<path d="m7 17 5-5-5-5M13 17l5-5-5-5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
  ticket:
    '<path d="M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4V7Zm5 3v4m6-4v4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>',
  star: '<path d="m12 2.5 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.3 6.2 20.4l1.1-6.5L2.6 9.3l6.5-.9L12 2.5Z" fill="currentColor"/>',
  crown:
    '<path d="M3 18h18l-1.5-10-4.5 4-3-6-3 6-4.5-4L3 18Zm0 2h18" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>',
  stamp:
    '<path d="M9 5a3 3 0 1 1 6 0c0 2-1.2 3.2-1.2 5H10.2C10.2 8.2 9 7 9 5Zm-4 7h14v4H5v-4Zm-1 6h16v2H4v-2Z" fill="currentColor"/>',
  bell: '<path d="M18 16H6l1.4-2.3A6 6 0 0 0 8 11V9a4 4 0 1 1 8 0v2c0 .9.2 1.8.6 2.7L18 16Zm-8 2a2 2 0 0 0 4 0" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
  disc: '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="12" cy="12" r="2.6" fill="currentColor"/>',
  users:
    '<path d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19M10 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm10 8v-1.5a3 3 0 0 0-2-2.83M15.5 4.2a3.5 3.5 0 0 1 0 6.6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  pause:
    '<rect x="7" y="5" width="3.5" height="14" rx="1" fill="currentColor"/><rect x="13.5" y="5" width="3.5" height="14" rx="1" fill="currentColor"/>',
  flame:
    '<path d="M12.5 2.5c.8 3.6-2.5 5.4-2.5 8.5a2 2 0 0 0 4 0c0-1.3-.4-2.3-.4-2.3 2.5 1.3 4.4 4 4.4 7a6 6 0 1 1-12 0c0-4.7 3.8-8.7 6.5-13.2Z" fill="currentColor"/>',
  vortex:
    '<path d="M12 12a2 2 0 1 0-2-2 4 4 0 0 0 4 4 6 6 0 0 0 6-6 8 8 0 0 0-8-8" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" transform="translate(0 2)"/>',
  bus: '<rect x="4" y="5" width="16" height="12" rx="2.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M4 12h16M7.5 17v2m9-2v2" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  maximize:
    '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
  globe:
    '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2.1"/><path d="M3.8 12h16.4M12 3.5c2.6 2.7 2.6 14.3 0 17M12 3.5c-2.6 2.7-2.6 14.3 0 17" fill="none" stroke="currentColor" stroke-width="1.8"/>',
  check:
    '<path d="m5 12.5 4.5 4.5L19 7" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>',
  seal: '<circle cx="12" cy="12" r="7.5" fill="none" stroke="currentColor" stroke-width="2.6"/><circle cx="12" cy="12" r="3" fill="currentColor"/>',
  truck:
    '<path d="M3 7h11v9H3V7Zm11 3h4l3 3v3h-7v-6Z" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"/><circle cx="7" cy="18" r="1.7" fill="currentColor"/><circle cx="17.5" cy="18" r="1.7" fill="currentColor"/>',
  shield:
    '<path d="M12 3 5 6v5.5c0 4.5 3 8.5 7 9.5 4-1 7-5 7-9.5V6l-7-3Zm0 5v4m0 3.2h.01" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
  nova:
    '<circle cx="12" cy="12" r="4" fill="currentColor"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M4.9 4.9l2.2 2.2m9.8 9.8 2.2 2.2m0-14.2-2.2 2.2m-9.8 9.8-2.2 2.2" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/>',
  refresh:
    '<path d="M12 4a8 8 0 1 0 7.75 10M19.75 4v5h-5" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>',
  soundOn:
    '<path d="M5 10v4h3.5l4.5 4V6L8.5 10H5Z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  soundOff:
    '<path d="M5 10v4h3.5l4.5 4V6L8.5 10H5Z" fill="currentColor"/><path d="m16.5 9.5 4 5m0-5-4 5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  book:
    '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M4 4.5A2.5 2.5 0 0 1 6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15Z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
  sparkle:
    '<path d="M12 2.5 14.3 9l6.7 2.5-6.7 2.5L12 20.5 9.7 14 3 11.5 9.7 9 12 2.5Zm6.5 13 1 2.2 2.2 1-2.2 1-1 2.3-1-2.3-2.2-1 2.2-1 1-2.2Z" fill="currentColor"/>',
  rocket:
    '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09ZM12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2Z" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/><circle cx="16.5" cy="7.5" r="1.2" fill="currentColor"/>'
};

const RARITY_LABELS = {
  common: 'Décret standard',
  rare: 'Décret rare',
  ministerial: 'Décret ministériel'
};

function renderIconSvg(name, className = '') {
  const path = ICONS[name] || ICONS.disc;
  return `<svg viewBox="0 0 24 24" class="${className}" aria-hidden="true">${path}</svg>`;
}

function renderRosetteSvg(className = 'seal-rosette-sm') {
  return `<svg class="${className}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="currentColor"/><circle cx="12" cy="12" r="6" fill="none" stroke="#fff" stroke-width="1.6" stroke-dasharray="2 1.8"/><circle cx="12" cy="12" r="3" fill="#e11d48"/></svg>`;
}

/**
 * Controls HUD, Posture switcher, persistent Decree modals, Career analytics, and honest JSON I/O.
 */
export class UIController {
  constructor(stateManager, simulation, soundEngine) {
    this.sm = stateManager;
    this.sim = simulation;
    this.sound = soundEngine;

    this.dockItems = new Map();
    this.hoveredUpgradeId = null;
    this.infoMode = false;
    this.careerTab = 'stats';
    this.holdRepeatTimer = null;
    this.holdRepeatInterval = null;
    this.toastTimeout = null;
    this.eraBannerTimeout = null;
    this.lastGainedSeals = 0;
    this.pendingOfflineVictory = false;

    this.cacheDom();
    this.buildDock();
    this.bindEvents();
    this.syncSettingsUI();
    this.updateHUD();
  }

  cacheDom() {
    this.el = {
      gameShell: document.getElementById('game-shell'),
      feverVignette: document.getElementById('fever-vignette'),
      eraPromoBanner: document.getElementById('era-promo-banner'),
      eraPromoTitle: document.getElementById('era-promo-title'),
      eraPromoSub: document.getElementById('era-promo-sub'),
      btnPause: document.getElementById('btn-pause'),
      btnSound: document.getElementById('btn-sound'),
      iconSound: document.getElementById('icon-sound'),
      btnCareer: document.getElementById('btn-career'),
      careerDot: document.getElementById('career-dot'),
      btnPosture: document.getElementById('btn-posture'),
      postureLabel: document.getElementById('posture-label'),
      posturePopover: document.getElementById('posture-popover'),
      btnPostureClose: document.getElementById('btn-posture-close'),
      postureCards: document.getElementById('posture-cards'),
      btnAutobuy: document.getElementById('btn-autobuy'),
      btnSpeed: document.getElementById('btn-speed'),
      speedLabel: document.getElementById('speed-label'),
      eraStepper: document.getElementById('era-stepper'),
      infiniteSectorBar: document.getElementById('infinite-sector-bar'),
      sectorLabel: document.getElementById('sector-label'),
      sectorMutator: document.getElementById('sector-mutator'),
      sectorBonus: document.getElementById('sector-bonus'),
      sectorBarFill: document.getElementById('sector-bar-fill'),
      sectorProgress: document.getElementById('sector-progress'),
      tutorialCard: document.getElementById('tutorial-card'),
      tutorialStepBadge: document.getElementById('tutorial-step-badge'),
      btnTutorialSkip: document.getElementById('btn-tutorial-skip'),
      tutorialTitle: document.getElementById('tutorial-title'),
      tutorialDesc: document.getElementById('tutorial-desc'),
      tutorialDots: document.getElementById('tutorial-dots'),
      btnTutorialNext: document.getElementById('btn-tutorial-next'),
      btnReplayTutorial: document.getElementById('btn-replay-tutorial'),
      victoryMandates: document.getElementById('victory-mandates'),
      modalCheat: document.getElementById('modal-cheat'),
      btnCheatClose: document.getElementById('btn-cheat-close'),
      pauseHeading: document.getElementById('pause-heading'),
      btnCheatSpeed: document.getElementById('btn-cheat-speed'),
      btnCheatNofraud: document.getElementById('btn-cheat-nofraud'),
      eventCenter: document.getElementById('event-center'),
      toastBanner: document.getElementById('toast-banner'),
      jamBanner: document.getElementById('jam-banner'),
      jamHitsLeft: document.getElementById('jam-hits-left'),
      jamBarFill: document.getElementById('jam-bar-fill'),
      inspectorCard: document.getElementById('inspector-card'),
      inspectorTimer: document.getElementById('inspector-timer'),
      btnInspectorChallenge: document.getElementById('btn-inspector-challenge'),
      btnInspectorBribe: document.getElementById('btn-inspector-bribe'),
      challengeBanner: document.getElementById('challenge-banner'),
      challengeProgress: document.getElementById('challenge-progress'),
      challengeClock: document.getElementById('challenge-clock'),
      clauseBanner: document.getElementById('clause-banner'),
      clauseTitle: document.getElementById('clause-title'),
      clauseClock: document.getElementById('clause-clock'),
      clauseBarFill: document.getElementById('clause-bar-fill'),
      clauseProgress: document.getElementById('clause-progress'),
      toggleHaptics: document.getElementById('toggle-haptics'),
      hudCurrency: document.getElementById('hud-currency'),
      hudTps: document.getElementById('hud-tps'),
      hudRate: document.getElementById('hud-rate'),
      hudRunEntries: document.getElementById('hud-run-entries'),
      hudHumanity: document.getElementById('hud-humanity'),
      hudHumanityUnit: document.getElementById('hud-humanity-unit'),
      hudEraPill: document.getElementById('hud-era-pill'),
      hudGradeName: document.getElementById('hud-grade-name'),
      hudGradeNext: document.getElementById('hud-grade-next'),
      hudGradeFill: document.getElementById('hud-grade-fill'),
      buffPills: document.getElementById('buff-pills'),
      onboardingPill: document.getElementById('onboarding-pill'),
      dockStatusPill: document.getElementById('dock-status-pill'),
      btnReject: document.getElementById('btn-reject'),
      rejectBadge: document.getElementById('reject-badge'),
      btnNova: document.getElementById('btn-nova'),
      novaFill: document.getElementById('nova-fill'),
      novaLabel: document.getElementById('nova-label'),
      btnBuymode: document.getElementById('btn-buymode'),
      btnDockInfo: document.getElementById('btn-dock-info'),
      dockTooltip: document.getElementById('dock-tooltip'),
      tooltipTitle: document.getElementById('tooltip-title'),
      tooltipLevel: document.getElementById('tooltip-level'),
      tooltipDesc: document.getElementById('tooltip-desc'),
      tooltipCost: document.getElementById('tooltip-cost'),
      tooltipHint: document.getElementById('tooltip-hint'),
      dockLeft: document.getElementById('dock-left'),
      dockRight: document.getElementById('dock-right'),
      btnReform: document.getElementById('btn-reform'),
      reformRingFg: document.getElementById('reform-ring-fg'),
      reformSealsPreview: document.getElementById('reform-seals-preview'),
      modalDecrees: document.getElementById('modal-decrees'),
      decreesGrid: document.getElementById('decrees-grid'),
      btnDecreeReroll: document.getElementById('btn-decree-reroll'),
      btnDecreeContinue: document.getElementById('btn-decree-continue'),
      modalMinistry: document.getElementById('modal-ministry'),
      ministrySeals: document.getElementById('ministry-seals'),
      ministryGained: document.getElementById('ministry-gained'),
      ministrySummary: document.getElementById('ministry-summary'),
      ministryColumns: document.getElementById('ministry-columns'),
      signedDecreesList: document.getElementById('signed-decrees-list'),
      decreeChipPreview: document.getElementById('decree-chip-preview'),
      btnReopen: document.getElementById('btn-reopen'),
      modalCareer: document.getElementById('modal-career'),
      careerTabs: document.getElementById('career-tabs'),
      careerBody: document.getElementById('career-body'),
      btnCareerClose: document.getElementById('btn-career-close'),
      modalPause: document.getElementById('modal-pause'),
      btnPauseClose: document.getElementById('btn-pause-close'),
      btnResume: document.getElementById('btn-resume'),
      sliderSfx: document.getElementById('slider-sfx'),
      sliderMusic: document.getElementById('slider-music'),
      toggleReducedMotion: document.getElementById('toggle-reduced-motion'),
      btnExportSave: document.getElementById('btn-export-save'),
      btnImportSave: document.getElementById('btn-import-save'),
      btnHardReset: document.getElementById('btn-hard-reset'),
      resetConfirmBox: document.getElementById('reset-confirm-box'),
      btnConfirmReset: document.getElementById('btn-confirm-reset'),
      btnCancelReset: document.getElementById('btn-cancel-reset'),
      saveIoArea: document.getElementById('save-io-area'),
      saveExportRow: document.getElementById('save-export-row'),
      btnCopyExport: document.getElementById('btn-copy-export'),
      btnCloseExport: document.getElementById('btn-close-export'),
      saveImportRow: document.getElementById('save-import-row'),
      btnConfirmImport: document.getElementById('btn-confirm-import'),
      btnCancelImport: document.getElementById('btn-cancel-import'),
      modalOffline: document.getElementById('modal-offline'),
      offlineDuration: document.getElementById('offline-duration'),
      offlineCurrency: document.getElementById('offline-currency'),
      offlineEntries: document.getElementById('offline-entries'),
      btnClaimOffline: document.getElementById('btn-claim-offline'),
      modalVictory: document.getElementById('modal-victory'),
      victoryBadge: document.getElementById('victory-badge'),
      victoryHeading: document.getElementById('victory-heading'),
      victorySub: document.getElementById('victory-sub'),
      victoryStats: document.getElementById('victory-stats'),
      profileSwitcher: document.getElementById('profile-switcher'),
      btnVictoryContinue: document.getElementById('btn-victory-continue'),
      btnVictoryAscend: document.getElementById('btn-victory-ascend'),
      btnVictoryReplay: document.getElementById('btn-victory-replay'),
      btnSkipEnding: document.getElementById('btn-skip-ending'),
      hudPlaytime: document.getElementById('hud-playtime'),
      pausePlaytime: document.getElementById('pause-playtime'),
      dockWrapper: document.querySelector('.dock-wrapper'),
      hudSealsRow: document.getElementById('hud-seals-row'),
      hudSeals: document.getElementById('hud-seals'),
      jamBadge: document.getElementById('jam-badge-label') || document.getElementById('jam-badge'),
      jamTitle: document.getElementById('jam-title'),
      jamSub: document.getElementById('jam-sub'),
      ministryDoctrines: document.getElementById('ministry-doctrines')
    };
  }

  buildDock() {
    this.el.dockLeft.innerHTML = '';
    this.el.dockRight.innerHTML = '';

    for (const upg of this.sm.data.runUpgrades) {
      const item = document.createElement('div');
      item.className = 'dock-item';

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dock-btn unaffordable';
      btn.setAttribute('aria-label', `${upg.name} (touche ${upg.hotkey})`);
      btn.innerHTML = `
        ${renderIconSvg(upg.icon)}
        <span class="dock-hotkey">${upg.hotkey}</span>
        <span class="dock-lvl-badge hidden">0</span>
      `;

      const labelEl = document.createElement('span');
      labelEl.className = 'dock-short-label';
      labelEl.textContent = upg.shortLabel;

      const costEl = document.createElement('span');
      costEl.className = 'dock-cost unaffordable';
      costEl.textContent = formatNumber(upg.baseCost, true);

      btn.addEventListener('pointerenter', (ev) => {
        if ((ev.pointerType && ev.pointerType !== 'mouse') || window.innerWidth <= 720) {
          return;
        }
        this.hoveredUpgradeId = upg.id;
        this.updateTooltip();
      });
      btn.addEventListener('pointerleave', () => {
        if (!this.infoMode && this.hoveredUpgradeId === upg.id) {
          this.hoveredUpgradeId = null;
          this.updateTooltip();
        }
        this.stopHoldRepeat();
      });
      btn.addEventListener('pointerdown', (ev) => {
        ev.preventDefault();
        this.sound.unlock();
        if (this.infoMode) {
          this.hoveredUpgradeId = upg.id;
          this.updateTooltip();
          return;
        }
        if (ev.pointerType === 'mouse' && window.innerWidth > 720) {
          this.hoveredUpgradeId = upg.id;
        }
        this.tryBuyRunUpgrade(upg.id);
        this.startHoldRepeat(upg.id);
      });
      btn.addEventListener('pointerup', () => this.stopHoldRepeat());
      btn.addEventListener('pointercancel', () => this.stopHoldRepeat());

      item.append(btn, labelEl, costEl);
      const container = upg.side === 'left' ? this.el.dockLeft : this.el.dockRight;
      container.appendChild(item);

      this.dockItems.set(upg.id, {
        upg,
        btn,
        costEl,
        lvlBadge: btn.querySelector('.dock-lvl-badge')
      });
    }
  }

  startHoldRepeat(upgradeId) {
    this.stopHoldRepeat();
    if (!this.sm.getMetaLevel('validation_lot')) return;
    this.holdRepeatTimer = setTimeout(() => {
      this.holdRepeatInterval = setInterval(() => {
        if (!this.tryBuyRunUpgrade(upgradeId)) {
          this.stopHoldRepeat();
        }
      }, 75);
    }, 180);
  }

  stopHoldRepeat() {
    if (this.holdRepeatTimer) {
      clearTimeout(this.holdRepeatTimer);
      this.holdRepeatTimer = null;
    }
    if (this.holdRepeatInterval) {
      clearInterval(this.holdRepeatInterval);
      this.holdRepeatInterval = null;
    }
  }

  tryBuyRunUpgrade(id) {
    if (this.sm.buyRunUpgrade(id)) {
      this.sound.playBuy(this.sm.getRunLevel(id) % 8);
      this.updateHUD();
      this.updateTooltip();
      return true;
    }
    this.sound.playErrorTap();
    return false;
  }

  bindEvents() {
    this.el.btnSound.addEventListener('click', () => {
      this.sound.unlock();
      const isMuted = this.sm.state.settings.sfxVolume <= 0.01 && this.sm.state.settings.musicVolume <= 0.01;
      if (isMuted) {
        this.sm.state.settings.sfxVolume = 0.75;
        this.sm.state.settings.musicVolume = 0.45;
      } else {
        this.sm.state.settings.sfxVolume = 0;
        this.sm.state.settings.musicVolume = 0;
      }
      this.syncSettingsUI();
      this.sm.save();
    });

    this.el.btnPosture.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const open = this.el.posturePopover?.classList.contains('hidden');
      if (open) {
        this.renderPosturePopover();
        this.el.posturePopover.classList.remove('hidden');
      } else {
        this.closePosturePopover();
      }
    });
    this.el.btnPostureClose?.addEventListener('click', () => this.closePosturePopover());
    document.addEventListener('click', (ev) => {
      if (
        this.el.posturePopover &&
        !this.el.posturePopover.classList.contains('hidden') &&
        !this.el.posturePopover.contains(ev.target) &&
        !this.el.btnPosture.contains(ev.target)
      ) {
        this.closePosturePopover();
      }
    });
    this.el.btnAutobuy.addEventListener('click', () => this.toggleAutoBuy());
    this.el.btnSpeed?.addEventListener('click', () => this.cycleGameSpeed());
    this.el.btnReject.addEventListener('click', () => this.sim.triggerReject());
    this.el.btnNova.addEventListener('click', () => this.sim.triggerTampoNova());

    this.el.btnBuymode.addEventListener('click', () => this.cycleBuyMode());
    this.el.btnDockInfo.addEventListener('click', () => this.toggleInfoMode());

    this.el.btnTutorialSkip?.addEventListener('click', () => {
      this.sm.state.onboardingStep = 5;
      this.sm.save();
      this.updateHUD();
    });
    this.el.btnTutorialNext?.addEventListener('click', () => {
      this.sm.state.onboardingStep = 5;
      this.sm.save();
      this.updateHUD();
    });
    this.el.btnReplayTutorial?.addEventListener('click', () => {
      this.sm.state.onboardingStep = 0;
      this.sm.save();
      this.closePauseModal();
      this.updateHUD();
    });

    let pauseTapCount = 0;
    let pauseTapTimer = null;
    this.el.pauseHeading?.addEventListener('click', () => {
      pauseTapCount += 1;
      clearTimeout(pauseTapTimer);
      pauseTapTimer = setTimeout(() => {
        pauseTapCount = 0;
      }, 1400);
      if (pauseTapCount >= 5) {
        pauseTapCount = 0;
        this.closePauseModal();
        this.openCheatModal();
      }
    });
    this.el.btnCheatClose?.addEventListener('click', () => this.closeCheatModal());
    if (this.el.modalCheat) {
      for (const btn of this.el.modalCheat.querySelectorAll('[data-cheat]')) {
        btn.addEventListener('click', () => this.handleCheatAction(btn.dataset.cheat));
      }
    }

    this.el.btnReform.addEventListener('pointerenter', (ev) => {
      if ((ev.pointerType && ev.pointerType !== 'mouse') || window.innerWidth <= 720) {
        return;
      }
      this.hoveredUpgradeId = '__reform__';
      this.updateTooltip();
    });
    this.el.btnReform.addEventListener('pointerleave', () => {
      if (!this.infoMode && this.hoveredUpgradeId === '__reform__') {
        this.hoveredUpgradeId = null;
        this.updateTooltip();
      }
    });
    this.el.btnReform.addEventListener('click', () => {
      if (this.infoMode) {
        this.hoveredUpgradeId = '__reform__';
        this.updateTooltip();
        return;
      }
      if (this.sm.canReform()) {
        this.openDecreeModal();
      } else {
        this.sound.playErrorTap();
        const threshold = this.sm.getReformThreshold();
        this.showToast(`Atteignez ${formatNumber(threshold, true)} dossiers validés pour réformer.`);
      }
    });

    this.el.btnDecreeReroll.addEventListener('click', () => {
      if ((this.sm.state.pendingRerollsLeft || 0) > 0) {
        this.sm.rerollPendingDecrees();
        this.sound.playBuy(5);
        this.renderDecreeChoices();
      }
    });

    this.el.btnDecreeContinue.addEventListener('click', () => {
      this.el.modalDecrees.classList.add('hidden');
      this.sim.setPaused(false);
    });

    this.el.btnReopen.addEventListener('click', () => {
      this.el.modalMinistry.classList.add('hidden');
      this.sm.startNextRun();
      this.sim.resetForNewRun();
      this.clearEventBanners();
      this.sim.setPaused(false);
      this.sound.playReform();
      this.updateHUD();
      this.showToast(`Réforme n°${this.sm.state.reforms} ouverte ! Bonus permanents actifs.`, 'red');
    });

    this.el.btnCareer.addEventListener('click', () => this.openCareerModal());
    this.el.btnCareerClose.addEventListener('click', () => this.closeCareerModal());
    for (const tabBtn of this.el.careerTabs.querySelectorAll('.career-tab')) {
      tabBtn.addEventListener('click', () => {
        this.careerTab = tabBtn.dataset.tab;
        for (const t of this.el.careerTabs.querySelectorAll('.career-tab')) {
          t.classList.toggle('active', t === tabBtn);
        }
        if (this.el.careerBody) this.el.careerBody.scrollTop = 0;
        this.renderCareerBody();
      });
    }

    this.el.btnPause.addEventListener('click', () => this.openPauseModal());
    this.el.btnPauseClose.addEventListener('click', () => this.closePauseModal());
    this.el.btnResume.addEventListener('click', () => this.closePauseModal());

    this.el.sliderSfx.addEventListener('input', (ev) => {
      this.sm.state.settings.sfxVolume = Number(ev.target.value) / 100;
      this.syncSettingsUI();
      this.sm.save();
    });
    this.el.sliderMusic.addEventListener('input', (ev) => {
      this.sm.state.settings.musicVolume = Number(ev.target.value) / 100;
      this.syncSettingsUI();
      this.sm.save();
    });
    this.el.toggleReducedMotion.addEventListener('change', (ev) => {
      this.sm.state.settings.reducedMotion = ev.target.checked;
      this.sm.save();
    });
    this.el.toggleHaptics?.addEventListener('change', (ev) => {
      this.sm.state.settings.hapticsEnabled = ev.target.checked;
      this.sound.setHapticsEnabled(ev.target.checked);
      this.sm.save();
    });

    this.el.btnExportSave.addEventListener('click', () => {
      this.el.resetConfirmBox.classList.add('hidden');
      this.el.saveImportRow.classList.add('hidden');
      this.el.saveIoArea.readOnly = true;
      this.el.saveIoArea.value = this.sm.exportSaveJson();
      this.el.saveIoArea.classList.remove('hidden');
      this.el.saveExportRow.classList.remove('hidden');
      this.el.saveIoArea.select();
    });

    this.el.btnCopyExport.addEventListener('click', async () => {
      try {
        if (!navigator.clipboard?.writeText) throw new Error('Clipboard API indisponible');
        await navigator.clipboard.writeText(this.el.saveIoArea.value);
        this.showToast('JSON copié dans le presse-papiers.');
      } catch {
        this.el.saveIoArea.select();
        this.showToast('Presse-papiers indisponible : copiez manuellement (Ctrl+C).');
      }
    });

    this.el.btnCloseExport.addEventListener('click', () => {
      this.el.saveIoArea.classList.add('hidden');
      this.el.saveExportRow.classList.add('hidden');
    });

    this.el.btnImportSave.addEventListener('click', () => {
      this.el.resetConfirmBox.classList.add('hidden');
      this.el.saveExportRow.classList.add('hidden');
      this.el.saveIoArea.readOnly = false;
      this.el.saveIoArea.value = '';
      this.el.saveIoArea.classList.remove('hidden');
      this.el.saveImportRow.classList.remove('hidden');
      this.el.saveIoArea.focus();
    });

    this.el.btnConfirmImport.addEventListener('click', () => {
      try {
        this.sm.importSaveJson(this.el.saveIoArea.value);
        this.el.gameShell?.classList.remove('ending-active');
        this.el.btnSkipEnding?.classList.add('hidden');
        this.el.modalVictory?.classList.add('hidden');
        this.sim.resetForNewRun();
        this.clearEventBanners();
        this.syncSettingsUI();
        this.updateHUD();
        this.closePauseModal();
        this.showToast('Sauvegarde importée avec succès !', 'red');
      } catch {
        this.sound.playErrorTap();
        this.showToast('JSON invalide : vérifiez votre texte.');
      }
    });

    this.el.btnCancelImport.addEventListener('click', () => {
      this.el.saveIoArea.classList.add('hidden');
      this.el.saveImportRow.classList.add('hidden');
    });

    this.el.btnHardReset.addEventListener('click', () => {
      this.el.saveIoArea.classList.add('hidden');
      this.el.saveExportRow.classList.add('hidden');
      this.el.saveImportRow.classList.add('hidden');
      this.el.resetConfirmBox.classList.remove('hidden');
    });
    this.el.btnCancelReset.addEventListener('click', () => {
      this.el.resetConfirmBox.classList.add('hidden');
    });
    this.el.btnConfirmReset.addEventListener('click', () => {
      this.sm.hardReset();
      this.el.gameShell?.classList.remove('ending-active');
      this.el.btnSkipEnding?.classList.add('hidden');
      this.el.modalVictory?.classList.add('hidden');
      this.sim.resetForNewRun();
      this.clearEventBanners();
      this.syncSettingsUI();
      this.updateHUD();
      this.el.resetConfirmBox.classList.add('hidden');
      this.closePauseModal();
      this.showToast('Partie réinitialisée à neuf.');
    });

    this.el.btnInspectorChallenge.addEventListener('click', () => this.sim.resolveInspectorChoice('challenge'));
    this.el.btnInspectorBribe.addEventListener('click', () => this.sim.resolveInspectorChoice('bribe'));

    this.el.btnClaimOffline.addEventListener('click', () => {
      this.el.modalOffline.classList.add('hidden');
      if (this.pendingOfflineVictory) {
        this.pendingOfflineVictory = false;
        this.sim.startEndingAnimation();
      } else {
        this.sim.setPaused(false);
      }
    });
    this.el.btnVictoryContinue.addEventListener('click', () => {
      this.sm.state.victoryDismissed = true;
      this.sm.state.infiniteMode = true;
      this.sm.save();
      this.el.gameShell?.classList.remove('ending-active');
      this.sim.finishEndingAnimation();
      this.el.modalVictory.classList.add('hidden');
      this.sim.setPaused(false);
      this.updateHUD();
      this.showToast('Mode Infini activé · Secteur Galactique #1 !', 'red');
    });
    if (this.el.btnVictoryAscend) {
      this.el.btnVictoryAscend.addEventListener('click', () => {
        const res = this.sm.performAscension(this.selectedMandate || 'classique');
        this.el.gameShell?.classList.remove('ending-active');
        this.sim.finishEndingAnimation();
        this.sim.resetForNewRun();
        this.clearEventBanners();
        this.el.modalVictory.classList.add('hidden');
        this.sim.setPaused(false);
        this.sound.playEraFanfare();
        this.updateHUD();
        const dir = this.sm.getAscensionDirective(res.tier);
        const mandate = this.sm.getMandate();
        const keptMsg = res.keptDecreeName ? ` · ★ ${res.keptDecreeName} conservé` : '';
        this.showToast(`${dir.name} (${mandate.name}) activé ! ${dir.desc}${keptMsg} (+${res.bonusSeals} Sceaux)`, 'red');
      });
    }
    this.el.btnSkipEnding?.addEventListener('click', () => {
      this.sim.skipEndingAnimation();
    });
    this.el.btnVictoryReplay?.addEventListener('click', () => {
      this.el.modalVictory.classList.add('hidden');
      this.sim.startEndingAnimation({ isReplay: true });
    });
  }

  clearEventBanners() {
    this.el.jamBanner.classList.add('hidden');
    this.el.inspectorCard.classList.add('hidden');
    this.el.challengeBanner.classList.add('hidden');
    this.el.clauseBanner?.classList.add('hidden');
    this.syncEventCenterLayout();
  }

  syncEventCenterLayout() {
    const ec = this.el.eventCenter;
    if (!ec) return;
    const inspectorOpen = !this.el.inspectorCard.classList.contains('hidden');
    const hasBanner =
      !this.el.jamBanner.classList.contains('hidden') ||
      inspectorOpen ||
      !this.el.challengeBanner.classList.contains('hidden') ||
      Boolean(this.el.clauseBanner && !this.el.clauseBanner.classList.contains('hidden'));
    ec.classList.toggle('inspector-active', inspectorOpen);
    ec.classList.toggle('has-banner', hasBanner);
    ec.classList.toggle(
      'tutorial-active',
      Boolean(this.el.tutorialCard && !this.el.tutorialCard.classList.contains('hidden'))
    );
  }

  hasBlockingModalOpen() {
    return (
      !this.el.modalDecrees.classList.contains('hidden') ||
      !this.el.modalMinistry.classList.contains('hidden') ||
      !this.el.modalCareer.classList.contains('hidden') ||
      !this.el.modalPause.classList.contains('hidden') ||
      !this.el.modalOffline.classList.contains('hidden') ||
      !this.el.modalVictory.classList.contains('hidden') ||
      Boolean(this.el.modalCheat && !this.el.modalCheat.classList.contains('hidden'))
    );
  }

  cycleBuyMode() {
    const order = ['1', '10', 'max'];
    const next = order[(order.indexOf(this.sm.state.buyMode) + 1) % order.length];
    this.sm.state.buyMode = next;
    this.sound.playBuy(1);
    this.updateHUD();
    this.updateTooltip();
  }

  cycleGameSpeed() {
    const next = this.sm.cycleGameSpeed();
    const maxSpeed = this.sm.getMaxGameSpeed();
    this.sound.playBuy(2);
    this.updateHUD();
    if (maxSpeed < 4 && next === maxSpeed) {
      this.showToast(`Vitesse ×${next} (débloquez Chronomètre Ministériel pour ×${maxSpeed + 1})`, 'normal');
    } else {
      this.showToast(`Vitesse de simulation ×${next}`, 'normal');
    }
  }

  toggleInfoMode() {
    this.infoMode = !this.infoMode;
    this.el.btnDockInfo.classList.toggle('active', this.infoMode);
    if (!this.infoMode) {
      this.hoveredUpgradeId = null;
      this.updateTooltip();
    } else {
      this.el.toastBanner.classList.add('hidden');
      this.showToast("Mode Info actif : touchez une icône pour lire son effet.");
    }
  }

  closePosturePopover() {
    this.el.posturePopover?.classList.add('hidden');
  }

  renderPosturePopover() {
    if (!this.el.postureCards) return;
    const activeId = this.sm.state.posture || 'standard';
    this.el.postureCards.innerHTML = '';
    for (const pos of this.sm.data.postures || []) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `posture-choice ${pos.id === activeId ? 'active' : ''}`;
      btn.innerHTML = `
        <strong><span>${pos.name}</span><span>${pos.tag}</span></strong>
        <span class="bonus-line">✓ ${pos.bonus || pos.desc}</span>
        <span class="malus-line">✕ ${pos.malus || 'Aucun malus'}</span>
      `;
      btn.addEventListener('click', () => {
        if (this.sm.setPosture(pos.id)) {
          this.sound.playBuy(3);
          this.updateHUD();
        }
        this.closePosturePopover();
      });
      this.el.postureCards.appendChild(btn);
    }
  }

  openCheatModal() {
    if (!this.el.modalCheat) return;
    this.sim.setPaused(true);
    this.el.modalCheat.classList.remove('hidden');
    if (this.el.btnCheatSpeed) {
      this.el.btnCheatSpeed.textContent = `Vitesse : ×${this.sim.cheatSpeedMult || 1}`;
    }
    if (this.el.btnCheatNofraud) {
      this.el.btnCheatNofraud.textContent = `Anti-Malus Fraude : ${this.sim.cheatNoFraudPenalty ? 'ON' : 'OFF'}`;
    }
  }

  closeCheatModal() {
    if (!this.el.modalCheat) return;
    this.el.modalCheat.classList.add('hidden');
    if (!this.hasBlockingModalOpen()) {
      this.sim.setPaused(false);
    }
  }

  toggleCheatModal() {
    if (!this.el.modalCheat) return;
    if (this.el.modalCheat.classList.contains('hidden')) {
      this.openCheatModal();
    } else {
      this.closeCheatModal();
    }
  }

  handleCheatAction(action) {
    const s = this.sm.state;
    if (action === 'add_currency') {
      s.currency += 100000000;
      s.runCurrencyEarned += 100000000;
    } else if (action === 'add_seals') {
      s.seals += 1000;
    } else if (action === 'unlock_all') {
      s.reforms = Math.max(s.reforms, 6);
      s.currentEraIndex = 4;
      for (const col of this.sm.data.metaColumns) {
        for (const meta of col.upgrades) {
          s.metaUpgrades[meta.id] = meta.isInfinite ? Math.max(s.metaUpgrades[meta.id] || 0, 5) : meta.maxLevel;
        }
      }
      this.sm.checkAchievements();
    } else if (action === 'trigger_victory') {
      const goal = this.sm.getCyclePopulationGoal();
      s.reachedMilestones = s.reachedMilestones.filter((id) => id !== 'humanite');
      s.victoryDismissed = false;
      const needed = Math.max(100, goal - s.lifetimeEntries);
      const res = this.sm.recordValidation(needed, 1000000, 'events');
      this.sim.processProgressHooks(res);
      if (!this.sim.endingAnim?.active) {
        this.sim.startEndingAnimation();
      }
      this.closeCheatModal();
      return;
    } else if (action === 'start_infinite') {
      s.infiniteMode = true;
      s.victoryDismissed = true;
      const res = this.sm.advanceInfiniteSector(this.sm.getInfiniteSectorTarget());
      if (res?.cleared) {
        this.sound.playSectorClear();
      }
    } else if (action === 'replay_tuto') {
      s.onboardingStep = 0;
      this.closeCheatModal();
    } else if (action.startsWith('era_')) {
      const idx = Number(action.slice(4));
      const era = this.sm.data.eras[idx];
      if (era) {
        const thresh = this.sm.getEraThreshold(era);
        s.lifetimeEntries = Math.max(s.lifetimeEntries, thresh);
        s.currentEraIndex = idx;
        this.sim.eraTransition = {
          t: 0,
          duration: 2.0,
          eraName: era.name,
          eraSub: era.unlockHint || '',
          accentColor: era.accentWall || '#0a0a0a'
        };
        this.handleEraUp(era);
        this.closeCheatModal();
      }
    } else if (action.startsWith('spawn_')) {
      this.sim.cheatSpawn(action.slice(6));
      this.closeCheatModal();
    } else if (action.startsWith('ev_')) {
      this.sim.cheatTriggerEvent(action.slice(3));
      this.closeCheatModal();
    } else if (action === 'toggle_speed') {
      const speeds = [1, 2, 5];
      this.sim.cheatSpeedMult = speeds[(speeds.indexOf(this.sim.cheatSpeedMult || 1) + 1) % speeds.length];
      if (this.el.btnCheatSpeed) {
        this.el.btnCheatSpeed.textContent = `Vitesse : ×${this.sim.cheatSpeedMult}`;
      }
    } else if (action === 'toggle_nofraud') {
      this.sim.cheatNoFraudPenalty = !this.sim.cheatNoFraudPenalty;
      if (this.el.btnCheatNofraud) {
        this.el.btnCheatNofraud.textContent = `Anti-Malus Fraude : ${this.sim.cheatNoFraudPenalty ? 'ON' : 'OFF'}`;
      }
    }
    this.sm.save();
    this.updateHUD();
  }

  toggleAutoBuy() {
    if (!this.sm.getMetaLevel('secretariat_auto')) return;
    this.sm.state.settings.autoBuyEnabled = !this.sm.state.settings.autoBuyEnabled;
    this.sm.save();
    this.updateHUD();
  }

  syncSettingsUI() {
    const { sfxVolume, musicVolume, reducedMotion, hapticsEnabled } = this.sm.state.settings;
    this.sound.setSfxVolume(sfxVolume);
    this.sound.setMusicVolume(musicVolume);
    this.sound.setHapticsEnabled(hapticsEnabled !== false);
    this.el.sliderSfx.value = Math.round(sfxVolume * 100);
    this.el.sliderMusic.value = Math.round(musicVolume * 100);
    this.el.toggleReducedMotion.checked = reducedMotion;
    if (this.el.toggleHaptics) {
      this.el.toggleHaptics.checked = hapticsEnabled !== false;
    }
    const isMuted = sfxVolume <= 0.01 && musicVolume <= 0.01;
    this.el.iconSound.innerHTML = isMuted ? ICONS.soundOff : ICONS.soundOn;
  }

  showToast(message, variant = 'normal') {
    if (window.innerWidth <= 720 && !this.el.dockTooltip.classList.contains('hidden')) {
      return;
    }
    this.syncEventCenterLayout();
    if (this.toastTimeout) clearTimeout(this.toastTimeout);
    this.el.toastBanner.textContent = message;
    this.el.toastBanner.className = `toast-banner ${variant === 'red' ? 'red' : ''}`;
    this.el.toastBanner.classList.remove('hidden');
    this.toastTimeout = setTimeout(() => {
      this.el.toastBanner.classList.add('hidden');
    }, 3600);
  }

  handleMilestone(milestone) {
    this.showToast(`Grade : ${milestone.title} (${milestone.rewardText})`, 'red');
    if (milestone.id === 'humanite' && !this.sm.state.victoryDismissed) {
      this.sim.startEndingAnimation();
    }
  }

  handleEndingStart() {
    this.el.modalDecrees?.classList.add('hidden');
    this.el.modalMinistry?.classList.add('hidden');
    this.el.modalCareer?.classList.add('hidden');
    this.el.modalPause?.classList.add('hidden');
    this.el.gameShell?.classList.add('ending-active');
    this.clearEventBanners();
    this.el.toastBanner?.classList.add('hidden');
    this.el.btnSkipEnding?.classList.remove('hidden');
  }

  handleEndingRevealModal() {
    this.el.btnSkipEnding?.classList.add('hidden');
    const s = this.sm.state;
    const scaleMeta = this.sm.getCycleScaleMeta();
    const cycleGoal = this.sm.getCyclePopulationGoal();
    if (this.el.victoryBadge) {
      this.el.victoryBadge.textContent = `VALIDÉ × ${formatNumber(cycleGoal, false)}`;
    }
    if (this.el.victoryHeading) {
      this.el.victoryHeading.textContent = scaleMeta.victoryTitle;
    }
    if (this.el.victorySub) {
      const subByKind = {
        earth: "Chaque habitant de la planète dispose désormais de son formulaire officiel dûment validé à l'encre rouge.",
        solar: 'Toutes les colonies du Système Solaire sont désormais tamponnées, archivées et conformes au protocole.',
        galaxy: 'Chaque système stellaire de la Voie Lactée tourne désormais au rythme de votre Tampon Impérial.',
        cluster: "L'Empire Galactique entier est administré avec une précision chirurgicale à l'encre rouge.",
        multiverse: 'Toutes les réalités parallèles ont reçu leur récépissé officiel dûment validé.'
      };
      this.el.victorySub.textContent = subByKind[scaleMeta.endingKind] || subByKind.earth;
    }
    const cycleKey = String((s.ascensionLevel || 0) + 1);
    const bestSec = s.bestTimesByCycle?.[cycleKey];
    const timeLabel = bestSec
      ? `${formatClock(s.statsTracker.playTimeSec)} (PB Cycle : ${formatClock(bestSec)})`
      : formatClock(s.statsTracker.playTimeSec);
    this.el.victoryStats.innerHTML = `
      <div class="offline-box"><span>Total validés</span><strong>${formatNumber(s.lifetimeEntries, true)}</strong></div>
      <div class="offline-box"><span>Temps total</span><strong>${timeLabel}</strong></div>
      <div class="offline-box"><span>Réformes</span><strong>${formatNumber(s.reforms, false)}</strong></div>
      <div class="offline-box"><span>Meilleur combo</span><strong>×${formatNumber(s.bestCombo, true)}</strong></div>
    `;
    if (this.el.btnVictoryAscend) {
      const nextLevel = (s.ascensionLevel || 0) + 1;
      const nextDir = this.sm.getAscensionDirective(nextLevel);
      this.el.btnVictoryAscend.textContent = `Ascension · ${nextDir.name} (×${formatNumber(2 ** nextLevel, true)})`;
    }
    if (this.el.victoryMandates) {
      this.selectedMandate = s.activeMandate || 'classique';
      this.el.victoryMandates.innerHTML = '';
      for (const m of this.sm.data.mandates || []) {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = `mandate-card ${this.selectedMandate === m.id ? 'active' : ''}`;
        card.innerHTML = `<strong><span>${m.name}</span><span>${m.badge}</span></strong><span>${m.desc}</span>`;
        card.addEventListener('click', () => {
          this.selectedMandate = m.id;
          for (const sib of this.el.victoryMandates.children) {
            sib.classList.toggle('active', sib === card);
          }
        });
        this.el.victoryMandates.appendChild(card);
      }
    }
    this.el.modalVictory.classList.remove('hidden');
  }

  handleEraUp(era) {
    if (this.eraBannerTimeout) clearTimeout(this.eraBannerTimeout);
    this.el.eraPromoTitle.textContent = era.name;
    this.el.eraPromoSub.textContent = era.unlockHint || `Gains ×${era.mult} · ${era.vehicle} débloqué`;
    this.el.eraPromoBanner.classList.remove('hidden');
    this.eraBannerTimeout = setTimeout(() => {
      this.el.eraPromoBanner.classList.add('hidden');
    }, 3800);
    this.updateHUD();
  }

  handleAchievement(ach) {
    const unit = ach.bonusSeals === 1 ? 'Sceau' : 'Sceaux';
    this.showToast(`Succès : ${ach.name} (+${ach.bonusSeals} ${unit} & +5 %)`, 'red');
    this.updateHUD();
  }

  showOfflineModal(offline) {
    this.pendingOfflineVictory = Boolean(offline?.triggeredVictory);
    this.sim.setPaused(true);
    this.el.offlineDuration.textContent = `Absence de ${formatDuration(offline.elapsedSec)} — vos bras automatiques ont continué à tamponner.`;
    this.el.offlineCurrency.textContent = `+${formatNumber(offline.currency, true)}`;
    this.el.offlineEntries.textContent = `+${formatNumber(offline.entries, true)}`;
    this.el.modalOffline.classList.remove('hidden');
  }

  updateJamBanner(jam) {
    if (!jam) {
      this.el.jamBanner.classList.add('hidden');
      this.syncEventCenterLayout();
      return;
    }
    const bossMult = this.sm.getAscensionDirective().bossSupremeMult || 6;
    this.el.jamBadge.textContent = jam.isBoss ? 'CRISE PLANÉTAIRE' : 'ALERTE GUICHET';
    this.el.jamTitle.textContent = jam.isBoss ? 'Méga-Audit Cerfa-Ω' : 'Bourrage Cerfa-9999';
    this.el.jamSub.textContent = jam.isBoss
      ? `Rejetez les Faux VIP (-4 PV) et frappez la pile Ω → Décret Suprême ×${bossMult} !`
      : "Frappez la pile au centre pour tout valider d'un coup !";
    this.el.jamBanner.classList.remove('hidden');
    this.el.jamHitsLeft.textContent = `${Math.ceil(jam.hp)}/${jam.maxHp}`;
    this.el.jamBarFill.style.width = `${Math.max(0, (jam.hp / jam.maxHp) * 100)}%`;
    this.syncEventCenterLayout();
  }

  updateInspectorPrompt(pending) {
    if (!pending) {
      this.el.inspectorCard.classList.add('hidden');
      this.syncEventCenterLayout();
      return;
    }
    this.dismissTooltip();
    this.el.inspectorCard.classList.remove('hidden');
    this.el.inspectorTimer.textContent = `${Math.ceil(pending.timeLeft)} s`;
    this.syncEventCenterLayout();
  }

  updateChallengeBanner(challenge) {
    if (!challenge) {
      this.el.challengeBanner.classList.add('hidden');
      this.syncEventCenterLayout();
      return;
    }
    this.el.challengeBanner.classList.remove('hidden');
    this.el.challengeProgress.textContent = `${challenge.count} / ${challenge.target} dossiers`;
    this.el.challengeClock.textContent = `${Math.max(0, challenge.timeLeft).toFixed(1).replace('.', ',')} s`;
    this.syncEventCenterLayout();
  }

  updateClauseBanner(clause) {
    if (!this.el.clauseBanner) return;
    if (!clause) {
      this.el.clauseBanner.classList.add('hidden');
      this.syncEventCenterLayout();
      return;
    }
    this.el.clauseBanner.classList.remove('hidden');
    this.el.clauseTitle.textContent = clause.title;
    this.el.clauseClock.textContent = `${Math.ceil(Math.max(0, clause.timeLeft))} s`;
    this.el.clauseProgress.textContent = `${clause.count} / ${clause.target}`;
    this.el.clauseBarFill.style.width = `${Math.min(100, (clause.count / clause.target) * 100)}%`;
    this.syncEventCenterLayout();
  }

  renderProfileSwitcher() {
    if (!this.el.profileSwitcher) return;
    this.el.profileSwitcher.innerHTML = '';
    for (const slot of [1, 2, 3]) {
      const sum = this.sm.getProfileSummary(slot);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `profile-slot-btn${slot === this.sm.activeProfile ? ' active' : ''}`;
      if (sum.empty) {
        btn.innerHTML = `<strong>Profil ${slot}</strong><span>Vide · Nouveau</span>`;
      } else {
        const cycleLabel = sum.ascensionLevel > 0 ? `C${sum.ascensionLevel + 1} · ` : '';
        btn.innerHTML = `<strong>Profil ${slot}</strong><span>${cycleLabel}Réf. ${sum.reforms} · ${formatClock(sum.playTimeSec)}</span>`;
      }
      btn.addEventListener('click', () => {
        if (this.sm.switchProfile(slot)) {
          this.sim.resetForNewRun();
          this.syncSettingsUI();
          this.renderProfileSwitcher();
          this.updateHUD();
          this.showToast(`Profil #${slot} chargé !`, 'red');
        }
      });
      this.el.profileSwitcher.appendChild(btn);
    }
  }

  openPauseModal() {
    this.sim.setPaused(true);
    if (this.el.pausePlaytime) {
      this.el.pausePlaytime.textContent = `Temps total passé : ${formatDuration(this.sm.state.statsTracker.playTimeSec)}`;
    }
    this.renderProfileSwitcher();
    this.el.resetConfirmBox.classList.add('hidden');
    this.el.saveIoArea.classList.add('hidden');
    this.el.saveExportRow.classList.add('hidden');
    this.el.saveImportRow.classList.add('hidden');
    this.el.modalPause.classList.remove('hidden');
  }

  closePauseModal() {
    this.el.modalPause.classList.add('hidden');
    if (!this.hasBlockingModalOpen()) {
      this.sim.setPaused(false);
    }
  }

  openCareerModal() {
    this.sim.setPaused(true);
    this.sm.state.unreadAchievements = 0;
    this.careerTab = 'stats';
    for (const t of this.el.careerTabs.querySelectorAll('.career-tab')) {
      t.classList.toggle('active', t.dataset.tab === 'stats');
    }
    this.renderCareerBody();
    if (this.el.careerBody) this.el.careerBody.scrollTop = 0;
    this.updateHUD();
    this.el.modalCareer.classList.remove('hidden');
  }

  closeCareerModal() {
    this.el.modalCareer.classList.add('hidden');
    if (!this.hasBlockingModalOpen()) {
      this.sim.setPaused(false);
    }
  }

  renderCareerBody() {
    const s = this.sm.state;
    const stats = this.sm.computeStats();

    if (this.careerTab === 'stats') {
      const breakdown = this.sm.getMultiplierBreakdown();
      let total = 1;
      for (const item of breakdown) {
        if (!item.excludeFromManualTotal) total *= item.value;
      }
      const formatMult = (val) => (val >= 100 ? formatNumber(val, true) : val.toFixed(2).replace('.', ','));

      const inc = s.incomeBySource || { manual: 0, auto: 0, events: 0, fraud: 0 };
      const totalInc = Math.max(1, inc.manual + inc.auto + inc.events + inc.fraud);
      const pct = (val) => ((val / totalInc) * 100).toFixed(1);

      const daily = this.sm.getDailyChallenge();
      const doctrine = this.sm.getCurrentDoctrine();
      const sealWord = s.seals === 1 ? 'Sceau' : 'Sceaux';
      const bestEntries = Object.entries(s.bestTimesByCycle || {});
      const recordsHtml =
        bestEntries.length > 0
          ? `<div style="margin:0 0 12px;font-size:11.5px;color:var(--ink-muted);font-weight:700;">Records par Cycle : ${bestEntries
              .map(([cy, sec]) => `Cycle ${cy} · ${formatClock(sec)}`)
              .join(' · ')}</div>`
          : '';
      const historyHtml =
        s.runHistory.length > 0
          ? `<h3 style="margin:14px 0 6px;font-size:13.5px;">Historique des réformes</h3>
             <div class="history-list">
               ${s.runHistory
                 .map(
                   (h) =>
                     `<div class="history-row"><span>Réforme #${h.reform} (${h.eraShort})</span><span>${formatNumber(
                       h.entries,
                       true
                     )} · ${formatDuration(h.durationSec)} · +${formatNumber(h.sealsGained, false)} ${h.sealsGained === 1 ? 'Sceau' : 'Sceaux'}</span></div>`
                 )
                 .join('')}
             </div>`
          : '';

      this.el.careerBody.innerHTML = `
        <div class="daily-card ${daily.claimed ? 'claimed' : ''}">
          <div class="daily-head">
            <span>Défi du Jour · ${daily.title}</span>
            <span class="mono">${daily.claimed ? `Validé (+${daily.reward} Sceaux)` : `${daily.progress} / ${daily.target} (+${daily.reward} Sceaux)`}</span>
          </div>
          <div class="daily-sub">Cabinet : ${doctrine ? doctrine.name : 'Cabinet Équilibré'}${s.ascensionLevel > 0 ? ` · ${stats.ascensionDirective.name} (${stats.ascensionDirective.desc})` : ''} · Réserve : ${formatNumber(s.seals, false)} ${sealWord}</div>
        </div>
        ${recordsHtml}
        <div class="stats-grid">
          <div class="stat-card"><span>Temps de service</span><strong>${formatDuration(s.statsTracker.playTimeSec)}</strong></div>
          <div class="stat-card"><span>Meilleur combo</span><strong>×${formatNumber(s.bestCombo, true)}</strong></div>
          <div class="stat-card"><span>Fraudeurs / Faux VIP refusés</span><strong>${s.statsTracker.fraudstersCaught}</strong></div>
          <div class="stat-card"><span>1 silhouette vaut</span><strong>${formatNumber(stats.peoplePerEntity, false)} pers.</strong></div>
        </div>
        <div class="revenue-bar-wrap">
          <h3 style="margin:0 0 4px;font-size:13.5px;">Sources des revenus (partie)</h3>
          <div class="revenue-bar">
            <div class="rev-seg manual" style="width:${pct(inc.manual)}%"></div>
            <div class="rev-seg auto" style="width:${pct(inc.auto)}%"></div>
            <div class="rev-seg events" style="width:${pct(inc.events)}%"></div>
            <div class="rev-seg fraud" style="width:${pct(inc.fraud)}%"></div>
          </div>
          <div class="revenue-legend">
            <span style="color:#0a0a0a;">■ Manuel ${Math.round((inc.manual / totalInc) * 100)}%</span>
            <span style="color:#71717a;">■ Auto ${Math.round((inc.auto / totalInc) * 100)}%</span>
            <span style="color:var(--accent-red);">■ Événements ${Math.round((inc.events / totalInc) * 100)}%</span>
            <span style="color:var(--accent-gold);">■ Fraude ${Math.round((inc.fraud / totalInc) * 100)}%</span>
          </div>
        </div>
        <h3 style="margin:0 0 8px;font-size:13.5px;">Décomposition des multiplicateurs</h3>
        <div class="mult-table">
          ${breakdown
            .map((b) => `<div class="mult-row"><span>${b.label}</span><span class="mono">×${formatMult(b.value)}</span></div>`)
            .join('')}
          <div class="mult-row"><span>Multiplicateur manuel total</span><span class="mono">×${formatMult(total)}</span></div>
        </div>
        ${historyHtml}
      `;
      return;
    }

    if (this.careerTab === 'decrees') {
      const allSynergies = this.sm.data.synergies || [];
      const activeCount = this.sm.getActiveSynergies().length;
      const synHtml =
        allSynergies.length > 0
          ? `<h3 style="margin:0 0 6px;font-size:13.5px;">Synergies de Décrets (${activeCount} / ${allSynergies.length})</h3>
             <div class="synergies-box">
               ${allSynergies
                 .map((syn) => {
                   const active = this.sm.hasSynergy(syn.id);
                   return `<div class="synergy-row ${active ? 'active' : ''}">
                     <strong>${active ? '⚡ ' : ''}${syn.name}</strong>
                     <span>${syn.desc}</span>
                   </div>`;
                 })
                 .join('')}
             </div>`
          : '';

      this.el.careerBody.innerHTML = `
        ${synHtml}
        <div class="codex-grid">
          ${this.sm.data.decrees
            .map((d) => {
              const rawLvl = this.sm.getRawDecreeLevel(d.id);
              const isMajor = s.priorityDecreeId === d.id && rawLvl > 0;
              const majorMult = this.sm.getMajorDecreeFactor();
              return `
                <div class="codex-item ${rawLvl === 0 ? 'locked' : ''}${isMajor ? ' major' : ''}">
                  <h4><span>${isMajor ? '★ ' : ''}${d.name}</span><span class="mono">${rawLvl > 0 ? `Niv. ${rawLvl}${isMajor ? ` · Majeur ×${majorMult}` : ''}` : RARITY_LABELS[d.rarity]}</span></h4>
                  <p>${d.description}</p>
                </div>
              `;
            })
            .join('')}
        </div>
      `;
      return;
    }

    this.el.careerBody.innerHTML = `
      <div class="ach-list">
        ${this.sm.data.achievements
          .map((ach) => {
            const unlocked = s.unlockedAchievements.includes(ach.id);
            const cur = Math.min(ach.target, this.sm.getAchievementMetricValue(ach.metric));
            const sealUnit = ach.bonusSeals === 1 ? 'Sceau' : 'Sceaux';
            return `
              <div class="ach-row ${unlocked ? 'unlocked' : ''}">
                <div class="meta-icon-circle">${renderIconSvg(ach.icon)}</div>
                <div>
                  <strong style="font-size:13px;display:block;">${ach.name}</strong>
                  <span style="font-size:11.5px;color:var(--ink-muted);">${ach.desc} (${formatNumber(cur, true)}/${formatNumber(ach.target, true)})</span>
                </div>
                <span class="ach-badge">${unlocked ? 'Débloqué' : `+${ach.bonusSeals} ${sealUnit}`}</span>
              </div>
            `;
          })
          .join('')}
      </div>
    `;
  }

  openDecreeModal() {
    this.sim.setPaused(true);
    this.renderDecreeChoices();
    this.el.modalDecrees.classList.remove('hidden');
  }

  renderDecreeChoices() {
    const choices = this.sm.getOrCreatePendingDecrees();
    const rerolls = this.sm.state.pendingRerollsLeft || 0;
    this.el.decreesGrid.innerHTML = '';

    for (const decree of choices) {
      const currentLvl = this.sm.getRawDecreeLevel(decree.id);
      const matchingSyn = this.sm.getMatchingSynergyForDecree(decree.id);
      const potentialSyn = matchingSyn ? null : this.sm.getPotentialSynergyForDecree(decree.id);
      const synHtml = matchingSyn
        ? `<span class="decree-synergy-alert">⚡ Synergie immédiate : ${matchingSyn.name}</span>`
        : potentialSyn
        ? `<span class="decree-synergy-hint">Duo : ${potentialSyn.synergy.name} (+ ${potentialSyn.partner.name})</span>`
        : '';
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `decree-card ${decree.rarity || 'common'}`;
      card.innerHTML = `
        <span class="decree-rarity">${RARITY_LABELS[decree.rarity] || 'Décret'}</span>
        ${renderIconSvg(decree.icon, 'decree-icon')}
        <span class="decree-pill ${currentLvl > 0 ? 'upgrade' : ''}">${
          currentLvl > 0 ? `Renforcer Niv. ${currentLvl + 1}` : 'Nouveau décret'
        }</span>
        <h3>${decree.name}</h3>
        ${synHtml}
        <p>${decree.description}</p>
        <span class="decree-tag">${decree.synergyTag}</span>
      `;
      card.addEventListener('click', () => {
        this.sound.playReform();
        this.lastGainedSeals = this.sm.applyReform(decree.id);
        this.sim.checkDailyProgress('reforms', 1);
        this.el.modalDecrees.classList.add('hidden');
        this.openMinistryModal();
      });
      this.el.decreesGrid.appendChild(card);
    }

    if (rerolls > 0) {
      this.el.btnDecreeReroll.textContent = `Relancer le tirage (${rerolls})`;
      this.el.btnDecreeReroll.classList.remove('hidden');
    } else {
      this.el.btnDecreeReroll.classList.add('hidden');
    }
  }

  openMinistryModal() {
    this.sim.setPaused(true);
    this.renderMinistryModal();
    this.el.modalMinistry.classList.remove('hidden');
    if (this.el.ministryColumns) {
      this.el.ministryColumns.scrollTop = 0;
    }
    this.el.ministryDoctrines?.querySelector('.doctrine-btn.active')?.scrollIntoView({
      behavior: 'auto',
      inline: 'center',
      block: 'nearest'
    });
  }

  renderMinistryModal() {
    const s = this.sm.state;
    const { unlocked: metaUnlocked, total: metaTotal } = this.sm.getUnlockedMetaCount();
    const majorMult = this.sm.getMajorDecreeFactor();
    this.el.ministrySeals.textContent = formatNumber(s.seals, false);
    const sealsLabelEl = document.querySelector('.ministry-seals-label');
    if (sealsLabelEl) {
      sealsLabelEl.textContent = s.seals === 1 ? 'Sceau de réforme' : 'Sceaux de réforme';
    }
    this.el.ministryGained.textContent = `Cette réforme +${formatNumber(this.lastGainedSeals, false)}`;
    this.el.ministrySummary.innerHTML = `Temps : ${formatClock(s.statsTracker.playTimeSec)} · Réformes : ${s.reforms} · Validés : ${formatNumber(s.lifetimeEntries, true)} <span class="ministry-unlock-pill">Débloquées : ${metaUnlocked} / ${metaTotal}</span> <span class="ministry-scroll-hint">36 paliers + ∞ · défilez ↓</span>`;

    if (this.el.ministryDoctrines) {
      this.el.ministryDoctrines.innerHTML = '';
      for (const doc of this.sm.data.doctrines || []) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `doctrine-btn ${s.doctrine === doc.id ? 'active' : ''}`;
        btn.innerHTML = `<strong><span>${doc.name}</span><span>${doc.tag}</span></strong><span class="bonus-line">✓ ${doc.bonus || doc.desc}</span><span class="malus-line">⚠ ${doc.malus || 'Aucun malus'}</span>`;
        btn.addEventListener('click', () => {
          if (this.sm.setDoctrine(doc.id)) {
            this.sound.playBuy(5);
            this.renderMinistryModal();
            this.updateHUD();
          }
        });
        this.el.ministryDoctrines.appendChild(btn);
      }
    }

    this.el.ministryColumns.innerHTML = '';
    for (const col of this.sm.data.metaColumns) {
      const colEl = document.createElement('section');
      const titleEl = document.createElement('h3');
      titleEl.className = 'ministry-col-title';
      titleEl.textContent = col.title;
      colEl.appendChild(titleEl);

      for (const meta of col.upgrades) {
        const lvl = this.sm.getMetaLevel(meta.id);
        const maxed = !meta.isInfinite && lvl >= meta.maxLevel;
        const lockReason = this.sm.getMetaLockReason(meta.id);
        const unlocked = lockReason === null;
        const cost = this.sm.getMetaUpgradeCost(meta.id);
        const canBuy = this.sm.canBuyMetaUpgrade(meta.id);
        const displayLvl = maxed ? lvl : lvl + 1;
        const desc = this.sm.formatMetaEffect(meta, displayLvl);

        const row = document.createElement('div');
        row.className = `${unlocked ? 'meta-row' : 'meta-row locked'}${meta.isInfinite ? ' infinite' : ''}`;

        const iconBox = document.createElement('div');
        iconBox.className = 'meta-icon-circle';
        iconBox.innerHTML = renderIconSvg(meta.icon);

        const info = document.createElement('div');
        info.className = 'meta-info';
        info.innerHTML = `<h4>${meta.name}</h4><p>${maxed ? desc : `→ ${desc}`}</p>${
          unlocked ? '' : `<span class="meta-lock-badge">${lockReason}</span>`
        }`;

        const buyCol = document.createElement('div');
        buyCol.className = 'meta-buy-col';
        if (maxed) {
          buyCol.innerHTML = `<span class="meta-max-label">Maximum</span><span class="meta-lvl">Niv. ${lvl} / ${meta.maxLevel}</span>`;
        } else {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'meta-buy-btn';
          btn.disabled = !canBuy;
          btn.innerHTML = unlocked
            ? `${renderRosetteSvg()}<span>${formatNumber(cost, false)}</span>`
            : '<span>Verrouillé</span>';
          btn.addEventListener('click', () => {
            if (this.sm.buyMetaUpgrade(meta.id)) {
              this.sound.playBuy(4);
              this.renderMinistryModal();
              this.updateHUD();
            }
          });
          const lvlSpan = document.createElement('span');
          lvlSpan.className = 'meta-lvl';
          lvlSpan.textContent = meta.isInfinite ? `Niv. ${lvl} / ∞` : `Niv. ${lvl} / ${meta.maxLevel}`;
          buyCol.append(btn, lvlSpan);
        }

        row.append(iconBox, info, buyCol);
        colEl.appendChild(row);
      }

      this.el.ministryColumns.appendChild(colEl);
    }

    this.el.decreeChipPreview.classList.add('hidden');
    const decreeEntries = Object.entries(s.signedDecrees);
    if (decreeEntries.length === 0) {
      this.el.signedDecreesList.textContent = "Aucun pour l'instant";
    } else {
      this.el.signedDecreesList.innerHTML = '';
      for (const [id, count] of decreeEntries) {
        const dec = this.sm.decreeMap.get(id);
        if (!dec) continue;
        const isMajor = s.priorityDecreeId === id;
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = `signed-chip${isMajor ? ' major' : ''}`;
        chip.title = `Cliquer pour définir comme Décret Majeur (effet ×${majorMult})`;
        chip.textContent = `${isMajor ? '★ ' : ''}${dec.name}${count > 1 ? ` ×${count}` : ''}${isMajor ? ` (×${majorMult})` : ''}`;
        const showPreview = () => {
          const prefix = s.priorityDecreeId === id ? `★ DÉCRET MAJEUR (×${majorMult}) · ` : '';
          const levelText =
            s.priorityDecreeId === id ? `Niv. ${count} → effet Niv. ${count * majorMult}` : `Niv. ${count}`;
          this.el.decreeChipPreview.textContent = `${prefix}${dec.name} (${levelText}) : ${dec.description}`;
          this.el.decreeChipPreview.classList.remove('hidden');
        };
        chip.addEventListener('pointerenter', showPreview);
        chip.addEventListener('click', () => {
          if (this.sm.setPriorityDecree(id)) {
            this.sound.playBuy(6);
            this.renderMinistryModal();
            this.updateHUD();
          }
          const updatedDec = this.sm.decreeMap.get(id);
          if (updatedDec) {
            this.el.decreeChipPreview.textContent = `★ DÉCRET MAJEUR (×${majorMult}) · ${updatedDec.name} (Niv. ${count} → effet Niv. ${count * majorMult}) : ${updatedDec.description}`;
            this.el.decreeChipPreview.classList.remove('hidden');
          }
        });
        this.el.signedDecreesList.appendChild(chip);
      }
      if (s.priorityDecreeId && this.sm.decreeMap.has(s.priorityDecreeId)) {
        const majorDec = this.sm.decreeMap.get(s.priorityDecreeId);
        const majorLvl = this.sm.getRawDecreeLevel(s.priorityDecreeId);
        this.el.decreeChipPreview.textContent = `★ Décret Majeur (×${majorMult}) : ${majorDec.name} (Niv. ${majorLvl} → effet Niv. ${majorLvl * majorMult}) · touchez un décret pour basculer`;
        this.el.decreeChipPreview.classList.remove('hidden');
      }
    }
  }

  dismissTooltip() {
    if (!this.hoveredUpgradeId && !this.infoMode) return;
    this.hoveredUpgradeId = null;
    this.infoMode = false;
    this.el.btnDockInfo?.classList.remove('active');
    this.updateTooltip();
  }

  updateTooltip() {
    this.el.dockWrapper?.classList.toggle('tooltip-open', Boolean(this.hoveredUpgradeId));

    if (!this.hoveredUpgradeId) {
      this.el.dockTooltip.classList.add('hidden');
      return;
    }

    if (window.innerWidth <= 720) {
      this.el.toastBanner.classList.add('hidden');
    }

    const isTouchUi = window.matchMedia('(hover: none), (max-width: 720px)').matches;

    if (this.hoveredUpgradeId === '__reform__') {
      const threshold = this.sm.getReformThreshold();
      const pending = this.sm.calculatePendingSeals();
      this.el.tooltipTitle.textContent = 'Réforme administrative';
      this.el.tooltipLevel.textContent = `${formatNumber(this.sm.state.runEntries, true)} / ${formatNumber(threshold, true)}`;
      this.el.tooltipDesc.textContent =
        'Réinitialise les améliorations du guichet pour signer un Décret et investir des Sceaux permanents.';
      const pendingUnit = pending === 1 ? 'Sceau' : 'Sceaux';
      const reserveUnit = this.sm.state.seals === 1 ? 'Sceau' : 'Sceaux';
      this.el.tooltipCost.textContent = this.sm.canReform()
        ? `Gain immédiat : +${formatNumber(pending, false)} ${pendingUnit}`
        : `Objectif : ${formatNumber(threshold, true)} · Réserve : ${formatNumber(this.sm.state.seals, false)} ${reserveUnit}`;
      this.el.tooltipHint.textContent = isTouchUi ? 'Appuyer pour ouvrir' : 'Touche R';
      this.el.dockTooltip.classList.remove('hidden');
      return;
    }

    const upg = this.sm.upgradeMap.get(this.hoveredUpgradeId);
    if (!upg) return;

    const lvl = this.sm.getRunLevel(upg.id);
    const maxLvl = this.sm.getUpgradeMaxLevel(upg.id);
    const maxLabel = this.sm.isRunUpgradeInfinite(upg.id) ? '∞' : maxLvl;
    const bulk = this.sm.getRunUpgradeBulk(upg.id);

    this.el.tooltipTitle.textContent = upg.name;
    this.el.tooltipLevel.textContent = `Niv. ${lvl} / ${maxLabel}`;
    this.el.tooltipDesc.textContent = upg.shortDesc;
    this.el.tooltipCost.textContent = bulk.maxed
      ? 'Niveau maximal atteint'
      : `Coût (×${bulk.count}) : ${formatNumber(bulk.totalCost, false)} Timbres`;
    this.el.tooltipHint.textContent = this.infoMode ? 'Mode info (?)' : isTouchUi ? 'Appuyer pour acheter' : `Touche ${upg.hotkey}`;
    this.el.dockTooltip.classList.remove('hidden');
  }

  updateHUD() {
    const s = this.sm.state;
    const b = this.sm.buffs;
    const stats = this.sm.computeStats();
    const nextEra = this.sm.getNextEra();
    const posture = this.sm.getCurrentPosture();
    const isNarrow = window.innerWidth <= 720;

    this.el.hudCurrency.textContent = formatNumber(s.currency, s.currency >= 100000);
    this.el.hudTps.textContent = `${formatNumber(this.sim.currencyPerSec, true)} / s`;
    this.el.hudRate.textContent = `${formatNumber(this.sim.entriesPerMin, true)} / min`;
    this.el.hudRunEntries.textContent = formatNumber(s.runEntries, true);
    const scaleMeta = this.sm.getCycleScaleMeta();
    this.el.hudHumanity.textContent = formatHumanityPercent(
      s.lifetimeEntries,
      this.sm.getCyclePopulationGoal()
    );
    if (this.el.hudHumanityUnit) {
      this.el.hudHumanityUnit.textContent = scaleMeta.unitLabel;
    }

    if (this.el.gameShell) {
      this.el.gameShell.dataset.era = String(stats.era.index);
      this.el.gameShell.classList.toggle('blackout-active', b.blackoutTimer > 0);
    }
    if (this.el.eraStepper) {
      for (const stepEl of this.el.eraStepper.children) {
        const idx = Number(stepEl.dataset.eraStep);
        stepEl.classList.toggle('current', idx === stats.era.index);
        stepEl.classList.toggle('passed', idx < stats.era.index);
      }
    }

    if (this.el.hudSealsRow) {
      this.el.hudSealsRow.classList.toggle('hidden', s.seals === 0 && s.reforms === 0);
      this.el.hudSeals.textContent = formatNumber(s.seals, false);
    }
    if (this.el.hudPlaytime) {
      this.el.hudPlaytime.textContent = formatClock(s.statsTracker.playTimeSec);
    }

    const eraLabel = isNarrow ? `Ère ${stats.era.index + 1} · ${stats.era.shortName}` : stats.era.name;
    this.el.hudEraPill.textContent = nextEra
      ? `${eraLabel} · → ${formatNumber(this.sm.getEraThreshold(nextEra), true)}`
      : `${eraLabel} · MAX`;

    const { current, next, ratio, nextCeiling } = this.sm.getMilestoneProgress();
    const gradeTitle = current
      ? current.id === 'humanite'
        ? isNarrow
          ? 'Cycle 100 %'
          : scaleMeta.victoryTitle
        : current.title
      : 'Citoyen Anonyme';
    this.el.hudGradeName.textContent = gradeTitle;
    this.el.hudGradeNext.textContent = next ? `→ ${formatNumber(nextCeiling, true)}` : 'MAX';
    this.el.hudGradeFill.style.width = `${Math.round(ratio * 100)}%`;

    this.el.careerDot.classList.toggle('hidden', s.unreadAchievements === 0);
    this.el.feverVignette.classList.toggle('active', b.feverTimer > 0);

    // Posture pill
    this.el.btnPosture.className = `posture-pill ${posture.id}`;
    const cd = b.postureCooldownLeft;
    this.el.postureLabel.innerHTML =
      cd > 0.1
        ? `${posture.name} (${Math.ceil(cd)} s)`
        : `${posture.name}<span class="kbd-hint"> (P)</span>`;

    const hasAutobuy = this.sm.getMetaLevel('secretariat_auto') > 0;
    this.el.btnAutobuy.classList.toggle('hidden', !hasAutobuy);
    this.el.btnAutobuy.classList.toggle('active', Boolean(s.settings.autoBuyEnabled));

    if (this.el.btnSpeed && this.el.speedLabel) {
      const spd = s.gameSpeed || 1;
      this.el.btnSpeed.classList.toggle('active', spd > 1);
      this.el.speedLabel.innerHTML = `⚡ ×${spd}<span class="kbd-hint"> (V)</span>`;
    }

    this.renderTutorial(s.onboardingStep);
    this.el.onboardingPill.classList.add('hidden');

    if (this.el.infiniteSectorBar) {
      const showInf = Boolean(s.infiniteMode);
      this.el.infiniteSectorBar.classList.toggle('hidden', !showInf);
      if (showInf) {
        const target = this.sm.getInfiniteSectorTarget();
        const prog = Math.min(target, s.infiniteSectorProgress || 0);
        const mutNames = {
          saboteur_wave: 'Vague Saboteurs',
          chain_surge: 'Surtension Chaîne',
          diplomat_summit: 'Sommet Diplo',
          blackout_blitz: 'Panne Nocturne',
          golden_storm: 'Pluie Dorée'
        };
        this.el.sectorLabel.textContent = `SECTEUR GALACTIQUE #${(s.infiniteSector || 0) + 1}`;
        this.el.sectorMutator.textContent = mutNames[this.sim.infiniteSectorMutator] || 'Standard';
        this.el.sectorBonus.textContent = `+${Math.round((stats.infiniteSectorMult - 1) * 100)} %`;
        this.el.sectorBarFill.style.width = `${Math.min(100, (prog / target) * 100)}%`;
        this.el.sectorProgress.textContent = `${prog} / ${target}`;
      }
    }

    const pills = [];
    if (s.ascensionLevel > 0 && stats.ascensionDirective?.badge) {
      pills.push({ label: stats.ascensionDirective.badge, cls: 'gold' });
    }
    if (s.activeMandate && s.activeMandate !== 'classique' && stats.mandate) {
      pills.push({ label: stats.mandate.name, cls: 'red' });
    }
    if (b.blackoutTimer > 0) {
      pills.push({ label: `Panne ×5 · ${Math.ceil(b.blackoutTimer)} s`, cls: 'red' });
    }
    if (b.goldenRainTimer > 0) {
      pills.push({ label: `Pluie Dorée · ${Math.ceil(b.goldenRainTimer)} s`, cls: 'gold' });
    }
    if (b.incandescentTimer > 0) {
      pills.push({ label: `Incandescent · ${Math.ceil(b.incandescentTimer)} s`, cls: 'red' });
    }
    if (b.swipeMomentum >= 0.4) {
      pills.push({ label: `Balayage ×${(1 + b.swipeMomentum * 0.25).toFixed(1).replace('.', ',')}`, cls: '' });
    }
    if (this.sim.priorityLane !== null) {
      pills.push({ label: isNarrow ? 'VOIE ×2,5' : 'VOIE EXPRESS ×2,5', cls: 'red' });
    }
    const feverFactor = this.sm.hasSynergy('syn_fievre') ? '×3,2' : '×2,5';
    if (b.supremeDecreeTimer > 0) {
      pills.push({
        label: `DÉCRET SUPRÊME ×${stats.ascensionDirective?.bossSupremeMult || 6} · ${Math.ceil(b.supremeDecreeTimer)} s`,
        cls: 'gold'
      });
    }
    if (b.feverTimer > 0) pills.push({ label: `FIÈVRE ${feverFactor} · ${Math.ceil(b.feverTimer)} s`, cls: 'red' });
    if (b.manualOverdriveTimer > 0) {
      pills.push({
        label: `CADENCE D'OR ×${stats.manualOverdriveMult.toFixed(1).replace('.', ',')} · ${Math.ceil(b.manualOverdriveTimer)} s`,
        cls: 'gold'
      });
    }
    if (b.auditStreak > 0) {
      pills.push({ label: `Vigilance ×${b.auditStreak}`, cls: 'gold' });
    }
    if (b.goldenInkTimer > 0) pills.push({ label: `Encre Dorée ×3 · ${Math.ceil(b.goldenInkTimer)} s`, cls: 'gold' });
    if (b.inspectorBuffTimer > 0) pills.push({ label: `Audit ×4 · ${Math.ceil(b.inspectorBuffTimer)} s`, cls: 'red' });
    if (b.rushHourTimer > 0) pills.push({ label: `Afflux +300% · ${Math.ceil(b.rushHourTimer)} s`, cls: '' });
    if (b.strikeTimer > 0) pills.push({ label: `Manif ×2,2 · ${Math.ceil(b.strikeTimer)} s`, cls: '' });
    if (b.enlargementPartyTimer > 0) pills.push({ label: `Fête · ${Math.ceil(b.enlargementPartyTimer)} s`, cls: '' });
    if (b.vortexTimer > 0) pills.push({ label: `Vortex · ${Math.ceil(b.vortexTimer)} s`, cls: 'red' });

    const visiblePills =
      isNarrow && pills.length > 4 ? [...pills.slice(0, 3), { label: `+${pills.length - 3}`, cls: '' }] : pills;
    this.el.buffPills.innerHTML = visiblePills
      .map((p) => `<span class="buff-pill ${p.cls}">${p.label}</span>`)
      .join('');

    const totalFrauds = this.sim.queuedFraudCount;
    const inZoneFrauds = this.sim.queuedFraudInZoneCount;
    this.el.btnReject.classList.toggle('alert', inZoneFrauds > 0);
    this.el.rejectBadge.classList.toggle('hidden', totalFrauds === 0);
    this.el.rejectBadge.textContent = String(totalFrauds);

    const novaReady = b.novaCooldownLeft <= 0;
    this.el.btnNova.classList.toggle('ready', novaReady);
    this.el.novaLabel.innerHTML = novaReady ? 'Nova<span class="kbd-hint"> (A)</span>' : `${Math.ceil(b.novaCooldownLeft)} s`;
    const novaPct = novaReady ? 100 : Math.max(0, (1 - b.novaCooldownLeft / stats.novaMaxCooldown) * 100);
    this.el.novaFill.style.width = `${novaPct}%`;

    if (window.innerWidth <= 420) {
      this.el.btnBuymode.textContent = s.buyMode === 'max' ? 'MAX' : `×${s.buyMode}`;
    } else {
      this.el.btnBuymode.textContent = s.buyMode === 'max' ? 'Achat MAX' : `Achat ×${s.buyMode}`;
    }

    if (b.feverTimer > 0) {
      this.el.dockStatusPill.textContent = 'FIÈVRE TOTALE !';
      this.el.dockStatusPill.classList.add('hot');
    } else if (this.sim.queuedCount >= 95) {
      this.el.dockStatusPill.textContent = 'Embouteillage géant !';
      this.el.dockStatusPill.classList.add('hot');
    } else if (this.sim.queuedCount >= 35) {
      this.el.dockStatusPill.textContent = 'Guichet saturé';
      this.el.dockStatusPill.classList.remove('hot');
    } else if (this.sim.queuedCount >= 10) {
      this.el.dockStatusPill.textContent = 'File active';
      this.el.dockStatusPill.classList.remove('hot');
    } else {
      this.el.dockStatusPill.textContent = 'Peu de monde';
      this.el.dockStatusPill.classList.remove('hot');
    }

    for (const [id, entry] of this.dockItems) {
      const lvl = this.sm.getRunLevel(id);
      const bulk = this.sm.getRunUpgradeBulk(id);

      entry.btn.classList.toggle('unaffordable', !bulk.canAfford && !bulk.maxed);
      entry.btn.classList.toggle('maxed', bulk.maxed);
      entry.costEl.classList.toggle('affordable', bulk.canAfford);
      entry.costEl.classList.toggle('unaffordable', !bulk.canAfford && !bulk.maxed);
      entry.costEl.classList.toggle('maxed', bulk.maxed);

      if (bulk.maxed) {
        entry.costEl.textContent = 'Max';
      } else if (bulk.count > 1) {
        entry.costEl.textContent = `${formatNumber(bulk.totalCost, true)} (+${bulk.count})`;
      } else {
        entry.costEl.textContent = formatNumber(bulk.totalCost, true);
      }

      if (lvl > 0) {
        entry.lvlBadge.textContent = lvl;
        entry.lvlBadge.classList.remove('hidden');
      } else {
        entry.lvlBadge.classList.add('hidden');
      }
    }

    const threshold = this.sm.getReformThreshold();
    const progress = Math.min(1, s.runEntries / threshold);
    const circumference = 289;
    this.el.reformRingFg.style.strokeDashoffset = (circumference * (1 - progress)).toFixed(1);
    this.el.reformRingFg.classList.toggle('empty', progress < 0.01);

    const ready = this.sm.canReform();
    const pendingSeals = this.sm.calculatePendingSeals();
    this.el.btnReform.classList.toggle('ready', ready);
    this.el.btnReform.classList.toggle('locked', !ready);
    this.el.reformSealsPreview.textContent = ready
      ? `+${formatNumber(pendingSeals, true)}`
      : `${Math.min(100, Math.floor(progress * 100))} %`;
  }

  renderTutorial(step) {
    if (!this.el.tutorialCard) return;
    const steps = [
      {
        title: '1. Tamponnez la file',
        desc: 'Cliquez ou glissez sur les citoyens au guichet pour valider leurs dossiers et gagner des Timbres.'
      },
      {
        title: '2. Achetez une amélioration',
        desc: 'Touchez Publicité (1) ou Taille (2) dans la barre du bas pour accélérer le guichet.'
      },
      {
        title: '3. Frappe Sismique',
        desc: "Maintenez le clic ou Espace puis relâchez dans l'anneau doré pour un Parfait ×2 dévastateur !"
      },
      {
        title: '4. Rejetez les Fraudeurs',
        desc: 'Ne tamponnez pas les Fraudeurs (!) : utilisez Refuser (X), Clic droit ou touchez-les directement.'
      },
      {
        title: '5. Modes, Réformes & Ministère',
        desc: 'Comparez les Modes (haut-gauche) et remplissez la jauge Réforme pour débloquer Décrets & Styles de Cabinet.'
      }
    ];
    const isVisible = step >= 0 && step < steps.length && !this.hasBlockingModalOpen();
    this.el.tutorialCard.classList.toggle('hidden', !isVisible);
    this.syncEventCenterLayout();
    this.el.btnReject?.classList.toggle('tutorial-highlight', step === 3);
    this.el.btnPosture?.classList.toggle('tutorial-highlight', step === 4);
    if (!isVisible) return;

    const info = steps[step];
    this.el.tutorialStepBadge.textContent = `ÉTAPE ${step + 1} / ${steps.length}`;
    this.el.tutorialTitle.textContent = info.title;
    this.el.tutorialDesc.textContent = info.desc;
    this.el.btnTutorialNext?.classList.toggle('hidden', step !== steps.length - 1);
    if (this.el.tutorialDots) {
      this.el.tutorialDots.innerHTML = steps
        .map((_, idx) => `<span class="tutorial-dot ${idx === step ? 'active' : ''}"></span>`)
        .join('');
    }
  }
}

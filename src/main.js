import { SoundEngine } from './audio.js';
import { GameRenderer } from './renderer.js';
import { GameSimulation } from './simulation.js';
import { GameStateManager } from './state.js';
import { UIController } from './ui.js';
import { startBureacracyWidgetSync } from './widget-sync.js';

async function bootstrapGame() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  const response = await fetch('./data/game-data.json');
  if (!response.ok) {
    throw new Error(`Impossible de charger game-data.json (${response.status})`);
  }
  const gameData = await response.json();

  const canvas = document.getElementById('game-canvas');
  const stateManager = new GameStateManager(gameData);
  startBureacracyWidgetSync(stateManager);
  const soundEngine = new SoundEngine();

  let uiController = null;
  const simulation = new GameSimulation(stateManager, soundEngine, {
    onToast: (msg, variant) => uiController?.showToast(msg, variant),
    onMilestone: (milestone) => uiController?.handleMilestone(milestone),
    onEraUp: (era) => uiController?.handleEraUp(era),
    onAchievement: (ach) => uiController?.handleAchievement(ach),
    onJamUpdate: (jam) => uiController?.updateJamBanner(jam),
    onInspectorPrompt: (pending) => uiController?.updateInspectorPrompt(pending),
    onChallengeUpdate: (challenge) => uiController?.updateChallengeBanner(challenge),
    onClauseUpdate: (clause) => uiController?.updateClauseBanner(clause),
    onSectorUpdate: () => uiController?.updateHUD(),
    onEndingStart: () => uiController?.handleEndingStart(),
    onEndingRevealModal: () => uiController?.handleEndingRevealModal()
  });

  const offlineGains = stateManager.load();
  simulation.resetForNewRun();

  const renderer = new GameRenderer(canvas, simulation, stateManager);
  uiController = new UIController(stateManager, simulation, soundEngine);

  if (offlineGains) {
    uiController.showOfflineModal(offlineGains);
  }

  // Unified Pointer Controls on Canvas (left click/tap = stamp, right click = reject fraud)
  canvas.addEventListener('pointerdown', (ev) => {
    if (simulation.endingAnim?.active) return;
    if (ev.pointerType === 'mouse' && ev.button === 2) {
      return;
    }
    if (ev.button !== 0 && ev.pointerType === 'mouse') {
      return;
    }
    try {
      canvas.setPointerCapture(ev.pointerId);
    } catch {
      // Ignore synthetic pointer capture errors
    }
    uiController.dismissTooltip();
    const world = renderer.screenToWorld(ev.clientX, ev.clientY);
    if (ev.pointerType && ev.pointerType !== 'mouse' && !simulation.paused) {
      const tapped = simulation.findBadActorAt(world.x, world.y, 26 / renderer.getActiveScale());
      if (tapped) {
        simulation.triggerReject(tapped.x, tapped.y);
        return;
      }
    }
    simulation.handlePointerDown(world.x, world.y);
  });

  canvas.addEventListener('contextmenu', (ev) => {
    ev.preventDefault();
    if (simulation.cancelCharge()) {
      return;
    }
    const world = renderer.screenToWorld(ev.clientX, ev.clientY);
    simulation.triggerReject(world.x, world.y);
  });

  canvas.addEventListener('pointermove', (ev) => {
    const world = renderer.screenToWorld(ev.clientX, ev.clientY);
    simulation.handlePointerMove(world.x, world.y);
  });

  const endPointer = () => simulation.handlePointerUp();
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);

  let cheatSeq = '';
  // Keyboard shortcuts including Space hold-to-charge Seismic, X Reject, A Nova, D Career, M BuyMode, H Info, Ctrl+Shift+K / F9 Cheat
  window.addEventListener('keydown', (ev) => {
    if (document.activeElement?.tagName === 'TEXTAREA' || document.activeElement?.tagName === 'INPUT') {
      return;
    }
    if ((ev.ctrlKey && ev.shiftKey && ev.key.toLowerCase() === 'k') || ev.key === 'F9') {
      ev.preventDefault();
      uiController.toggleCheatModal();
      return;
    }
    if (ev.key.length === 1 && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
      cheatSeq = (cheatSeq + ev.key.toLowerCase()).slice(-5);
      if (cheatSeq === 'cerfa') {
        cheatSeq = '';
        uiController.toggleCheatModal();
        return;
      }
    }
    if (simulation.endingAnim?.active && !uiController.hasBlockingModalOpen()) {
      if (ev.key === 'Escape') {
        simulation.skipEndingAnimation();
      }
      return;
    }
    if (ev.key === 'Escape') {
      if (!uiController.hasBlockingModalOpen() && simulation.cancelCharge()) {
        return;
      }
      if (uiController.el.modalCheat && !uiController.el.modalCheat.classList.contains('hidden')) {
        uiController.closeCheatModal();
      } else if (uiController.el.posturePopover && !uiController.el.posturePopover.classList.contains('hidden')) {
        uiController.closePosturePopover();
      } else if (!uiController.el.modalCareer.classList.contains('hidden')) {
        uiController.closeCareerModal();
      } else if (!uiController.el.modalPause.classList.contains('hidden')) {
        uiController.closePauseModal();
      } else if (!uiController.hasBlockingModalOpen()) {
        uiController.openPauseModal();
      }
      return;
    }
    if (uiController.hasBlockingModalOpen()) {
      return;
    }

    const digitMatch =
      /^(?:Digit|Numpad)([1-8])$/.exec(ev.code) || (ev.key >= '1' && ev.key <= '8' ? [null, ev.key] : null);
    if (digitMatch) {
      const idx = Number(digitMatch[1]) - 1;
      const upg = stateManager.data.runUpgrades[idx];
      if (upg) {
        soundEngine.unlock();
        uiController.tryBuyRunUpgrade(upg.id);
      }
    } else if (ev.code === 'Space') {
      ev.preventDefault();
      if (!ev.repeat) {
        simulation.handleSpaceDown();
      }
    } else if (ev.key.toLowerCase() === 'x') {
      simulation.triggerReject();
    } else if (ev.key.toLowerCase() === 'a') {
      simulation.triggerTampoNova();
    } else if (ev.key.toLowerCase() === 'd') {
      uiController.openCareerModal();
    } else if (ev.key.toLowerCase() === 'p') {
      if (simulation.switchPosture()) {
        uiController.updateHUD();
      }
    } else if (ev.key.toLowerCase() === 'r') {
      if (stateManager.canReform()) {
        uiController.openDecreeModal();
      }
    } else if (ev.key.toLowerCase() === 'c') {
      uiController.toggleAutoBuy();
    } else if (ev.key.toLowerCase() === 'm') {
      uiController.cycleBuyMode();
    } else if (ev.key.toLowerCase() === 'v') {
      uiController.cycleGameSpeed();
    } else if (ev.key.toLowerCase() === 'h' || ev.key === '?') {
      uiController.toggleInfoMode();
    }
  });

  window.addEventListener('keyup', (ev) => {
    if (ev.code === 'Space') {
      simulation.handleSpaceUp();
    }
  });

  window.addEventListener('resize', () => renderer.resize());

  setInterval(() => stateManager.save(), 5000);
  document.addEventListener('visibilitychange', () => {
    const hidden = document.visibilityState === 'hidden';
    soundEngine.setTabHidden(hidden);
    if (hidden) {
      stateManager.save();
    }
  });

  let lastTime = performance.now();
  let hudAccumulator = 0;

  function gameLoop(now) {
    const dt = (now - lastTime) / 1000;
    lastTime = now;

    const speed = (stateManager.state.gameSpeed || 1) * (simulation.cheatSpeedMult || 1);
    const totalDt = Math.min(dt, 0.05) * speed;
    const steps = Math.max(1, Math.ceil(totalDt / 0.05));
    const stepDt = totalDt / steps;
    for (let s = 0; s < steps; s += 1) {
      simulation.update(stepDt);
    }
    renderer.render();

    const stats = stateManager.computeStats();
    soundEngine.tickMusic(
      Math.min(dt, 0.05),
      stateManager.buffs.combo,
      stateManager.buffs.feverTimer > 0,
      stats.autoArmsCount,
      simulation.paused,
      stats.era.index,
      {
        blackout: stateManager.buffs.blackoutTimer > 0,
        bossActive: Boolean(simulation.paperJam?.isBoss)
      }
    );

    hudAccumulator += dt;
    if (hudAccumulator >= 0.08) {
      hudAccumulator = 0;
      uiController.updateHUD();
    }

    requestAnimationFrame(gameLoop);
  }

  requestAnimationFrame(gameLoop);
}

bootstrapGame().catch((err) => {
  console.error(err);
});

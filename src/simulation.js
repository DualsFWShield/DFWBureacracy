import { formatNumber } from './format.js';

const WALL_ANGLE = 0.35;
const WALL_TX = Math.cos(WALL_ANGLE);
const WALL_TY = Math.sin(WALL_ANGLE);
const WALL_NX = WALL_TY;
const WALL_NY = -WALL_TX;

const SOFT_MAX_ACTIVE_ENTITIES = 145;
const GRID_CELL = 26;
const GRID_OFFSET = 512;

/**
 * Core physics, zero-GC crowd compression, specialized auto arms, Doctrines, Boss Ω, and Ending Cinematic.
 */
export class GameSimulation {
  constructor(stateManager, soundEngine, callbacks = {}) {
    this.sm = stateManager;
    this.sound = soundEngine;
    this.callbacks = callbacks;

    this.entities = [];
    this.vehicles = [];
    this.inkDecals = [];
    this.shockwaves = [];
    this.chainArcs = [];
    this.particles = [];
    this.floatingTexts = [];
    this.pendingEchoes = [];
    this.archiveStacks = [];
    this.gridBuckets = new Map();
    this.usedGridKeys = [];

    this.stampPos = { x: 0, y: 0 };
    this.stampTarget = { x: 0, y: 0 };
    this.stampSlamAnim = 0;
    this.anvilPulse = 0;
    this.pointerDown = false;
    this.spaceCharging = false;
    this.pointerWorld = { x: 0, y: 0 };
    this.pointerDownWorld = { x: 0, y: 0 };
    this.holdTime = 0;
    this.isSwiping = false;
    this.hasStampedOnPress = false;
    this.swipeCooldown = 0;
    this.seismicReadySoundPlayed = false;

    this.cameraZoom = 1;
    this.zoomPunch = 0;
    this.isPortrait = false;

    this.autoArmStates = [
      { angle: 2.82, timer: 0.4, slamAnim: 0, targetX: -42, targetY: 14 },
      { angle: 2.12, timer: 0.9, slamAnim: 0, targetX: -23, targetY: 38 },
      { angle: 1.42, timer: 1.3, slamAnim: 0, targetX: 7, targetY: 44 },
      { angle: 0.72, timer: 1.7, slamAnim: 0, targetX: 33, targetY: 29 },
      { angle: 3.52, timer: 0.65, slamAnim: 0, targetX: -40, targetY: -16 },
      { angle: 0.02, timer: 1.15, slamAnim: 0, targetX: 42, targetY: 1 },
      { angle: 4.22, timer: 1.55, slamAnim: 0, targetX: -20, targetY: -38 },
      { angle: 5.62, timer: 1.95, slamAnim: 0, targetX: 34, targetY: -26 }
    ];

    this.spawnAccumulator = 0;
    this.busTimer = 11;
    this.eventTimer = 18;
    this.autoBuyTimer = 0.7;
    this.satelliteTimer = 0.5;
    this.autoAuditTimer = 2.0;
    this.lastAutoFloatTime = 0;

    this.paperJam = null;
    this.inspectorPending = null;
    this.inspectorChallenge = null;
    this.activeClause = null;
    this.clauseTimer = 14;
    this.endingAnim = null;

    this.trauma = 0;
    this.hitstopTimer = 0;
    this.paused = false;
    this.time = 0;
    this.validationSamples = [];
    this.activeEntitySamples = [];
    this.currencySamples = [];
    this.entriesPerMin = 0;
    this.activeEntitiesPerSec = 0;
    this.currencyPerSec = 0;
    this.queuedCount = 0;
    this.waitingVisualCount = 0;
    this.queuedVipCount = 0;
    this.queuedFraudCount = 0;
    this.queuedFraudInZoneCount = 0;
    this.vortexAngle = 0;
    this.pendingStarterConvoy = false;
    this.priorityLane = null;
    this.priorityLaneTimer = 9;

    this.hotZones = [];
    this.goldenDrops = [];
    this.swipeTrail = [];
    this.eraTransition = null;
    this.cheatSpeedMult = 1;
    this.cheatNoFraudPenalty = false;
    this.infiniteSectorMutator = null;
    this.goldenRainSpawnTimer = 0;

    this.initArchiveSlots();
  }

  clearSpatialGrid() {
    for (let i = 0; i < this.usedGridKeys.length; i += 1) {
      this.gridBuckets.get(this.usedGridKeys[i]).length = 0;
    }
    this.usedGridKeys.length = 0;
  }

  insertIntoSpatialGrid(ent) {
    const gx = Math.max(0, Math.min(1023, Math.floor(ent.x / GRID_CELL) + GRID_OFFSET));
    const gy = Math.max(0, Math.min(1023, Math.floor(ent.y / GRID_CELL) + GRID_OFFSET));
    const key = (gx << 10) | gy;
    let bucket = this.gridBuckets.get(key);
    if (!bucket) {
      bucket = [];
      this.gridBuckets.set(key, bucket);
    }
    if (bucket.length === 0) {
      this.usedGridKeys.push(key);
    }
    bucket.push(ent);
  }

  getOuterRingRadius(stats) {
    return stats.era.index >= 4 ? stats.stampRadius + 58 : stats.stampRadius + 24;
  }

  getBrigadeDetectorCenter(stats) {
    const gantryR = stats.stampRadius + 24;
    const arm0 = this.autoArmStates[0];
    return {
      x: Math.cos(arm0.angle) * gantryR * 0.62,
      y: Math.sin(arm0.angle) * gantryR * 0.62,
      radius: 180
    };
  }

  getBayPositions(stats) {
    const outerRing = this.getOuterRingRadius(stats);
    const offsetMag = Math.max(this.isPortrait ? 186 : 230, outerRing + (this.isPortrait ? 54 : 68));
    const depthLeft = this.isPortrait ? 56 : 74;
    const depthRight = this.isPortrait ? 48 : 62;
    return [
      {
        side: -1,
        offset: -offsetMag,
        depth: depthLeft,
        x: -offsetMag * WALL_TX - depthLeft * WALL_NX,
        y: -offsetMag * WALL_TY - depthLeft * WALL_NY
      },
      {
        side: 1,
        offset: offsetMag,
        depth: depthRight,
        x: offsetMag * WALL_TX - depthRight * WALL_NX,
        y: offsetMag * WALL_TY - depthRight * WALL_NY
      }
    ];
  }

  setViewportPortrait(isPortrait) {
    this.isPortrait = Boolean(isPortrait);
    this.updateArchiveSlotPositions();
  }

  initArchiveSlots() {
    this.archiveStacks = [];
    for (let i = 0; i < 15; i += 1) {
      this.archiveStacks.push({ x: 0, y: 0, height: 0, row: Math.floor(i / 5), col: i % 5 });
    }
    this.updateArchiveSlotPositions();
  }

  /**
   * Place archive stacks safely outside Gantry/Meridian rings and clear of Mobile COSMIQUE combo badges.
   */
  updateArchiveSlotPositions(statsOverride = null) {
    const stats = statsOverride || this.sm.computeStats();
    const outerRing = this.getOuterRingRadius(stats);
    const baseAlong = this.isPortrait ? Math.max(150, outerRing * 0.88) : Math.max(195, outerRing + 46);
    const baseDepth = this.isPortrait ? Math.max(86, outerRing * 0.56) : Math.max(118, outerRing * 0.56);
    const colSpacing = this.isPortrait ? 18 : 34;
    const rowSpacing = this.isPortrait ? 24 : 36;

    for (const s of this.archiveStacks) {
      const along = baseAlong + s.col * colSpacing;
      const depth = baseDepth + s.row * rowSpacing;
      s.x = along * WALL_TX + depth * WALL_NX;
      s.y = along * WALL_TY + depth * WALL_NY;
    }
  }

  resetForNewRun() {
    this.entities = [];
    this.vehicles = [];
    this.inkDecals = [];
    this.shockwaves = [];
    this.chainArcs = [];
    this.particles = [];
    this.floatingTexts = [];
    this.pendingEchoes = [];
    this.hotZones = [];
    this.goldenDrops = [];
    this.swipeTrail = [];
    this.eraTransition = null;
    this.goldenRainSpawnTimer = 0;
    this.clearSpatialGrid();
    this.paperJam = null;
    this.inspectorPending = null;
    this.inspectorChallenge = null;
    this.activeClause = null;
    this.clauseTimer = 14;
    this.endingAnim = null;
    this.validationSamples = [];
    this.activeEntitySamples = [];
    this.currencySamples = [];
    this.entriesPerMin = 0;
    this.activeEntitiesPerSec = 0;
    this.currencyPerSec = 0;
    this.waitingVisualCount = 0;
    this.spawnAccumulator = 0;
    this.pendingStarterConvoy = this.sm.getMetaLevel('demarrage_foudroyant') > 0;
    this.busTimer = this.pendingStarterConvoy ? 0.6 : 10;
    this.priorityLane = null;
    this.priorityLaneTimer = 9;
    this.eventTimer = 18;
    this.satelliteTimer = 0.5;
    this.autoAuditTimer = 2.0;
    this.lastAutoFloatTime = 0;
    this.stampPos = { x: 0, y: 0 };
    this.stampTarget = { x: 0, y: 0 };
    this.stampSlamAnim = 0;
    this.anvilPulse = 0;
    this.trauma = 0;
    this.hitstopTimer = 0;
    this.zoomPunch = 0;
    this.initArchiveSlots();

    this.callbacks.onJamUpdate?.(null);
    this.callbacks.onInspectorPrompt?.(null);
    this.callbacks.onChallengeUpdate?.(null);
    this.callbacks.onClauseUpdate?.(null);

    for (let i = 0; i < 12; i += 1) {
      const lane = (i % 3) - 1;
      const depth = 42 + Math.floor(i / 3) * 44 + Math.random() * 14;
      const lateral = lane * 48 + (Math.random() - 0.5) * 14;
      const x = lateral * WALL_TX - depth * WALL_NX;
      const y = lateral * WALL_TY - depth * WALL_NY;
      this.spawnCitizen(x, y, { laneOverride: lane, forceNormal: true });
    }
  }

  setPaused(paused) {
    this.paused = Boolean(paused);
    if (this.paused) {
      this.pointerDown = false;
      this.spaceCharging = false;
      this.holdTime = 0;
      this.isSwiping = false;
      this.hasStampedOnPress = false;
    }
  }

  getWallSignedDist(x, y) {
    return x * WALL_NX + y * WALL_NY;
  }

  getWallAlongDist(x, y) {
    return x * WALL_TX + y * WALL_TY;
  }

  switchPosture() {
    if (this.sm.buffs.postureCooldownLeft > 0) {
      this.sound.playErrorTap();
      return false;
    }
    const order = ['standard', 'turbo', 'audit'];
    const cur = this.sm.state.posture || 'standard';
    const next = order[(order.indexOf(cur) + 1) % order.length];
    if (this.sm.setPosture(next)) {
      const posture = this.sm.getCurrentPosture();
      this.sound.playBuy(3);
      this.callbacks.onToast?.(`Posture ${posture.name} : ${posture.desc}`);
      return true;
    }
    return false;
  }

  checkDailyProgress(metric, value = 1) {
    const res = this.sm.recordDailyEvent(metric, value);
    if (res.completed) {
      this.sound.playEraFanfare();
      this.callbacks.onToast?.(`Défi du Jour réussi ! +${res.challenge.reward} Sceaux !`, 'red');
    }
  }

  spawnCitizen(
    x,
    y,
    {
      vipOverride = false,
      golden = false,
      archetypeOverride = null,
      isBusPassenger = false,
      mega = false,
      forceNormal = false,
      laneOverride = null,
      statsOverride = null,
      quietAudio = false
    } = {}
  ) {
    const stats = statsOverride || this.sm.computeStats();
    const runEntries = this.sm.state.runEntries;

    let archetype = 'citizen';
    if (archetypeOverride) {
      archetype = archetypeOverride;
    } else if (golden) {
      archetype = 'golden';
    } else if (vipOverride || (!forceNormal && Math.random() < stats.vipChance)) {
      archetype = 'vip';
    } else if (!forceNormal && (mega || (this.sm.getMetaLevel('projet_planetaire') > 0 && Math.random() < 0.08))) {
      archetype = 'mega';
    } else if (
      !forceNormal &&
      runEntries >= 25 &&
      this.queuedFraudCount < 3 &&
      Math.random() < 0.058 * (stats.ascensionDirective?.fraudRateMult || 1) * (stats.mandateFraudRateMult || 1)
    ) {
      if (stats.era.index >= 2 && Math.random() < (this.infiniteSectorMutator === 'saboteur_wave' ? 0.55 : 0.25)) {
        archetype = 'saboteur';
      } else {
        archetype = stats.era.index >= 1 && Math.random() < 0.28 ? 'impostor' : 'fraudster';
      }
    } else if (!forceNormal && stats.era.index >= 1 && runEntries >= 35 && Math.random() < 0.045) {
      archetype = 'splitter';
    } else if (
      !forceNormal &&
      (stats.era.index >= 1 || this.infiniteSectorMutator === 'diplomat_summit') &&
      Math.random() < 0.035 + (this.sm.getMetaLevel('immunite_diplomatique') || 0) * 0.01
    ) {
      archetype = 'diplomat';
    } else if (
      !forceNormal &&
      (stats.era.index >= 2 || this.sm.getMetaLevel('relais_chaine') > 0 || this.infiniteSectorMutator === 'chain_surge') &&
      Math.random() < 0.045 + (stats.chainSpawnBonus || 0)
    ) {
      archetype = 'chain_courier';
    } else if (!forceNormal && runEntries >= 15 && Math.random() < 0.075) {
      archetype = 'urgent';
    } else if (!forceNormal && stats.era.index >= 1 && Math.random() < Math.min(0.14, 0.065 + (this.sm.state.ascensionLevel || 0) * 0.02)) {
      archetype = 'armored';
    }

    const isBadActor = archetype === 'fraudster' || archetype === 'impostor' || archetype === 'saboteur';
    const isSpecialActor =
      archetype === 'golden' ||
      isBadActor ||
      archetype === 'vip' ||
      archetype === 'armored' ||
      archetype === 'diplomat' ||
      archetype === 'chain_courier' ||
      archetype === 'splitter' ||
      archetype === 'mini_clone';
    if ((this.entities.length >= SOFT_MAX_ACTIVE_ENTITIES || this.waitingVisualCount >= 115) && !isSpecialActor) {
      const addUnits = archetype === 'mega' ? 10 : 1;
      for (let i = this.entities.length - 1; i >= 0; i -= 1) {
        const target = this.entities[i];
        if (target.state === 'waiting' && target.archetype === 'citizen') {
          target.batchWeight += addUnits;
          return target;
        }
      }
      return null;
    }

    if (archetype === 'vip' && !quietAudio) {
      this.sound.playVipChime();
    } else if (archetype === 'impostor') {
      if (!quietAudio) {
        this.sound.playImpostorAlert();
      }
      if (!this.sm.state.seenImpostorIntro) {
        this.sm.state.seenImpostorIntro = true;
        this.sm.save();
        this.sound.playEventBell();
        this.callbacks.onToast?.(
          'ALERTE ÈRE II : Faux VIP repéré (couronne rouge "?") ! Refusez-le (X / Clic droit / touchez-le), ne le tamponnez pas !',
          'red'
        );
      }
    }

    const lane = laneOverride !== null ? laneOverride : Math.floor(Math.random() * 3) - 1;

    const entity = {
      id: Math.random(),
      x,
      y,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      lane,
      radius:
        archetype === 'golden'
          ? 10
          : archetype === 'armored' || archetype === 'diplomat'
          ? 9.5
          : archetype === 'mega'
          ? 11
          : archetype === 'vip' || archetype === 'impostor' || archetype === 'saboteur' || archetype === 'chain_courier'
          ? 8.5
          : archetype === 'mini_clone'
          ? 5.5
          : 7,
      state: 'waiting',
      archetype,
      hp: archetype === 'armored' ? 2 + Math.min(2, Math.floor((this.sm.state.ascensionLevel || 0) / 2)) : 1,
      maxHp: archetype === 'armored' ? 2 + Math.min(2, Math.floor((this.sm.state.ascensionLevel || 0) / 2)) : 1,
      urgentTimer: archetype === 'urgent' ? 6.0 : 0,
      urgentMax: 6.0,
      fuseTimer: archetype === 'saboteur' ? 4.5 : 0,
      fuseMax: 4.5,
      auraCooldown: 0,
      batchWeight: 1,
      isBusPassenger,
      isProtester: this.sm.buffs.strikeTimer > 0 && archetype === 'citizen',
      styleSeed: Math.floor(Math.random() * 3),
      bowlingCharges: 0,
      walkPhase: Math.random() * Math.PI * 2,
      tumbleAngle: 0,
      tumbleSpin: 0,
      age: 0,
      exitLife: 2.0
    };
    this.entities.push(entity);
    this.waitingVisualCount += 1;
    return entity;
  }

  spawnFromApproachEdge(count = 1, options = {}) {
    for (let i = 0; i < count; i += 1) {
      const lane = Math.floor(Math.random() * 3) - 1;
      const laneOffset = lane * 86 + (Math.random() - 0.5) * 40;
      const depth = 250 + Math.random() * 90;
      const x = laneOffset * WALL_TX - depth * WALL_NX;
      const y = laneOffset * WALL_TY - depth * WALL_NY;
      this.spawnCitizen(x, y, { ...options, laneOverride: lane });
    }
  }

  /**
   * Charge cleanly on press without prematurely scattering groups or crushing nearby fraudsters before Seismic release.
   */
  handlePointerDown(worldX, worldY) {
    if (this.paused) return;
    this.sound.unlock();
    this.pointerDown = true;
    this.pointerWorld = { x: worldX, y: worldY };
    this.pointerDownWorld = { x: worldX, y: worldY };
    this.holdTime = 0;
    this.isSwiping = false;
    this.hasStampedOnPress = false;
    this.swipeCooldown = 0.08;
    this.seismicReadySoundPlayed = false;
    this.stampTarget = this.clampStampTarget(worldX, worldY);
  }

  handlePointerMove(worldX, worldY) {
    this.pointerWorld = { x: worldX, y: worldY };
    if (!this.pointerDown || this.paused) return;
    const target = this.clampStampTarget(worldX, worldY);
    this.stampTarget = target;
    const dx = worldX - this.pointerDownWorld.x;
    const dy = worldY - this.pointerDownWorld.y;
    if (!this.isSwiping && Math.hypot(dx, dy) > 22) {
      this.isSwiping = true;
      this.holdTime = 0;
      this.hasStampedOnPress = true;
      this.triggerManualStamp(target.x, target.y, { isSeismic: false, isEcho: false });
    }
    if (this.isSwiping) {
      const buffs = this.sm.buffs;
      buffs.swipeMomentum = Math.min(2.5, (buffs.swipeMomentum || 0) + 0.06);
      buffs.swipeDecayTimer = 0.9;
      this.swipeTrail.push({ x: target.x, y: target.y, life: 0.35, maxLife: 0.35 });
      if (this.swipeTrail.length > 22) this.swipeTrail.shift();
      this.collectGoldenDropsAt(target.x, target.y, 44);
    }
  }

  handlePointerUp() {
    if (!this.pointerDown) return;
    const stats = this.sm.computeStats();
    const ratio = this.holdTime / stats.seismicChargeTime;
    if (!this.isSwiping && !this.paused) {
      const target = this.clampStampTarget(this.pointerWorld.x, this.pointerWorld.y);
      this.stampTarget = target;
      if (ratio >= 1) {
        this.triggerManualStamp(target.x, target.y, {
          isSeismic: true,
          isEcho: false,
          perfectRelease: ratio <= 1.45
        });
      } else {
        this.triggerManualStamp(target.x, target.y, { isSeismic: false, isEcho: false });
      }
    }
    this.pointerDown = false;
    this.holdTime = 0;
    this.isSwiping = false;
    this.hasStampedOnPress = false;
  }

  handleSpaceDown() {
    if (this.paused || this.spaceCharging) return;
    this.sound.unlock();
    this.spaceCharging = true;
    this.holdTime = 0;
    this.seismicReadySoundPlayed = false;
    const target = this.findDenseClusterTarget(null) || { x: 0, y: 14 };
    this.stampTarget = { x: target.x, y: target.y };
  }

  handleSpaceUp() {
    if (!this.spaceCharging) return;
    const stats = this.sm.computeStats();
    const ratio = this.holdTime / stats.seismicChargeTime;
    if (!this.paused) {
      const target = this.findDenseClusterTarget(null) || { x: this.stampPos.x, y: this.stampPos.y };
      this.stampTarget = { x: target.x, y: target.y };
      if (ratio >= 1) {
        this.triggerManualStamp(target.x, target.y, {
          isSeismic: true,
          isEcho: false,
          perfectRelease: ratio <= 1.45
        });
      } else {
        this.triggerManualStamp(target.x, target.y, { isSeismic: false, isEcho: false });
      }
    }
    this.spaceCharging = false;
    this.holdTime = 0;
  }

  cancelCharge() {
    const wasCharging = (this.pointerDown || this.spaceCharging) && this.holdTime > 0.12 && !this.isSwiping;
    this.pointerDown = false;
    this.spaceCharging = false;
    this.holdTime = 0;
    this.isSwiping = false;
    this.hasStampedOnPress = false;
    this.seismicReadySoundPlayed = false;
    return wasCharging;
  }

  findBadActorAt(worldX, worldY, radius) {
    let best = null;
    let bestDist = radius;
    for (const ent of this.entities) {
      if (
        ent.state !== 'waiting' ||
        (ent.archetype !== 'fraudster' && ent.archetype !== 'impostor' && ent.archetype !== 'saboteur')
      ) {
        continue;
      }
      const d = Math.hypot(ent.x - worldX, ent.y - worldY);
      if (d <= bestDist) {
        bestDist = d;
        best = ent;
      }
    }
    return best;
  }

  clampStampTarget(wx, wy) {
    const stats = this.sm.computeStats();
    const maxDist = Math.max(245, stats.stampRadius + 55);
    const dist = Math.hypot(wx, wy);
    let x = wx;
    let y = wy;
    if (dist > maxDist) {
      x = (wx / dist) * maxDist;
      y = (wy / dist) * maxDist;
    }
    const signed = this.getWallSignedDist(x, y);
    if (signed > 45) {
      x -= (signed - 45) * WALL_NX;
      y -= (signed - 45) * WALL_NY;
    }
    return { x, y };
  }

  /**
   * Unified validation pipeline with non-duplicated Fever credits and hard upper cap.
   */
  applyValidationProgression({
    validatedUnits = 0,
    comboBonus = 0,
    totalPeople = 0,
    currency = 0,
    source = 'manual',
    vipCount = 0,
    urgentHits = 0,
    goldenHit = false,
    isManual = false,
    countForSingleHit = true,
    customFeverGain = null,
    isPassiveSatellite = false
  }) {
    const stats = this.sm.computeStats();
    const buffs = this.sm.buffs;
    const comboGain = validatedUnits + comboBonus;

    if (!isPassiveSatellite && validatedUnits > 0) {
      this.activeEntitySamples.push({ t: this.time, count: validatedUnits });
    }

    if (!isPassiveSatellite && comboGain > 0) {
      const vipLvl = this.sm.getDecreeLevel('protocole_vip');
      const vipComboBonus = vipCount * (vipLvl > 0 ? 12 * vipLvl : 2);
      buffs.combo += comboGain + vipComboBonus;
      buffs.comboDecayTimer = stats.comboDecayDuration;
      if (buffs.combo > this.sm.state.bestCombo) {
        this.sm.state.bestCombo = Math.floor(buffs.combo);
      }
      this.checkDailyProgress('bestCombo', Math.floor(buffs.combo));

      if (validatedUnits > 0) {
        this.sm.state.statsTracker.totalStamps += validatedUnits;
        if (countForSingleHit) {
          this.sm.state.statsTracker.maxSingleHit = Math.max(
            this.sm.state.statsTracker.maxSingleHit,
            validatedUnits
          );
        }
      }
      this.sm.state.statsTracker.urgentCaught += urgentHits;
      if (urgentHits > 0) this.checkDailyProgress('urgent', urgentHits);
      if (vipCount > 0 || goldenHit) this.checkDailyProgress('vip', vipCount + (goldenHit ? 1 : 0));

      if (isManual && vipCount > 0 && buffs.feverTimer > 0 && vipLvl > 0) {
        const addSec = Math.min(3.5, 1.8 * vipLvl * vipCount);
        buffs.feverTimer = Math.min(stats.feverMaxCap, buffs.feverTimer + addSec);
      }

      const viralLvl = this.sm.getDecreeLevel('bureaucratie_virale');
      if (viralLvl > 0) {
        const comboStepSize = Math.max(20, 60 - (viralLvl - 1) * 10);
        const step = Math.floor(buffs.combo / comboStepSize);
        if (step > buffs.lastGoldenComboStep) {
          buffs.lastGoldenComboStep = step;
          this.spawnGoldenCourier();
        }
      }

      const urgentLvl = this.sm.getDecreeLevel('urgence_chronometre');
      if (urgentHits > 0) {
        const extraFever = urgentHits * 15 * (1 + urgentLvl);
        if (buffs.feverTimer <= 0) {
          buffs.feverGauge = Math.min(100, buffs.feverGauge + extraFever);
        }
        if (isManual && urgentLvl > 0 && buffs.feverTimer > 0) {
          const addUrgent = Math.min(3.0, 1.5 * urgentLvl * urgentHits);
          buffs.feverTimer = Math.min(stats.feverMaxCap, buffs.feverTimer + addUrgent);
        }
      }

      if (buffs.feverTimer <= 0) {
        const gain =
          customFeverGain !== null ? customFeverGain : isManual ? stats.feverChargeGain : stats.feverChargeGain * 0.16;
        buffs.feverGauge = Math.min(100, buffs.feverGauge + gain);
        if (buffs.feverGauge >= 100) {
          this.activateFeverMode(stats);
        }
      }

      if (this.inspectorChallenge && validatedUnits > 0) {
        this.inspectorChallenge.count += validatedUnits;
        if (this.inspectorChallenge.count >= this.inspectorChallenge.target) {
          this.inspectorChallenge = null;
          buffs.inspectorBuffTimer = 20 * stats.eventDurationMult;
          this.sound.playFeverStart();
          this.callbacks.onChallengeUpdate?.(null);
          this.callbacks.onToast?.('Défi Inspecteur réussi ! Valeur ×4 pendant 20 s !', 'red');
        }
      }
    }

    const res = this.sm.recordValidation(totalPeople, currency, source);
    if (totalPeople > 0) {
      this.validationSamples.push({ t: this.time, count: totalPeople });
    }
    this.recordCurrencySample(currency);
    this.processProgressHooks(res);

    if (this.sm.state.onboardingStep === 0 && this.sm.state.runEntries >= 5) {
      this.sm.state.onboardingStep = 1;
    }

    if (this.sm.state.infiniteMode && validatedUnits > 0) {
      const sectorRes = this.sm.advanceInfiniteSector(validatedUnits);
      if (sectorRes?.cleared) {
        const mutators = ['saboteur_wave', 'chain_surge', 'diplomat_summit', 'blackout_blitz', 'golden_storm'];
        const nextMut = mutators[sectorRes.sector % mutators.length];
        this.infiniteSectorMutator = nextMut;
        this.sound.playSectorClear();
        this.addFloatingText(0, -64, `SECTEUR #${sectorRes.sector} CONQUIS ! +${sectorRes.sealsGained} Sceaux`, '#d97706', 1.32);
        this.callbacks.onToast?.(`Secteur Galactique #${sectorRes.sector} conquis ! +${sectorRes.sealsGained} Sceaux !`, 'red');
        if (sectorRes.sector % 3 === 0 && !this.paperJam) {
          this.cheatTriggerEvent('mega_boss');
        } else if (nextMut === 'blackout_blitz') {
          this.cheatTriggerEvent('blackout');
        } else if (nextMut === 'golden_storm') {
          this.cheatTriggerEvent('golden_rain');
        }
        this.callbacks.onSectorUpdate?.();
      }
    }

    if (goldenHit) {
      buffs.goldenInkTimer = 12 * stats.eventDurationMult;
      if (this.sm.hasSynergy('syn_mediatique')) {
        this.sm.state.seals += 2;
        if (buffs.rushHourTimer > 0) buffs.rushHourTimer += 3;
        if (buffs.strikeTimer > 0) buffs.strikeTimer += 3;
        if (buffs.inspectorBuffTimer > 0) buffs.inspectorBuffTimer += 3;
      }
      this.sound.playEventBell();
      this.addFloatingText(0, -56, 'ENCRE DORÉE ×3 !', '#d97706', 1.3);
      this.callbacks.onToast?.('Coursier Doré tamponné ! Gains ×3 pendant 12 s !', 'red');
    }
  }

  triggerReject(worldX = null, worldY = null, { autoOnlyOrdinary = false } = {}) {
    if (this.paused) return false;
    this.sound.unlock();
    const stats = this.sm.computeStats();
    const zoneRadius = stats.stampRadius + 155;

    let best = null;
    let bestDist = Infinity;
    let anyBadWaiting = false;

    for (const ent of this.entities) {
      const isBad = autoOnlyOrdinary
        ? ent.archetype === 'fraudster'
        : ent.archetype === 'fraudster' || ent.archetype === 'impostor' || ent.archetype === 'saboteur';
      if (ent.state !== 'waiting' || !isBad) continue;
      anyBadWaiting = true;
      if (worldX !== null) {
        const d = Math.hypot(ent.x - worldX, ent.y - worldY);
        if (d <= 205 && d < bestDist) {
          bestDist = d;
          best = ent;
        }
      } else {
        const distCenter = Math.hypot(ent.x, ent.y);
        if (distCenter <= zoneRadius && distCenter < bestDist) {
          bestDist = distCenter;
          best = ent;
        }
      }
    }

    if (!best) {
      if (!autoOnlyOrdinary) {
        this.sound.playReject(false);
        if (anyBadWaiting && worldX === null) {
          this.addFloatingText(0, -54, "Attendez qu'il approche du guichet !", '#d97706', 1.0);
        }
      }
      return false;
    }

    const buffs = this.sm.buffs;
    const chasseurLvl = this.sm.getDecreeLevel('chasseur_fraude');
    const isImpostor = best.archetype === 'impostor';
    const isSaboteur = best.archetype === 'saboteur';
    const isDefuseJackpot = isSaboteur && best.fuseTimer <= 1.6;

    best.state = 'rejected';
    best.vx = -WALL_NX * 265 + (Math.random() - 0.5) * 90;
    best.vy = -WALL_NY * 265 + (Math.random() - 0.5) * 90;
    best.vz = 175;
    best.tumbleSpin = (Math.random() - 0.5) * 20;

    buffs.auditStreak = Math.min(5, buffs.auditStreak + 1);
    const impostorSealMult = stats.ascensionDirective?.impostorSealMult || 1;
    let directSeals = (isImpostor ? 2 * impostorSealMult : 0) + (isDefuseJackpot ? 5 : 0) + chasseurLvl;
    if (isDefuseJackpot) {
      buffs.novaCooldownLeft = 0;
      this.sm.state.statsTracker.saboteursDefused += 1;
      this.sound.playDefuseJackpot();
    }
    if (this.sm.state.doctrine === 'brigade') {
      buffs.rejectSealCounter += 1;
      if (buffs.rejectSealCounter % 2 === 0) directSeals += 1;
    }

    if (this.sm.hasSynergy('syn_brigade')) {
      buffs.novaCooldownLeft = Math.max(0, buffs.novaCooldownLeft - 4);
      let closestCit = null;
      let minDist = Infinity;
      for (const other of this.entities) {
        if (other.state === 'waiting' && other.archetype === 'citizen') {
          const d = Math.hypot(other.x - best.x, other.y - best.y);
          if (d < minDist) {
            minDist = d;
            closestCit = other;
          }
        }
      }
      if (closestCit) {
        closestCit.archetype = 'urgent';
        closestCit.urgentTimer = 6.0;
        closestCit.urgentMax = 6.0;
      }
    }

    if (this.paperJam?.isBoss) {
      this.addFloatingText(this.paperJam.x, this.paperJam.y - 66, "FAILLE D'AUDIT -4 !", '#d97706', 1.2);
      this.hitPaperJam(4, true);
    }

    const updatedStats = this.sm.computeStats();
    const baseMult = isImpostor ? 28 : isSaboteur ? 24 : 14;
    const bounty = Math.ceil(updatedStats.baseEntityValue * baseMult * updatedStats.fraudBountyMult * (1 + chasseurLvl));

    this.sm.state.statsTracker.fraudstersCaught += 1;
    if (directSeals > 0) this.sm.state.seals += directSeals;
    if (this.sm.state.onboardingStep === 3) {
      this.sm.state.onboardingStep = 4;
    }

    this.addInkDecal(best.x, best.y, 24, true, 'REFUSÉ');
    this.spawnShockwave(best.x, best.y, 70, '#d97706', 3);
    this.spawnInkParticles(best.x, best.y, 14, true);
    this.addFloatingText(
      best.x,
      best.y - 44,
      isDefuseJackpot
        ? `DÉSAMORÇAGE PARFAIT ! +5 Sceaux & NOVA`
        : `${isImpostor ? 'FAUX VIP REFUSÉ' : isSaboteur ? 'SABOTEUR STOPPÉ' : 'FRAUDE REFUSÉE'} +${formatNumber(bounty, true)}${
            directSeals > 0 ? ` · +${directSeals} Sceau${directSeals > 1 ? 'x' : ''}` : ''
          }`,
      '#d97706',
      1.18
    );
    this.sound.playReject(true);
    this.checkDailyProgress('frauds', 1);
    this.advanceClause('rejets', 1);

    this.applyValidationProgression({
      validatedUnits: 0,
      comboBonus: isImpostor ? 16 : 12,
      totalPeople: 0,
      currency: bounty,
      source: 'fraud',
      isManual: true,
      countForSingleHit: false,
      customFeverGain: isImpostor ? 28 : 18
    });
    return true;
  }

  triggerTampoNova() {
    if (this.paused) return false;
    const buffs = this.sm.buffs;
    if (buffs.novaCooldownLeft > 0) return false;
    this.sound.unlock();

    const stats = this.sm.computeStats();
    const novaDecreeLvl = this.sm.getDecreeLevel('nova_surcharge');
    buffs.novaCooldownLeft = stats.novaMaxCooldown;
    this.sm.state.statsTracker.novasUsed += 1;
    this.checkDailyProgress('novas', 1);
    if (this.sm.state.onboardingStep === 0) {
      this.sm.state.onboardingStep = 1;
    }

    if (this.paperJam) {
      this.hitPaperJam(5, true);
    }

    // Handle active Fraudsters/Impostors inside Nova wave
    const badWaiting = this.entities.filter(
      (e) => e.state === 'waiting' && (e.archetype === 'fraudster' || e.archetype === 'impostor')
    );
    if (badWaiting.length > 0) {
      const cleanSweep = this.sm.state.posture === 'audit' || this.sm.state.doctrine === 'brigade';
      for (const bad of badWaiting) {
        bad.state = 'rejected';
        bad.vx = -WALL_NX * 250 + (Math.random() - 0.5) * 80;
        bad.vy = -WALL_NY * 250 + (Math.random() - 0.5) * 80;
        bad.vz = 170;
        bad.tumbleSpin = (Math.random() - 0.5) * 18;
      }
      if (cleanSweep) {
        buffs.auditStreak = Math.min(5, buffs.auditStreak + 1);
        const sweepBounty = Math.ceil(stats.baseEntityValue * 18 * stats.fraudBountyMult * badWaiting.length);
        this.sm.state.statsTracker.fraudstersCaught += badWaiting.length;
        this.checkDailyProgress('frauds', badWaiting.length);
        this.applyValidationProgression({
          validatedUnits: 0,
          comboBonus: 8 * badWaiting.length,
          totalPeople: 0,
          currency: sweepBounty,
          source: 'fraud',
          isManual: false,
          countForSingleHit: false,
          customFeverGain: 0
        });
        this.addFloatingText(0, -86, `NOVA AUDIT PROPRE +${formatNumber(sweepBounty, true)} !`, '#d97706', 1.2);
      } else {
        buffs.combo = Math.floor(buffs.combo * 0.85);
        buffs.auditStreak = 0;
        this.addFloatingText(0, -86, 'SCANDALE NOVA ! -15% COMBO', '#d97706', 1.15);
      }
    }

    const targets = this.entities.filter(
      (e) => e.state === 'waiting' && e.archetype !== 'fraudster' && e.archetype !== 'impostor'
    );
    const tapisGlissantLvl = this.sm.getDecreeLevel('tapis_glissant');
    const baseRicochet = tapisGlissantLvl > 0 ? tapisGlissantLvl * (1 + Math.floor(this.sm.getRunLevel('tapis') / 3)) : 0;
    const hasLogistique = this.sm.hasSynergy('syn_logistique');
    const novaSuprematieMult = this.sm.hasSynergy('syn_suprematie') ? 1 + (stats.era.index + 1) * 0.25 : 1;

    let totalCurrency = 0;
    let totalPeople = 0;
    let totalUnits = 0;
    let vipCount = 0;
    let urgentHits = 0;
    let goldenHit = false;
    const critFactor = stats.critMult * (novaDecreeLvl > 0 ? 2 * novaDecreeLvl : 1) * novaSuprematieMult;

    for (const ent of targets) {
      ent.hp = 0;
      const units = ent.batchWeight || 1;
      const ricochetCap = baseRicochet + (ent.isBusPassenger && hasLogistique ? 1 : 0);
      this.launchValidatedEntity(ent, 0, 0, true, ricochetCap);
      let val = stats.baseEntityValue * stats.manualMult * critFactor * units;
      if (this.priorityLane !== null && ent.lane === this.priorityLane) val *= 2.5;
      if (ent.isBusPassenger) val *= stats.busMult * (ent.convoyMult || 1);
      if (ent.archetype === 'vip') {
        val *= stats.vipMult;
        vipCount += 1;
      }
      if (ent.archetype === 'urgent') {
        val *= 5;
        urgentHits += 1;
      }
      if (ent.archetype === 'golden') {
        val *= 22;
        goldenHit = true;
      }
      if (ent.archetype === 'mega') val *= 10;
      totalCurrency += val;
      totalPeople += stats.peoplePerEntity * units * (ent.archetype === 'mega' ? 10 : 1);
      totalUnits += units;
    }

    if (totalUnits > 0) {
      this.applyValidationProgression({
        validatedUnits: totalUnits,
        comboBonus: totalUnits,
        totalPeople,
        currency: totalCurrency,
        source: 'events',
        vipCount,
        urgentHits,
        goldenHit,
        isManual: false,
        countForSingleHit: false
      });
      this.addFloatingText(0, -60, `TAMPO-NOVA ! +${formatNumber(totalCurrency, true)}`, '#e11d48', 1.35);
    } else {
      this.addFloatingText(0, -60, 'TAMPO-NOVA !', '#e11d48', 1.25);
    }

    this.spawnShockwave(0, 0, 360, '#e11d48', 5);
    this.spawnShockwave(0, 0, 240, '#0a0a0a', 3);
    this.spawnInkParticles(0, 0, this.sm.hasSynergy('syn_suprematie') ? 48 : 36, true);
    this.sound.playNova();
    if (!this.sm.state.settings.reducedMotion) {
      this.trauma = 0.9;
      this.zoomPunch = 0.08;
      this.anvilPulse = 1;
      this.hitstopTimer = 0.045;
    }
    return true;
  }

  triggerManualStamp(x, y, { isSeismic = false, isEcho = false, perfectRelease = false, isQuantum = false } = {}) {
    const buffs = this.sm.buffs;
    const stats = this.sm.computeStats();
    const perfectHit = Boolean(isSeismic && perfectRelease);

    if (!isEcho) {
      this.stampPos = { x, y };
      this.stampSlamAnim = 1;
      this.anvilPulse = 1;
      buffs.manualRapidStamps += 1;
      buffs.manualRapidWindow = 3.2;
      this.checkDailyProgress('totalStamps', 1);

      if (perfectHit) {
        buffs.manualOverdriveTimer = Math.max(buffs.manualOverdriveTimer, stats.overdriveDuration);
        this.checkDailyProgress('perfects', 1);
      }

      if (this.sm.state.onboardingStep === 0 && this.sm.state.runEntries >= 5) {
        this.sm.state.onboardingStep = 1;
      }
      if (isSeismic) {
        this.sm.state.statsTracker.seismicStamps += 1;
        this.checkDailyProgress('seismic', 1);
        if (this.sm.state.onboardingStep === 2) {
          this.sm.state.onboardingStep = 3;
          this.spawnCitizen(-20, 40, { archetypeOverride: 'fraudster', statsOverride: stats });
        }
      }

      if (
        this.sm.getMetaLevel('aspiration_gloups') > 0 &&
        buffs.manualRapidStamps >= 8 &&
        buffs.vortexTimer <= 0
      ) {
        const lvl = this.sm.getMetaLevel('aspiration_gloups');
        buffs.vortexTimer = 12 + lvl * 6;
        buffs.manualRapidStamps = 0;
        this.addFloatingText(0, -58, 'VORTEX ADMINISTRATIF !', '#e11d48', 1.3);
        this.sound.playFeverStart();
      }
    }

    const magLvl = this.sm.getDecreeLevel('encre_magnetique');
    if (magLvl > 0 && !isEcho) {
      const pullStrength = 0.25 + magLvl * 0.15;
      const magRange = isSeismic && (this.sm.hasSynergy('syn_sismique') || this.sm.state.doctrine === 'marteau') ? 330 : 220;
      for (const ent of this.entities) {
        if (ent.state !== 'waiting') continue;
        const d = Math.hypot(x - ent.x, y - ent.y);
        if (d > 20 && d < magRange) {
          ent.vx += (x - ent.x) * pullStrength * 4;
          ent.vy += (y - ent.y) * pullStrength * 4;
        }
      }
    }

    if (this.sm.state.doctrine === 'marteau' && perfectHit) {
      for (const ent of this.entities) {
        if (ent.state !== 'waiting') continue;
        const d = Math.hypot(x - ent.x, y - ent.y);
        if (d > 20 && d < 280) {
          ent.vx += (x - ent.x) * 2.2;
          ent.vy += (y - ent.y) * 2.2;
        }
      }
    }

    const hitRadius = isSeismic ? stats.stampRadius * 1.9 * stats.seismicRadiusMult : stats.stampRadius;
    this.collectGoldenDropsAt(x, y, hitRadius + 24);
    if (this.paperJam && Math.hypot(x - this.paperJam.x, y - this.paperJam.y) < hitRadius + 48) {
      this.hitPaperJam(isSeismic ? 4 : 1, true);
    }

    if (!isEcho) {
      buffs.heatGauge = Math.min(100, (buffs.heatGauge || 0) + 10 * (stats.heatGainMult || 1));
      if (buffs.heatGauge >= 100 && buffs.incandescentTimer <= 0) {
        buffs.heatGauge = 0;
        buffs.incandescentTimer = 7;
        this.addFloatingText(0, -66, 'ENCRE INCANDESCENTE !', '#e11d48', 1.28);
        this.sound.playFeverStart();
      }
      if (buffs.incandescentTimer > 0 && this.hotZones.length < 6) {
        this.hotZones.push({
          x,
          y,
          radius: stats.hotZoneRadius || 38,
          life: stats.hotZoneDuration || 4.5,
          maxLife: stats.hotZoneDuration || 4.5,
          tickTimer: 0.1
        });
      }
    }

    if (!isEcho) {
      for (const v of this.vehicles) {
        if (v.state === 'unloading' && !v.expressSealed && Math.hypot(x - v.x, y - v.y) <= hitRadius + 48) {
          this.sealUnloadingVehicle(v, isSeismic);
        }
      }
    }

    const hitCount = this.executeStampImpact(x, y, hitRadius, {
      isManual: true,
      isSeismic,
      isEcho,
      perfectHit,
      customValueMult: isQuantum ? 3 : 1,
      statsOverride: stats
    });

    if (isQuantum) {
      this.spawnShockwave(x, y, hitRadius * 1.65, '#d97706', 4);
      this.addFloatingText(x, y - 56, 'RÉSONANCE ×3 !', '#d97706', 1.24);
    }

    if (!isEcho && !isSeismic) {
      const dblLvl = this.sm.getDecreeLevel('double_tampon');
      if (dblLvl > 0) {
        const chance = 0.3 * dblLvl;
        const guaranteed = Math.floor(chance);
        const rem = chance - guaranteed;
        const totalEchoes = guaranteed + (Math.random() < rem ? 1 : 0);
        for (let e = 0; e < totalEchoes; e += 1) {
          this.pendingEchoes.push({
            x: x + (Math.random() - 0.5) * 18,
            y: y + (Math.random() - 0.5) * 18,
            delay: 0.11 * (e + 1)
          });
        }
      }
      if (stats.quantumEchoChance > 0 && Math.random() < stats.quantumEchoChance) {
        this.pendingEchoes.push({
          x: x + (Math.random() - 0.5) * 14,
          y: y + (Math.random() - 0.5) * 14,
          delay: 0.09,
          isQuantum: true
        });
      }
    }

    return hitCount;
  }

  executeStampImpact(
    x,
    y,
    radius,
    {
      isManual = false,
      isSeismic = false,
      isEcho = false,
      isAuto = false,
      perfectHit = false,
      bonusCritChance = 0,
      bonusRicochet = 0,
      vipBoost = 1,
      customValueMult = 1,
      statsOverride = null
    } = {}
  ) {
    const stats = statsOverride || this.sm.computeStats();
    const buffs = this.sm.buffs;

    const effCritChance = Math.min(
      0.95,
      stats.critChance +
        bonusCritChance +
        (isAuto ? stats.autoCritBonus : 0) +
        (isEcho && this.sm.hasSynergy('syn_echo_explosif') ? 0.35 : 0)
    );
    const isCrit = isSeismic || Math.random() < effCritChance;
    const critMult = isCrit ? stats.critMult : 1;
    let seismicMult = isSeismic ? stats.seismicValueMult : 1;
    if (isSeismic && this.sm.hasSynergy('syn_sismique')) {
      seismicMult *= 1.3;
    }
    const perfectMult = perfectHit ? 2 : 1;

    const hitList = [];
    let crushedFraudType = null;
    let diplomatBoost = 1;
    let diplomatHit = false;

    for (const ent of this.entities) {
      if (ent.state !== 'waiting') continue;
      if (ent.archetype === 'diplomat') {
        const dDip = Math.hypot(ent.x - x, ent.y - y);
        if (isManual && dDip < 22) {
          ent.auraCooldown = 3.5;
          diplomatHit = true;
        } else if (ent.auraCooldown <= 0 && dDip <= (stats.diplomatAuraRadius || 115)) {
          diplomatBoost = Math.max(diplomatBoost, stats.diplomatAuraMult || 3);
        }
        continue;
      }
      const isBad = ent.archetype === 'fraudster' || ent.archetype === 'impostor' || ent.archetype === 'saboteur';
      if (isAuto && isBad) continue;
      if (Math.hypot(ent.x - x, ent.y - y) <= radius + ent.radius) {
        if (isBad && isManual) {
          if (this.cheatNoFraudPenalty) continue;
          crushedFraudType = ent.archetype;
          ent.state = 'rejected';
          ent.vx = -WALL_NX * 210 + (Math.random() - 0.5) * 90;
          ent.vy = -WALL_NY * 210 + (Math.random() - 0.5) * 90;
          ent.vz = 150;
          ent.tumbleSpin = (Math.random() - 0.5) * 18;
          continue;
        }
        if (isBad) continue;
        hitList.push(ent);
      }
    }

    if (diplomatHit) {
      this.sound.playErrorTap();
      this.addFloatingText(x, y - 42, 'INCIDENT DIPLOMATIQUE !', '#2563eb', 1.15);
    }

    if (crushedFraudType) {
      const penalty = crushedFraudType === 'impostor' ? 0.7 : isSeismic ? 0.8 : 0.75;
      buffs.combo = Math.floor(buffs.combo * penalty);
      buffs.auditStreak = 0;
      buffs.swipeMomentum = 0;
      this.sound.playErrorTap();
      this.addFloatingText(
        x,
        y - 46,
        crushedFraudType === 'impostor'
          ? 'FAUX VIP VALIDÉ ! -30% COMBO'
          : isSeismic
          ? 'FRAUDEUR ÉCRASÉ ! -20% COMBO'
          : "ERREUR D'AUDIT ! -25% COMBO",
        '#d97706',
        1.1
      );
    }

    if (isEcho && isCrit && this.sm.hasSynergy('syn_echo_explosif')) {
      this.spawnShockwave(x, y, radius * 1.35, '#e11d48', 3);
    }

    const explLvl = this.sm.getDecreeLevel('encre_explosive');
    if (isCrit && explLvl > 0 && hitList.length > 0) {
      let extra = 0;
      const maxExtra = 6 * explLvl;
      for (const ent of this.entities) {
        const isBad = ent.archetype === 'fraudster' || ent.archetype === 'impostor';
        if (ent.state !== 'waiting' || isBad || hitList.includes(ent)) continue;
        if (Math.hypot(ent.x - x, ent.y - y) <= radius * 1.85) {
          hitList.push(ent);
          extra += 1;
          if (extra >= maxExtra) break;
        }
      }
      this.spawnShockwave(x, y, radius * 1.85, '#e11d48', 3.5);
    }

    for (const ent of this.entities) {
      if (ent.state !== 'waiting') continue;
      const dx = ent.x - x;
      const dy = ent.y - y;
      const dist = Math.hypot(dx, dy);
      if (dist > radius && dist < radius + 75) {
        const push = (1 - (dist - radius) / 75) * (isSeismic ? 220 : 105);
        ent.vx += (dx / (dist || 1)) * push;
        ent.vy += (dy / (dist || 1)) * push;
      }
    }

    let totalCurrency = 0;
    let totalPeople = 0;
    let validatedCount = 0;
    let goldenHit = false;
    let urgentHits = 0;
    let vipCount = 0;
    let priorityHits = 0;

    const tapisGlissantLvl = this.sm.getDecreeLevel('tapis_glissant');
    const baseRicochet = tapisGlissantLvl > 0 ? tapisGlissantLvl * (1 + Math.floor(this.sm.getRunLevel('tapis') / 3)) : 0;
    const hasLogistique = this.sm.hasSynergy('syn_logistique');
    const densityLvl = this.sm.getDecreeLevel('densite_prime');
    const denseThreshold = this.sm.hasSynergy('syn_metropole') ? 7 : 10;
    const denseBonus = hitList.length >= denseThreshold && densityLvl > 0 ? 1 + densityLvl : 1;
    if (denseBonus > 1 && this.sm.hasSynergy('syn_metropole') && buffs.enlargementPartyTimer > 0) {
      buffs.enlargementPartyTimer += 2;
    }

    for (const ent of hitList) {
      if (ent.archetype === 'armored' && ent.hp > (isSeismic ? 4 : 1)) {
        ent.hp -= isSeismic ? 4 : 1;
        this.spawnInkParticles(ent.x, ent.y, 4, false);
        continue;
      }

      const units = ent.batchWeight || 1;
      const wasArmored = ent.archetype === 'armored';
      const ricochetCap = baseRicochet + bonusRicochet + (ent.isBusPassenger && hasLogistique ? 1 : 0);
      this.launchValidatedEntity(ent, x, y, isSeismic, ricochetCap);

      let val =
        stats.baseEntityValue *
        critMult *
        seismicMult *
        denseBonus *
        perfectMult *
        customValueMult *
        diplomatBoost *
        units;
      if (isManual && this.isSwiping && buffs.swipeMomentum > 0) {
        val *= 1 + buffs.swipeMomentum * 0.25;
      }
      if (this.priorityLane !== null && ent.lane === this.priorityLane) {
        val *= 2.5;
        priorityHits += 1;
      }
      if (isManual) val *= stats.manualMult;
      if (isAuto && stats.autoOverclockMult > 1) val *= stats.autoOverclockMult;
      if (ent.isBusPassenger) val *= stats.busMult * (ent.convoyMult || 1);
      if (ent.archetype === 'vip') {
        val *= stats.vipMult * vipBoost;
        vipCount += 1;
      }
      if (ent.archetype === 'urgent') {
        val *= 5;
        urgentHits += 1;
      }
      if (ent.archetype === 'mini_clone') {
        val *= 2.5;
      }
      if (wasArmored) val *= 8;
      if (ent.archetype === 'mega') val *= 10;
      if (ent.archetype === 'golden') {
        goldenHit = true;
        val *= 22;
      }
      if (ent.archetype === 'chain_courier') {
        this.triggerChainReaction(ent, stats, val);
      }
      if (ent.archetype === 'splitter') {
        for (let k = 0; k < 3; k += 1) {
          const ang = (k / 3) * Math.PI * 2 + Math.random() * 0.5;
          const shard = this.spawnCitizen(ent.x + Math.cos(ang) * 42, ent.y + Math.sin(ang) * 42, {
            archetypeOverride: 'mini_clone',
            laneOverride: ent.lane,
            statsOverride: stats
          });
          if (shard) {
            shard.vx = Math.cos(ang) * 90;
            shard.vy = Math.sin(ang) * 90;
          }
        }
      }

      const autoPeopleFactor = isAuto ? stats.autoOverclockMult || 1 : 1;
      totalCurrency += val;
      totalPeople += stats.peoplePerEntity * units * autoPeopleFactor * (ent.archetype === 'mega' ? 10 : 1) * (wasArmored ? 4 : 1);
      validatedCount += units * autoPeopleFactor;
    }

    if (validatedCount > 0) {
      this.applyValidationProgression({
        validatedUnits: validatedCount,
        comboBonus: priorityHits * 2,
        totalPeople,
        currency: totalCurrency,
        source: isAuto ? 'auto' : 'manual',
        vipCount,
        urgentHits,
        goldenHit,
        isManual
      });

      const color = perfectHit || goldenHit ? '#d97706' : isCrit ? '#e11d48' : '#0a0a0a';
      const prefix = perfectHit
        ? 'PARFAIT ×2 '
        : isSeismic
        ? 'SISMIQUE '
        : denseBonus > 1
        ? `BONDÉ ×${denseBonus} `
        : priorityHits > 0
        ? 'VOIE ×2,5 '
        : isCrit && isManual
        ? 'CRIT '
        : '';

      const shouldShowFloat =
        !isAuto || (this.time - this.lastAutoFloatTime >= 0.3 && this.floatingTexts.length < 6);
      if (shouldShowFloat) {
        if (isAuto) this.lastAutoFloatTime = this.time;
        this.addFloatingText(
          x + (Math.random() - 0.5) * 40,
          y - 44,
          `${prefix}+${formatNumber(totalCurrency, true)}`,
          color,
          perfectHit || isCrit || isSeismic ? 1.18 : 0.94
        );
      }

      if (perfectHit) {
        this.spawnShockwave(x, y, radius * 1.35, '#d97706', 3.5);
        this.sound.playVipChime();
      }
      if (isManual) {
        this.advanceClause('combo_burst', validatedCount);
        if (priorityHits > 0) this.advanceClause('voie_express', priorityHits);
        if (perfectHit) this.advanceClause('parfaits', 1);
      }
    }

    const decalText = perfectHit ? 'PARFAIT' : isSeismic ? 'SISMIQUE' : isCrit ? 'CRITIQUE' : isAuto ? 'AUTO' : 'VALIDÉ';
    const decalScale = Math.min(34, isSeismic ? radius * 0.48 : radius * 0.4);
    this.addInkDecal(x, y, decalScale, !isAuto || isCrit, decalText);

    this.spawnShockwave(x, y, radius, isCrit || isSeismic ? '#e11d48' : '#0a0a0a', isSeismic ? 4 : isCrit ? 2.8 : 1.8);
    this.spawnInkParticles(x, y, validatedCount > 0 ? (isSeismic ? 22 : isCrit ? 14 : 7) : 3, isCrit || isManual);

    if (!this.sm.state.settings.reducedMotion) {
      if (isSeismic) {
        this.trauma = Math.min(1, this.trauma + 0.72);
        this.zoomPunch = Math.max(this.zoomPunch, 0.055);
        this.hitstopTimer = 0.045;
      } else if (isManual && validatedCount >= 6) {
        this.trauma = Math.min(1, this.trauma + (isCrit ? 0.34 : 0.16));
        if (isCrit) {
          this.zoomPunch = Math.max(this.zoomPunch, 0.025);
          this.hitstopTimer = 0.026;
        }
      } else if (isManual && !isEcho) {
        this.trauma = Math.min(1, this.trauma + 0.06);
      }
    }

      this.sound.playStamp({ combo: buffs.combo, isCrit, isSeismic, isAuto, hitCount: validatedCount });
      if (diplomatBoost > 1) {
        this.addFloatingText(x, y - 66, `DIPLO ×${diplomatBoost.toFixed(1).replace('.0', '').replace('.', ',')} !`, '#2563eb', 1.15);
      }
      return validatedCount;
    }

    triggerChainReaction(originEnt, stats, baseUnitVal) {
      this.sm.state.statsTracker.chainTriggers += 1;
      this.sound.playChainZap();
      const maxJumps = stats.chainMaxJumps || 4;
      let prev = originEnt;
      let jumps = 0;
      let chainCurr = 0;
      let chainPeople = 0;
      const visited = new Set([originEnt]);
      for (let j = 0; j < maxJumps; j += 1) {
        let nearest = null;
        let bestD = 145;
        for (const cand of this.entities) {
          if (cand.state !== 'waiting' || visited.has(cand)) continue;
          if (cand.archetype === 'fraudster' || cand.archetype === 'impostor' || cand.archetype === 'saboteur' || cand.archetype === 'diplomat') continue;
          const d = Math.hypot(cand.x - prev.x, cand.y - prev.y);
          if (d < bestD) {
            bestD = d;
            nearest = cand;
          }
        }
        if (!nearest) break;
        visited.add(nearest);
        this.chainArcs.push({ x1: prev.x, y1: prev.y, x2: nearest.x, y2: nearest.y, life: 0.35, color: '#9333ea' });
        const units = nearest.batchWeight || 1;
        this.launchValidatedEntity(nearest, prev.x, prev.y, false, 0);
        chainCurr += baseUnitVal * (1.5 + j * 0.25) * units;
        chainPeople += stats.peoplePerEntity * units;
        jumps += units;
        prev = nearest;
      }
      if (jumps > 0) {
        this.applyValidationProgression({
          validatedUnits: jumps,
          comboBonus: jumps,
          totalPeople: chainPeople,
          currency: chainCurr,
          source: 'events',
          isManual: false,
          countForSingleHit: false
        });
        this.addFloatingText(originEnt.x, originEnt.y - 44, `CHAÎNE ×${jumps} !`, '#9333ea', 1.18);
      }
    }

    collectGoldenDropsAt(x, y, radius) {
      let caught = 0;
      for (let i = this.goldenDrops.length - 1; i >= 0; i -= 1) {
        const drop = this.goldenDrops[i];
        if (Math.hypot(drop.x - x, drop.y - y) <= radius) {
          this.goldenDrops.splice(i, 1);
          caught += 1;
          const stats = this.sm.computeStats();
          this.sm.state.seals += 2;
          const bonusCurr = Math.ceil(stats.baseEntityValue * 40);
          this.sm.recordValidation(0, bonusCurr, 'events');
          if (this.sm.buffs.feverTimer <= 0) {
            this.sm.buffs.feverGauge = Math.min(100, this.sm.buffs.feverGauge + 15);
            if (this.sm.buffs.feverGauge >= 100) this.activateFeverMode(stats);
          }
          this.sound.playGoldenCatch();
          this.spawnShockwave(drop.x, drop.y, 48, '#d97706', 2.5);
          this.addFloatingText(drop.x, drop.y - 24, `+2 SCEAUX · +${formatNumber(bonusCurr, true)}`, '#d97706', 1.14);
        }
      }
      return caught;
    }

  recordCurrencySample(amount) {
    if (amount > 0) this.currencySamples.push({ t: this.time, amount });
  }

  activateFeverMode(stats) {
    const buffs = this.sm.buffs;
    buffs.feverGauge = 0;
    buffs.feverTimer = Math.min(stats.feverMaxCap, stats.feverDuration);
    this.sm.state.statsTracker.feversTriggered += 1;
    this.sound.playFeverStart();
    const multLabel = this.sm.hasSynergy('syn_fievre') ? '×3,2' : '×2,5';
    this.addFloatingText(0, -72, `MODE FIÈVRE ${multLabel} !`, '#e11d48', 1.38);
    this.callbacks.onToast?.(`MODE FIÈVRE ${multLabel} ACTIVÉ !`, 'red');
    this.checkAchievementsHook();
  }

  processProgressHooks(res) {
    if (!res) return;
    for (const milestone of res.unlockedMilestones) {
      this.sound.playFeverStart();
      this.callbacks.onMilestone?.(milestone);
    }
    if (res.promotedEra) {
      this.sound.playEraFanfare();
      this.spawnShockwave(0, 0, 260, '#0a0a0a', 4);
      this.spawnShockwave(0, 0, 340, '#e11d48', 4);
      this.spawnShockwave(0, 0, 420, '#d97706', 3.5);
      this.spawnInkParticles(0, 0, 42, true);
      this.eraTransition = {
        t: 0,
        duration: 2.0,
        eraName: res.promotedEra.name,
        eraSub: res.promotedEra.unlockHint || '',
        accentColor: res.promotedEra.accentWall || '#0a0a0a'
      };
      this.callbacks.onEraUp?.(res.promotedEra);
    }
    for (const ach of res.unlockedAchievements) {
      this.sound.playBuy(9);
      this.callbacks.onAchievement?.(ach);
    }
  }

  checkAchievementsHook() {
    const unlocked = this.sm.checkAchievements();
    for (const ach of unlocked) {
      this.sound.playBuy(9);
      this.callbacks.onAchievement?.(ach);
    }
  }

  launchValidatedEntity(ent, originX, originY, isSeismic, bowlingAllowance) {
    ent.state = 'flying';
    ent.bowlingCharges = bowlingAllowance;
    const spread = (Math.random() - 0.5) * 1.15;
    const cos = Math.cos(spread);
    const sin = Math.sin(spread);
    const dirX = WALL_NX * cos - WALL_NY * sin;
    const dirY = WALL_NX * sin + WALL_NY * cos;
    const speed = (isSeismic ? 345 : 215) + Math.random() * 145;
    ent.vx = dirX * speed + (ent.x - originX) * 1.35;
    ent.vy = dirY * speed + (ent.y - originY) * 1.35;
    ent.vz = 155 + Math.random() * 130;
    ent.tumbleSpin = (Math.random() - 0.5) * 16;
  }

  addInkDecal(x, y, radius, isRed, label = 'VALIDÉ') {
    const jitterX = label ? (Math.random() - 0.5) * 26 : 0;
    const jitterY = label ? (Math.random() - 0.5) * 20 : 0;
    this.inkDecals.push({
      x: x + jitterX,
      y: y + jitterY,
      radius,
      angle: (Math.random() - 0.5) * 0.42,
      isRed,
      label,
      life: 1.0,
      maxLife: label ? 2.6 : 4.2
    });
    if (label) {
      let labeledCount = 0;
      for (let i = 0; i < this.inkDecals.length; i += 1) {
        if (this.inkDecals[i].label) labeledCount += 1;
      }
      if (labeledCount > 12) {
        const firstIdx = this.inkDecals.findIndex((d) => Boolean(d.label));
        if (firstIdx !== -1) this.inkDecals.splice(firstIdx, 1);
      }
    }
    while (this.inkDecals.length > 24) this.inkDecals.shift();
  }

  spawnShockwave(x, y, maxRadius, color, lineWidth = 2) {
    if (this.shockwaves.length >= 16) this.shockwaves.shift();
    this.shockwaves.push({
      x,
      y,
      radius: maxRadius * 0.25,
      maxRadius,
      color,
      lineWidth,
      life: 0.3,
      maxLife: 0.3
    });
  }

  spawnInkParticles(x, y, count, hasPaper) {
    const speedLod = (this.sm.state.gameSpeed || 1) >= 3 ? 0.5 : 1;
    const allowed = Math.min(Math.ceil(count * speedLod), Math.max(0, 120 - this.particles.length));
    for (let i = 0; i < allowed; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 75 + Math.random() * 220;
      const isPaper = hasPaper && i % 3 === 0;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: isPaper ? 5 + Math.random() * 4 : 2.2 + Math.random() * 3.4,
        color: isPaper ? '#ffffff' : Math.random() < 0.72 ? '#e11d48' : '#0a0a0a',
        isPaper,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 14,
        life: 0.34 + Math.random() * 0.28,
        maxLife: 0.62
      });
    }
  }

  addFloatingText(x, y, text, color = '#0a0a0a', scale = 1) {
    const statusTags = ['ENCRE DORÉE', 'MODE FIÈVRE', 'VORTEX ADMINISTRATIF'];
    const tag = statusTags.find((prefix) => text.startsWith(prefix));
    if (tag) {
      const existing = this.floatingTexts.find((ft) => ft.text.startsWith(tag));
      if (existing) {
        existing.text = text;
        existing.y = y;
        existing.vy = -40;
        existing.life = existing.maxLife;
        return;
      }
    }

    let adjustedY = y;
    for (let attempt = 0; attempt < 7; attempt += 1) {
      const clash = this.floatingTexts.some(
        (ft) => Math.abs(ft.x - x) < 175 && Math.abs(ft.y - adjustedY) < 28
      );
      if (!clash) break;
      adjustedY -= 30;
    }

    this.floatingTexts.push({
      x,
      y: adjustedY,
      vy: -54,
      text,
      color,
      scale,
      life: 0.85,
      maxLife: 0.85
    });
    while (this.floatingTexts.length > 20) this.floatingTexts.shift();
  }

  spawnGoldenCourier() {
    const startX = -320;
    const startY = 120 + (Math.random() - 0.5) * 120;
    const courier = this.spawnCitizen(startX, startY, { golden: true, forceNormal: true });
    if (courier) {
      this.sound.playEventBell();
      this.callbacks.onToast?.('Coursier Doré repéré ! Tamponnez-le vite !', 'red');
    }
  }

  spawnBus(isHeavyConvoy = false, forceStarter = false) {
    const stats = this.sm.computeStats();
    const tier = isHeavyConvoy ? 4 : Math.max(forceStarter ? 1 : 0, stats.busTier);
    if (tier === 0) return;

    const bays = this.getBayPositions(stats);
    const chosen = bays[Math.random() < 0.5 ? 0 : 1];

    const passengerCount = isHeavyConvoy
      ? 24 + this.sm.getMetaLevel('livraison_lourde') * 8
      : stats.busPassengers + (tier - 1) * 6;

    this.sound.playBusHorn();

    this.vehicles.push({
      tier,
      eraIndex: stats.era.index,
      side: chosen.side,
      x: chosen.x - chosen.side * 290 * WALL_TX,
      y: chosen.y - chosen.side * 290 * WALL_TY,
      bayX: chosen.x,
      bayY: chosen.y,
      state: 'arriving',
      unloadTimer: 0,
      remaining: passengerCount,
      isHeavyConvoy,
      expressSealed: false,
      convoyMult: isHeavyConvoy ? stats.convoyValueMult : 1
    });
  }

  sealUnloadingVehicle(vehicle, isSeismic = false) {
    if (!vehicle || vehicle.state !== 'unloading' || vehicle.expressSealed) return false;
    vehicle.expressSealed = true;

    const rem = Math.max(4, vehicle.remaining);
    vehicle.remaining = 0;
    vehicle.state = 'leaving';

    const stats = this.sm.computeStats();
    const buffs = this.sm.buffs;
    const expressBonus = (vehicle.isHeavyConvoy ? 2.0 : 1.5) * stats.expressSealMult;
    const spawnVisuals = Math.min(rem, 16);
    const baseWeight = Math.floor(rem / spawnVisuals);
    const extraWeight = rem % spawnVisuals;

    if (stats.expressCooldownCut > 0) {
      this.busTimer = Math.max(0.25, this.busTimer * (1 - stats.expressCooldownCut));
      buffs.heavyConvoyTimer = Math.max(1, buffs.heavyConvoyTimer * (1 - stats.expressCooldownCut));
    }

    for (let i = 0; i < spawnVisuals; i += 1) {
      const ang = (i / spawnVisuals) * Math.PI * 2;
      const sx = vehicle.x + Math.cos(ang) * 18 + (Math.random() - 0.5) * 14;
      const sy = vehicle.y + Math.sin(ang) * 12 + (Math.random() - 0.5) * 10;
      const ent = this.spawnCitizen(sx, sy, {
        isBusPassenger: true,
        vipOverride: vehicle.isHeavyConvoy ? Math.random() < 0.55 : Math.random() < 0.12,
        laneOverride: vehicle.side,
        statsOverride: stats
      });
      if (ent) {
        ent.convoyMult = (vehicle.convoyMult || 1) * expressBonus;
        ent.batchWeight = (ent.batchWeight || 1) + (baseWeight + (i < extraWeight ? 1 : 0) - 1);
      }
    }

    this.sm.state.statsTracker.expressConvoysSealed += 1;
    buffs.comboDecayTimer = stats.comboDecayDuration;

    const bonusTag = expressBonus.toFixed(1).replace('.0', '').replace('.', ',');
    if (vehicle.isHeavyConvoy) {
      this.sm.state.seals += 2;
      buffs.combo += 16;
      if (buffs.feverTimer > 0) {
        buffs.feverTimer = Math.min(stats.feverMaxCap, buffs.feverTimer + 2);
      } else {
        buffs.feverGauge = Math.min(100, buffs.feverGauge + 25);
        if (buffs.feverGauge >= 100) this.activateFeverMode(stats);
      }
      this.addFloatingText(vehicle.x, vehicle.y - 42, `CONVOI SCELLÉ ! ×${bonusTag} · +2 Sceaux`, '#d97706', 1.28);
      this.spawnShockwave(vehicle.x, vehicle.y, isSeismic ? 165 : 140, '#d97706', 4);
    } else {
      const bonusSeals = stats.ascensionDirective?.expressBonusSeals || 0;
      if (bonusSeals > 0) {
        this.sm.state.seals += bonusSeals;
      }
      buffs.combo += 10;
      if (buffs.feverTimer > 0) {
        buffs.feverTimer = Math.min(stats.feverMaxCap, buffs.feverTimer + 1.2);
      } else {
        buffs.feverGauge = Math.min(100, buffs.feverGauge + 15);
        if (buffs.feverGauge >= 100) this.activateFeverMode(stats);
      }
      this.addFloatingText(
        vehicle.x,
        vehicle.y - 40,
        `CACHET EXPRESS ! ×${bonusTag}${bonusSeals > 0 ? ` · +${bonusSeals} Sceau${bonusSeals > 1 ? 'x' : ''}` : ''}`,
        '#e11d48',
        1.18
      );
      this.spawnShockwave(vehicle.x, vehicle.y, isSeismic ? 135 : 110, '#e11d48', 3.5);
    }

    if (buffs.combo > this.sm.state.bestCombo) {
      this.sm.state.bestCombo = Math.floor(buffs.combo);
    }
    this.checkDailyProgress('bestCombo', Math.floor(buffs.combo));
    this.advanceClause('express_seal', 1);
    this.addInkDecal(vehicle.x, vehicle.y, 26, true, 'DOUANE');
    this.spawnInkParticles(vehicle.x, vehicle.y, 18, true);
    this.sound.playVipChime();
    return true;
  }

  hitPaperJam(dmg, isManual) {
    if (!this.paperJam) return;
    this.paperJam.hp = Math.max(0, this.paperJam.hp - dmg);
    this.paperJam.hitAnim = 1;
    this.spawnInkParticles(this.paperJam.x, this.paperJam.y, isManual ? 8 : 2, true);
    this.callbacks.onJamUpdate?.(this.paperJam);

    if (this.paperJam.hp <= 0) {
      const { x, y, isBoss } = this.paperJam;
      this.paperJam = null;
      this.callbacks.onJamUpdate?.(null);

      this.sm.state.statsTracker.jamsBroken += 1;
      this.checkDailyProgress('jams', 1);
      if (!this.pointerDown && !this.spaceCharging && this.stampTarget.x === 0 && this.stampTarget.y === -42) {
        this.stampTarget = { x: 0, y: 0 };
      }
      const stats = this.sm.computeStats();
      const burstCount = isBoss ? 150 : 36;
      const burstReward = Math.ceil(burstCount * stats.baseEntityValue * (isBoss ? 6 : 2.8));
      const burstPeople = burstCount * stats.peoplePerEntity;

      const bossMult = stats.ascensionDirective?.bossSupremeMult || 6;
      const bossSeals = 15 * (bossMult >= 8 ? 2 : 1);
      if (isBoss) {
        this.sm.buffs.supremeDecreeTimer = 15 * stats.eventDurationMult;
        this.sm.state.seals += bossSeals;
        this.sm.state.statsTracker.bossesDefeated += 1;
      }

      this.applyValidationProgression({
        validatedUnits: 0,
        comboBonus: isBoss ? 45 : 18,
        totalPeople: burstPeople,
        currency: burstReward,
        source: 'events',
        isManual: false,
        countForSingleHit: false
      });

      for (let i = 0; i < (isBoss ? 28 : 20); i += 1) {
        const ent = this.spawnCitizen(x + (Math.random() - 0.5) * 40, y + (Math.random() - 0.5) * 40, { forceNormal: true });
        if (ent) this.launchValidatedEntity(ent, x, y, true, 0);
      }
      this.spawnShockwave(x, y, isBoss ? 340 : 220, isBoss ? '#d97706' : '#e11d48', 5);
      this.spawnInkParticles(x, y, isBoss ? 48 : 32, true);
      this.addFloatingText(
        x,
        y - 50,
        isBoss ? `MÉGA-AUDIT VAINCU ! DÉCRET ×${bossMult} +${bossSeals} SCEAUX` : `BOURRAGE DÉBLOQUÉ +${formatNumber(burstReward, true)}`,
        isBoss ? '#d97706' : '#e11d48',
        1.3
      );
      this.sound.playEraFanfare();
      if (!this.sm.state.settings.reducedMotion) this.trauma = 0.9;
      this.callbacks.onToast?.(
        isBoss
          ? `MÉGA-AUDIT Ω VAINCU ! Décret Suprême ×${bossMult} (15 s) + ${bossSeals} Sceaux !`
          : 'Bourrage Cerfa-9999 pulvérisé ! Pluie de Timbres !',
        'red'
      );
    }
  }

  triggerRandomEvent() {
    const stats = this.sm.computeStats();
    const choices = ['golden_courier', 'rush_hour', 'paper_jam', 'strike'];
    if (stats.era.index >= 1) {
      choices.push('golden_rain');
    }
    if (stats.era.index >= 2) {
      choices.push('blackout');
    }
    if (stats.era.index >= 4 && !this.paperJam) {
      choices.push('mega_boss', 'mega_boss');
    }
    if (!this.inspectorPending && !this.inspectorChallenge && this.sm.state.runEntries >= 40) {
      choices.push('inspector');
    }
    const picked = choices[Math.floor(Math.random() * choices.length)];
    this.executeRandomEvent(picked, stats);
  }

  executeRandomEvent(picked, statsOverride = null) {
    const stats = statsOverride || this.sm.computeStats();

    if (picked === 'golden_courier') {
      this.spawnGoldenCourier();
    } else if (picked === 'blackout') {
      this.sm.buffs.blackoutTimer = 12 * stats.eventDurationMult;
      this.sound.playBlackoutSwitch(true);
      this.callbacks.onToast?.('PANNE DE COURANT ! Projecteur nocturne : clics ×5 pendant 12 s !', 'red');
    } else if (picked === 'golden_rain') {
      this.sm.buffs.goldenRainTimer = 12 * stats.eventDurationMult;
      this.goldenRainSpawnTimer = 0.1;
      this.sound.playEventBell();
      this.callbacks.onToast?.('PLUIE DORÉE ! Attrapez les Sceaux parachutés pendant 12 s !', 'red');
    } else if (picked === 'rush_hour') {
      this.sm.buffs.rushHourTimer = 18 * stats.eventDurationMult;
      this.spawnBus(false);
      this.sound.playEventBell();
      this.callbacks.onToast?.('HEURE DE POINTE ! Afflux +300 % pendant 18 s !', 'red');
    } else if (picked === 'mega_boss' && !this.paperJam) {
      const bossHp = 14 + stats.autoArmsCount * 5;
      this.paperJam = { x: 0, y: 34, hp: bossHp, maxHp: bossHp, hitAnim: 0, autoHitCooldown: 0, isBoss: true };
      const escortCount = 2 + (stats.ascensionDirective?.bossExtraEscorts || 0);
      for (let i = 0; i < escortCount; i += 1) {
        const spread = (i - (escortCount - 1) * 0.5) * 44;
        const escort = this.spawnCitizen(spread, 55, {
          archetypeOverride: 'impostor',
          quietAudio: i > 0,
          statsOverride: stats
        });
        if (escort) {
          escort.isBossEscort = true;
        }
      }
      if (!this.sm.state.seenBossIntro) {
        this.sm.state.seenBossIntro = true;
        this.sm.save();
      }
      for (let a = 0; a < 3; a += 1) {
        const arm = this.spawnCitizen((a - 1) * 32, 70, {
          archetypeOverride: 'armored',
          statsOverride: stats
        });
        if (arm) {
          arm.hp = 2;
          arm.maxHp = 2;
        }
      }
      this.sound.playEraFanfare();
      this.callbacks.onJamUpdate?.(this.paperJam);
      this.callbacks.onToast?.('CRISE PLANÉTAIRE : MÉGA-AUDIT Ω ! Rejetez les Faux VIP et frappez la pile !', 'red');
    } else if (picked === 'paper_jam' && !this.paperJam) {
      const jamHp = 8 + stats.autoArmsCount * 6;
      this.paperJam = { x: 0, y: 34, hp: jamHp, maxHp: jamHp, hitAnim: 0, autoHitCooldown: 0, isBoss: false };
      this.sound.playEventBell();
      this.callbacks.onJamUpdate?.(this.paperJam);
    } else if (picked === 'strike') {
      this.sm.buffs.strikeTimer = 15 * stats.eventDurationMult;
      this.sound.playEventBell();
      this.callbacks.onToast?.('MANIFESTATION ÉCLAIR ! Gains ×2,2 pendant 15 s !', 'red');
    } else if (picked === 'inspector') {
      this.inspectorPending = { timeLeft: 18 };
      this.sound.playEventBell();
      this.callbacks.onInspectorPrompt?.(this.inspectorPending);
    }
  }

  resolveInspectorChoice(choice) {
    if (!this.inspectorPending) return;
    this.inspectorPending = null;
    this.callbacks.onInspectorPrompt?.(null);

    if (choice === 'challenge') {
      this.inspectorChallenge = { target: 20, count: 0, timeLeft: 6.5 };
      this.sound.playFeverStart();
      this.callbacks.onChallengeUpdate?.(this.inspectorChallenge);
    } else if (choice === 'bribe') {
      const cost = Math.floor(this.sm.state.currency * 0.1);
      this.sm.state.currency = Math.max(0, this.sm.state.currency - cost);
      const bonusSeals = 4 + Math.floor(this.sm.state.reforms * 2);
      this.sm.state.seals += bonusSeals;
      for (let i = 0; i < 6; i += 1) {
        this.spawnFromApproachEdge(1, { vipOverride: true });
      }
      this.sound.playBuy(4);
      this.callbacks.onToast?.(`Pot-de-vin accepté : +${bonusSeals} Sceaux et 6 VIPs en file !`, 'red');
    }
  }

  spawnFraudActor(stats) {
    const lane = Math.floor(Math.random() * 3) - 1;
    const laneOffset = lane * 86 + (Math.random() - 0.5) * 32;
    const depth = 230;
    const targetType = stats.era.index >= 1 && Math.random() < 0.45 ? 'impostor' : 'fraudster';
    return this.spawnCitizen(laneOffset * WALL_TX - depth * WALL_NX, laneOffset * WALL_TY - depth * WALL_NY, {
      archetypeOverride: targetType,
      laneOverride: lane,
      statsOverride: stats
    });
  }

  spawnMinisterialClause(stats) {
    const pool = [
      { type: 'voie_express', title: 'Tamponner 8 dossiers sur la Voie Express', target: 8, timeLeft: 18 },
      { type: 'parfaits', title: 'Réussir 2 Frappes Parfaites ×2', target: 2, timeLeft: 18 },
      { type: 'combo_burst', title: 'Valider 35 dossiers manuellement', target: 35, timeLeft: 18 }
    ];
    if (stats.busTier > 0) {
      pool.push({ type: 'express_seal', title: 'Sceller 1 véhicule (Cachet Express)', target: 1, timeLeft: 20 });
    }
    if (this.queuedFraudCount > 0 || stats.era.index >= 2) {
      pool.push({ type: 'rejets', title: 'Refuser 2 Fraudeurs / Faux VIP', target: 2, timeLeft: 20 });
    }
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    this.activeClause = {
      type: chosen.type,
      title: chosen.title,
      target: chosen.target,
      count: 0,
      timeLeft: chosen.timeLeft,
      maxTime: chosen.timeLeft,
      midSpawnDone: false
    };
    if (chosen.type === 'rejets') {
      const missing = Math.max(0, 2 - this.queuedFraudCount);
      for (let k = 0; k < missing; k += 1) {
        this.spawnFraudActor(stats);
      }
    }
    this.sound.playEventBell();
    this.callbacks.onClauseUpdate?.(this.activeClause);
  }

  advanceClause(type, amount = 1) {
    if (!this.activeClause || this.activeClause.type !== type || amount <= 0) return;
    this.activeClause.count = Math.min(this.activeClause.target, this.activeClause.count + amount);
    if (this.activeClause.count >= this.activeClause.target) {
      const stats = this.sm.computeStats();
      const buffs = this.sm.buffs;
      const sealReward = Math.round(6 * (stats.era.index + 1) * (stats.ascensionDirective?.clauseRewardMult || 1));
      this.sm.state.seals += sealReward;
      this.sm.state.statsTracker.clausesCompleted += 1;
      this.checkAchievementsHook();
      buffs.manualOverdriveTimer = Math.max(buffs.manualOverdriveTimer, 6);
      if (buffs.feverTimer <= 0) {
        buffs.feverGauge = Math.min(100, buffs.feverGauge + 35);
        if (buffs.feverGauge >= 100) {
          this.activateFeverMode(stats);
        }
      }
      this.sound.playClauseComplete();
      this.addFloatingText(0, -68, `CLAUSE VALIDÉE ! +${sealReward} Sceaux`, '#d97706', 1.28);
      this.callbacks.onToast?.(`Clause Ministérielle validée ! +${sealReward} Sceaux & Cadence d'Or !`, 'red');
      this.activeClause = null;
      this.clauseTimer = 24;
      this.callbacks.onClauseUpdate?.(null);
      return;
    }
    this.callbacks.onClauseUpdate?.(this.activeClause);
  }

  startEndingAnimation({ isReplay = false } = {}) {
    this.setPaused(true);
    this.sm.state.endingSeen = true;
    this.sm.save();
    this.endingAnim = {
      active: true,
      t: 0,
      impactDone: false,
      modalShown: false,
      isReplay,
      confetti: []
    };
    this.callbacks.onEndingStart?.();
    this.sound.playVictorySymphony();
  }

  populateEndingConfetti(count) {
    if (!this.endingAnim) return;
    for (let i = 0; i < count; i += 1) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 85 + Math.random() * 290;
      this.endingAnim.confetti.push({
        dx: (Math.random() - 0.5) * 40,
        dy: (Math.random() - 0.5) * 30,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 120,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 10,
        size: 5 + Math.random() * 6,
        isGold: i % 3 === 0,
        isPaper: i % 2 === 0
      });
    }
  }

  updateEndingAnimation(rawDt) {
    const anim = this.endingAnim;
    if (!anim || !anim.active) return;
    const dt = Math.min(rawDt, 0.05);
    anim.t += dt;
    this.trauma = Math.max(0, this.trauma - dt * 2.4);

    if (anim.t >= 2.45 && !anim.impactDone) {
      anim.impactDone = true;
      if (!this.sm.state.settings.reducedMotion) {
        this.trauma = 1.0;
      }
      this.populateEndingConfetti(90);
    }

    for (let i = 0; i < anim.confetti.length; i += 1) {
      const c = anim.confetti[i];
      c.dx += (c.vx + Math.sin(anim.t * 4 + i) * 28) * dt;
      c.dy += c.vy * dt;
      c.vy += 170 * dt;
      c.vx *= 0.985;
      c.vy *= 0.985;
      c.rot += c.rotSpeed * dt;
      if (c.dy > 460) {
        c.dy = -440;
        c.dx = (Math.random() - 0.5) * 900;
        c.vy = 45 + Math.random() * 90;
      }
    }

    if (anim.t >= 4.2 && !anim.modalShown) {
      anim.modalShown = true;
      this.callbacks.onEndingRevealModal?.();
    }
  }

  skipEndingAnimation() {
    if (!this.endingAnim) return;
    this.endingAnim.t = Math.max(this.endingAnim.t, 4.2);
    if (!this.endingAnim.impactDone) {
      this.endingAnim.impactDone = true;
      this.populateEndingConfetti(60);
    }
    if (!this.endingAnim.modalShown) {
      this.endingAnim.modalShown = true;
      this.callbacks.onEndingRevealModal?.();
    }
  }

  finishEndingAnimation() {
    this.endingAnim = null;
  }

  update(rawDt) {
    if (this.endingAnim?.active) {
      this.updateEndingAnimation(rawDt);
    }
    if (this.paused) return;

    if (this.hitstopTimer > 0) {
      this.hitstopTimer = Math.max(0, this.hitstopTimer - rawDt);
      return;
    }

    const dt = Math.min(rawDt, 0.05);
    this.time += dt;
    this.sm.state.statsTracker.playTimeSec += dt;

    const stats = this.sm.computeStats();
    const buffs = this.sm.buffs;

    this.updateArchiveSlotPositions(stats);

    if (stats.era.index >= 1) {
      this.priorityLaneTimer -= dt;
      if (this.priorityLane === null || this.priorityLaneTimer <= 0) {
        const candidates = [-1, 0, 1].filter((l) => l !== this.priorityLane);
        this.priorityLane = candidates[Math.floor(Math.random() * candidates.length)];
        this.priorityLaneTimer = 14;
      }
    } else {
      this.priorityLane = null;
    }

    const targetZoom = Math.max(this.isPortrait ? 0.16 : 0.18, Math.min(1.06, 112 / Math.max(106, stats.stampRadius * 1.15)));
    this.cameraZoom += (targetZoom - this.cameraZoom) * Math.min(1, dt * 4);
    this.zoomPunch = Math.max(0, this.zoomPunch - dt * 0.35);
    this.anvilPulse = Math.max(0, this.anvilPulse - dt * 8);

    const perpLvl = this.sm.getDecreeLevel('fievre_perpetuelle');
    if (buffs.feverTimer > 0 && perpLvl > 0) {
      buffs.comboDecayTimer = stats.comboDecayDuration;
      const before = Math.floor(buffs.combo);
      buffs.combo += 3 * perpLvl * dt;
      if (Math.floor(buffs.combo) > before) {
        const floored = Math.floor(buffs.combo);
        if (floored > this.sm.state.bestCombo) {
          this.sm.state.bestCombo = floored;
        }
        this.checkDailyProgress('bestCombo', floored);
      }
    } else if (buffs.comboDecayTimer > 0) {
      buffs.comboDecayTimer -= dt;
      if (buffs.comboDecayTimer <= 0) {
        if (buffs.combo >= 20) this.sound.playComboBreak();
        buffs.combo = 0;
        buffs.lastGoldenComboStep = 0;
      }
    }

    if (buffs.feverTimer > 0) buffs.feverTimer = Math.max(0, buffs.feverTimer - dt);
    if (buffs.rushHourTimer > 0) buffs.rushHourTimer = Math.max(0, buffs.rushHourTimer - dt);
    if (buffs.goldenInkTimer > 0) buffs.goldenInkTimer = Math.max(0, buffs.goldenInkTimer - dt);
    if (buffs.inspectorBuffTimer > 0) buffs.inspectorBuffTimer = Math.max(0, buffs.inspectorBuffTimer - dt);
    if (buffs.enlargementPartyTimer > 0) buffs.enlargementPartyTimer = Math.max(0, buffs.enlargementPartyTimer - dt);
    if (buffs.strikeTimer > 0) buffs.strikeTimer = Math.max(0, buffs.strikeTimer - dt);
    if (buffs.manualOverdriveTimer > 0) buffs.manualOverdriveTimer = Math.max(0, buffs.manualOverdriveTimer - dt);
    if (buffs.supremeDecreeTimer > 0) buffs.supremeDecreeTimer = Math.max(0, buffs.supremeDecreeTimer - dt);
    if (buffs.blackoutTimer > 0) {
      const prevB = buffs.blackoutTimer;
      buffs.blackoutTimer = Math.max(0, buffs.blackoutTimer - dt);
      if (prevB > 0 && buffs.blackoutTimer === 0) {
        this.sm.state.statsTracker.blackoutsSurvived += 1;
        this.sound.playBlackoutSwitch(false);
        this.checkAchievementsHook();
      }
    }
    if (buffs.goldenRainTimer > 0) {
      buffs.goldenRainTimer = Math.max(0, buffs.goldenRainTimer - dt);
      this.goldenRainSpawnTimer -= dt;
      if (this.goldenRainSpawnTimer <= 0 && this.goldenDrops.length < 10) {
        this.goldenRainSpawnTimer = 1.1;
        this.goldenDrops.push({
          x: (Math.random() - 0.5) * 260,
          y: -210,
          vy: 52 + Math.random() * 24,
          life: 6.5,
          maxLife: 6.5,
          swayPhase: Math.random() * Math.PI * 2
        });
      }
    }
    if (buffs.incandescentTimer > 0) {
      buffs.incandescentTimer = Math.max(0, buffs.incandescentTimer - dt);
    }
    if (buffs.swipeDecayTimer > 0) {
      buffs.swipeDecayTimer -= dt;
      if (buffs.swipeDecayTimer <= 0) {
        buffs.swipeMomentum = 0;
      }
    }
    if (this.eraTransition) {
      this.eraTransition.t += dt;
      if (this.eraTransition.t >= this.eraTransition.duration) {
        this.eraTransition = null;
      }
    }
    if (buffs.novaCooldownLeft > 0) buffs.novaCooldownLeft = Math.max(0, buffs.novaCooldownLeft - dt);
    if (buffs.postureCooldownLeft > 0) buffs.postureCooldownLeft = Math.max(0, buffs.postureCooldownLeft - dt);
    if (buffs.vortexTimer > 0) {
      buffs.vortexTimer = Math.max(0, buffs.vortexTimer - dt);
      this.vortexAngle += dt * 4.5;
    }
    if (buffs.manualRapidWindow > 0) {
      buffs.manualRapidWindow -= dt;
      if (buffs.manualRapidWindow <= 0) buffs.manualRapidStamps = 0;
    }

    this.trauma = Math.max(0, this.trauma - dt * 2.6);
    this.stampSlamAnim = Math.max(0, this.stampSlamAnim - dt * 6.2);
    if (this.paperJam && !this.pointerDown && !this.spaceCharging && this.stampSlamAnim < 0.05) {
      this.stampTarget = { x: 0, y: -42 };
    }
    this.stampPos.x += (this.stampTarget.x - this.stampPos.x) * Math.min(1, dt * 18);
    this.stampPos.y += (this.stampTarget.y - this.stampPos.y) * Math.min(1, dt * 18);
    if (this.paperJam) {
      this.paperJam.hitAnim = Math.max(0, this.paperJam.hitAnim - dt * 8);
      this.paperJam.autoHitCooldown = Math.max(0, this.paperJam.autoHitCooldown - dt);
    }

    if (this.pointerDown || this.spaceCharging) {
      if (this.pointerDown && this.isSwiping) {
        this.swipeCooldown -= dt;
        if (this.swipeCooldown <= 0) {
          this.swipeCooldown = 0.11;
          const target = this.clampStampTarget(this.pointerWorld.x, this.pointerWorld.y);
          this.triggerManualStamp(target.x, target.y, { isSeismic: false, isEcho: false });
        }
      } else {
        this.holdTime += dt;
        const progress = Math.min(1, this.holdTime / stats.seismicChargeTime);
        if (this.holdTime > 0.12 && progress < 1) {
          this.sound.playSeismicChargeTick(progress);
        }
        if (!this.seismicReadySoundPlayed && progress >= 1) {
          this.seismicReadySoundPlayed = true;
          this.sound.playBuy(7);
        }
      }
    }

    for (let i = this.pendingEchoes.length - 1; i >= 0; i -= 1) {
      this.pendingEchoes[i].delay -= dt;
      if (this.pendingEchoes[i].delay <= 0) {
        const echo = this.pendingEchoes.splice(i, 1)[0];
        this.triggerManualStamp(echo.x, echo.y, {
          isSeismic: false,
          isEcho: true,
          isQuantum: Boolean(echo.isQuantum)
        });
      }
    }

    this.spawnAccumulator += Math.min(18, stats.spawnRatePerSec) * dt;
    while (this.spawnAccumulator >= 1) {
      this.spawnAccumulator -= 1;
      const useFiveLanes = stats.stampRadius >= 220;
      const lane = useFiveLanes ? Math.floor(Math.random() * 5) - 2 : Math.floor(Math.random() * 3) - 1;
      const laneOffset = lane * 86 + (Math.random() - 0.5) * 40;
      const depth = 250 + Math.random() * 90;
      const spawned = this.spawnCitizen(laneOffset * WALL_TX - depth * WALL_NX, laneOffset * WALL_TY - depth * WALL_NY, {
        laneOverride: lane,
        statsOverride: stats
      });
      if (spawned && stats.spawnDensityMult > 1) {
        spawned.batchWeight = (spawned.batchWeight || 1) * stats.spawnDensityMult;
      }
    }

    if (stats.satellitePassiveRate > 0 && this.activeEntitiesPerSec > 0) {
      this.satelliteTimer -= dt;
      if (this.satelliteTimer <= 0) {
        this.satelliteTimer = 0.5;
        const passiveUnits = Math.max(
          1,
          Math.round(this.activeEntitiesPerSec * 0.5 * stats.satellitePassiveRate)
        );
        this.applyValidationProgression({
          validatedUnits: passiveUnits,
          totalPeople: passiveUnits * stats.peoplePerEntity,
          currency: passiveUnits * stats.baseEntityValue,
          source: 'auto',
          isManual: false,
          countForSingleHit: false,
          isPassiveSatellite: true
        });
      }
    }

    if (stats.autoAuditInterval < Infinity && this.queuedFraudInZoneCount > 0) {
      this.autoAuditTimer -= dt;
      if (this.autoAuditTimer <= 0) {
        if (this.triggerReject(null, null, { autoOnlyOrdinary: true })) {
          this.autoAuditTimer = stats.autoAuditInterval;
        } else {
          this.autoAuditTimer = 0.5;
        }
      }
    }

    if (this.pendingStarterConvoy || stats.busTier > 0) {
      this.busTimer -= dt;
      if (this.busTimer <= 0) {
        const forceStarter = this.pendingStarterConvoy;
        this.pendingStarterConvoy = false;
        this.busTimer = stats.busInterval;
        this.spawnBus(false, forceStarter);
      }
    }

    if (this.sm.getMetaLevel('livraison_lourde') > 0) {
      buffs.heavyConvoyTimer -= dt;
      if (buffs.heavyConvoyTimer <= 0) {
        buffs.heavyConvoyTimer = 90;
        this.spawnBus(true);
        this.callbacks.onToast?.('Convoi blindé ministériel en approche !', 'red');
      }
    }

    if (this.sm.state.onboardingStep >= 4) {
      this.eventTimer -= dt * stats.eventFrequencyMult;
      if (this.eventTimer <= 0) {
        this.eventTimer = 25 + Math.random() * 14;
        this.triggerRandomEvent();
      }
    }

    if (this.inspectorPending) {
      this.inspectorPending.timeLeft -= dt;
      this.callbacks.onInspectorPrompt?.(this.inspectorPending);
      if (this.inspectorPending.timeLeft <= 0) {
        this.inspectorPending = null;
        this.callbacks.onInspectorPrompt?.(null);
        this.callbacks.onToast?.("L'inspecteur est reparti sans dossier.");
      }
    }
    if (this.inspectorChallenge) {
      this.inspectorChallenge.timeLeft -= dt;
      this.callbacks.onChallengeUpdate?.(this.inspectorChallenge);
      if (this.inspectorChallenge.timeLeft <= 0) {
        this.inspectorChallenge = null;
        this.callbacks.onChallengeUpdate?.(null);
        this.callbacks.onToast?.('Temps écoulé pour le défi Inspecteur.');
      }
    }

    if (this.activeClause) {
      this.activeClause.timeLeft -= dt;
      if (
        this.activeClause.type === 'rejets' &&
        !this.activeClause.midSpawnDone &&
        this.activeClause.timeLeft <= 12 &&
        this.activeClause.count + this.queuedFraudCount < this.activeClause.target
      ) {
        this.activeClause.midSpawnDone = true;
        this.spawnFraudActor(stats);
      }
      this.callbacks.onClauseUpdate?.(this.activeClause);
      if (this.activeClause.timeLeft <= 0) {
        this.activeClause = null;
        this.clauseTimer = 22;
        this.callbacks.onClauseUpdate?.(null);
      }
    } else if (stats.era.index >= 1 && !this.inspectorChallenge && !this.inspectorPending && !this.endingAnim?.active) {
      this.clauseTimer -= dt;
      if (this.clauseTimer <= 0) {
        this.spawnMinisterialClause(stats);
      }
    }

    this.autoBuyTimer -= dt;
    if (this.autoBuyTimer <= 0) {
      this.autoBuyTimer = 0.6;
      const boughtId = this.sm.tryAutoBuy();
      if (boughtId) this.sound.playBuy(2);
    }

    this.updateVehicles(dt);
    this.updateEntities(dt, stats);
    this.updateAutoArms(dt, stats);
    this.updateEffects(dt);
    this.updateArchiveTowers(dt);

    const cutoff = this.time - 15;
    while (this.validationSamples.length > 0 && this.validationSamples[0].t < cutoff) {
      this.validationSamples.shift();
    }
    let recentTotal = 0;
    for (const s of this.validationSamples) recentTotal += s.count;
    const windowLen = Math.min(15, Math.max(3, this.time));
    this.entriesPerMin = (recentTotal / windowLen) * 60;

    const activeCutoff = this.time - 10;
    while (this.activeEntitySamples.length > 0 && this.activeEntitySamples[0].t < activeCutoff) {
      this.activeEntitySamples.shift();
    }
    let recentActiveUnits = 0;
    for (let i = 0; i < this.activeEntitySamples.length; i += 1) {
      recentActiveUnits += this.activeEntitySamples[i].count;
    }
    const activeWin = Math.min(10, Math.max(3, this.time));
    this.activeEntitiesPerSec = recentActiveUnits / activeWin;

    const cCutoff = this.time - 10;
    while (this.currencySamples.length > 0 && this.currencySamples[0].t < cCutoff) {
      this.currencySamples.shift();
    }
    let recentCurrency = 0;
    for (const cs of this.currencySamples) recentCurrency += cs.amount;
    const cWin = Math.min(10, Math.max(2, this.time));
    this.currencyPerSec = recentCurrency / cWin;
  }

  updateArchiveTowers(dt) {
    const score = Math.log10(Math.max(1, this.sm.state.runEntries + 1)) * 7;
    for (let i = 0; i < this.archiveStacks.length; i += 1) {
      const targetH = Math.min(46, Math.max(0, score - i * 1.4) * 3.5);
      this.archiveStacks[i].height += (targetH - this.archiveStacks[i].height) * Math.min(1, dt * 4);
    }
  }

  updateVehicles(dt) {
    for (let i = this.vehicles.length - 1; i >= 0; i -= 1) {
      const v = this.vehicles[i];
      if (v.state === 'arriving') {
        const dx = v.bayX - v.x;
        const dy = v.bayY - v.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 6) {
          v.x = v.bayX;
          v.y = v.bayY;
          v.state = 'unloading';
        } else {
          v.x += (dx / dist) * 265 * dt;
          v.y += (dy / dist) * 265 * dt;
        }
      } else if (v.state === 'unloading') {
        v.unloadTimer -= dt;
        if (v.unloadTimer <= 0 && v.remaining > 0) {
          v.unloadTimer = 0.055;
          const batch = Math.min(3, v.remaining);
          v.remaining -= batch;
          for (let b = 0; b < batch; b += 1) {
            const ent = this.spawnCitizen(
              v.x + (Math.random() - 0.5) * 24,
              v.y + (Math.random() - 0.5) * 24,
              {
                isBusPassenger: true,
                vipOverride: v.isHeavyConvoy && Math.random() < 0.35,
                laneOverride: v.side
              }
            );
            if (ent) ent.convoyMult = v.convoyMult || 1;
          }
        }
        if (v.remaining <= 0) v.state = 'leaving';
      } else {
        v.x += v.side * 300 * WALL_TX * dt;
        v.y += v.side * 300 * WALL_TY * dt;
        if (Math.hypot(v.x, v.y) > 840) {
          this.vehicles.splice(i, 1);
        }
      }
    }
  }

  updateAutoArms(dt, stats) {
    const isUsine = this.sm.state.doctrine === 'usine';
    for (let i = 0; i < stats.autoArmsCount; i += 1) {
      const arm = this.autoArmStates[i];
      arm.slamAnim = Math.max(0, arm.slamAnim - dt * 6);
      arm.timer -= dt;
      if (arm.timer <= 0) {
        arm.timer = isUsine && i % 4 === 1 ? stats.autoInterval * 0.74 : stats.autoInterval;
        const target = this.findDenseClusterTarget(arm.angle, isUsine && i % 4 === 0, stats);
        if (target) {
          arm.targetX = target.x;
          arm.targetY = target.y;
          arm.slamAnim = 1;
          this.executeStampImpact(target.x, target.y, stats.stampRadius * 0.72, {
            isAuto: true,
            isManual: false,
            bonusCritChance: isUsine && i % 4 === 2 ? 0.3 : 0,
            bonusRicochet: isUsine && i % 4 === 3 ? 1 : 0,
            vipBoost: isUsine && i % 4 === 0 ? 1.5 : 1,
            statsOverride: stats
          });
          if (
            this.paperJam &&
            this.paperJam.autoHitCooldown <= 0 &&
            Math.hypot(target.x - this.paperJam.x, target.y - this.paperJam.y) < 110
          ) {
            this.paperJam.autoHitCooldown = 0.45;
            this.hitPaperJam(0.25, false);
          }
        }
      }
    }
  }

  /**
   * Scales search radius dynamically with enlarged stampRadius using zero-GC spatial integer grid.
   */
  findDenseClusterTarget(preferredAngle = null, preferVip = false, statsOverride = null) {
    const stats = statsOverride || this.sm.computeStats();
    const isSectorRestricted = preferredAngle !== null;
    const gantryR = stats.stampRadius + 24;
    const maxSearchDist = Math.max(185, stats.stampRadius + 16);
    const mountX = isSectorRestricted ? Math.cos(preferredAngle) * gantryR : 0;
    const mountY = isSectorRestricted ? Math.sin(preferredAngle) * gantryR : 0;
    const anchorX = mountX * 0.58;
    const anchorY = mountY * 0.58;

    let best = null;
    let bestScore = -1;

    for (let i = 0; i < this.entities.length; i += 1) {
      const ent = this.entities[i];
      const isBad = ent.archetype === 'fraudster' || ent.archetype === 'impostor';
      if (ent.state !== 'waiting' || isBad) continue;
      const distOrigin = Math.hypot(ent.x, ent.y);
      if (distOrigin > maxSearchDist) continue;

      if (isSectorRestricted) {
        if (Math.hypot(ent.x - mountX, ent.y - mountY) > gantryR * 1.18) continue;
        if (distOrigin > 45) {
          const entAngle = Math.atan2(ent.y, ent.x);
          const diff = Math.abs(Math.atan2(Math.sin(entAngle - preferredAngle), Math.cos(entAngle - preferredAngle)));
          if (diff > 1.25) continue;
        }
      }

      const gx = Math.max(1, Math.min(1022, Math.floor(ent.x / GRID_CELL) + GRID_OFFSET));
      const gy = Math.max(1, Math.min(1022, Math.floor(ent.y / GRID_CELL) + GRID_OFFSET));
      let neighbors = 0;
      for (let ox = -1; ox <= 1; ox += 1) {
        const xShifted = (gx + ox) << 10;
        for (let oy = -1; oy <= 1; oy += 1) {
          const cell = this.gridBuckets.get(xShifted | (gy + oy));
          if (!cell || cell.length === 0) continue;
          for (let c = 0; c < cell.length; c += 1) {
            const other = cell[c];
            const dx = other.x - ent.x;
            const dy = other.y - ent.y;
            if (other !== ent && dx * dx + dy * dy <= 2704) {
              neighbors += other.batchWeight || 1;
            }
          }
        }
      }

      const distAnchor = isSectorRestricted ? Math.hypot(ent.x - anchorX, ent.y - anchorY) : 0;
      const score =
        neighbors * (isSectorRestricted ? 18 : 28) +
        (maxSearchDist + 20 - distOrigin) * 0.6 -
        distAnchor * 0.65 +
        (ent.archetype === 'vip' ? (preferVip ? 90 : 30) : 0) +
        (ent.archetype === 'urgent' ? 22 : 0);

      if (score > bestScore) {
        bestScore = score;
        best = ent;
      }
    }
    return best ? { x: best.x, y: best.y } : null;
  }

  updateEntities(dt, stats) {
    const buffs = this.sm.buffs;
    const gateHalf = Math.max(92, stats.stampRadius * 1.12);
    const vortexActive = buffs.vortexTimer > 0;
    const zoneRadiusSq = (stats.stampRadius + 155) ** 2;
    const brigadeScan = this.sm.state.doctrine === 'brigade' && stats.autoArmsCount >= 1;
    const detector = this.getBrigadeDetectorCenter(stats);
    const detectorRadiusSq = detector.radius * detector.radius;
    const hasLogistique = this.sm.hasSynergy('syn_logistique');

    this.clearSpatialGrid();
    let waitingCount = 0;
    let waitingVisuals = 0;
    let vipWaiting = 0;
    let fraudWaiting = 0;
    let fraudInZone = 0;

    for (let i = 0; i < this.entities.length; i += 1) {
      const ent = this.entities[i];
      ent.age += dt;
      if (ent.state === 'waiting') {
        waitingVisuals += 1;
        waitingCount += ent.batchWeight || 1;
        if (ent.archetype === 'vip') vipWaiting += 1;
        if (ent.archetype === 'fraudster' || ent.archetype === 'impostor' || ent.archetype === 'saboteur') {
          fraudWaiting += 1;
          if (ent.x * ent.x + ent.y * ent.y <= zoneRadiusSq) fraudInZone += 1;
        }
        if (ent.archetype === 'diplomat' && ent.auraCooldown > 0) {
          ent.auraCooldown = Math.max(0, ent.auraCooldown - dt);
        }
        if (ent.archetype === 'saboteur' && ent.fuseTimer > 0) {
          ent.fuseTimer -= dt;
          if (ent.fuseTimer <= 0) {
            ent.state = 'rejected';
            ent.vx = (Math.random() - 0.5) * 220;
            ent.vy = -180;
            ent.vz = 180;
            if (!this.cheatNoFraudPenalty) {
              buffs.combo = Math.floor(buffs.combo * 0.8);
              buffs.auditStreak = 0;
              if (!this.sm.state.settings.reducedMotion) this.trauma = Math.min(1, this.trauma + 0.55);
              this.sound.playErrorTap();
              this.spawnShockwave(ent.x, ent.y, 110, '#e11d48', 4);
              this.addFloatingText(ent.x, ent.y - 36, 'SABOTEUR EXPLOSÉ ! -20% COMBO', '#e11d48', 1.2);
            }
          }
        }
        if (ent.archetype === 'urgent' && ent.urgentTimer > 0) {
          ent.urgentTimer -= dt;
          if (ent.urgentTimer <= 0) ent.archetype = 'citizen';
        }
        this.insertIntoSpatialGrid(ent);
      }
    }

    this.queuedCount = waitingCount;
    this.waitingVisualCount = waitingVisuals;
    this.queuedVipCount = vipWaiting;
    this.queuedFraudCount = fraudWaiting;
    this.queuedFraudInZoneCount = fraudInZone;

    let ricochetUnits = 0;
    let ricochetCurrency = 0;
    let ricochetPeople = 0;
    let ricochetTexts = 0;

    for (let i = this.entities.length - 1; i >= 0; i -= 1) {
      const ent = this.entities[i];

      if (ent.state === 'waiting') {
        if (ent.archetype === 'golden' || ent.archetype === 'diplomat') {
          const speed = ent.archetype === 'diplomat' ? stats.walkSpeed * 0.65 : 125;
          ent.x += speed * WALL_TX * dt;
          ent.y += speed * WALL_TY * dt + Math.sin(ent.age * 7) * 24 * dt;
          ent.walkPhase += dt * (ent.archetype === 'diplomat' ? 11 : 16);
          if (ent.x > 390 || ent.age > 11) this.entities.splice(i, 1);
          continue;
        }

        const signed = this.getWallSignedDist(ent.x, ent.y);
        const depth = -signed;
        const laneSpan = Math.min(72, gateHalf * 0.58);
        const laneTargetAlong = ent.lane * laneSpan;
        const laneTargetDepth = depth > 68 ? 52 : 24;
        const targetX = laneTargetAlong * WALL_TX - laneTargetDepth * WALL_NX;
        const targetY = laneTargetAlong * WALL_TY - laneTargetDepth * WALL_NY;

        const toX = targetX - ent.x;
        const toY = targetY - ent.y;
        const dist = Math.hypot(toX, toY) || 1;
        let desiredSpeed = stats.walkSpeed * (ent.archetype === 'urgent' ? 1.25 : 1);

        if (brigadeScan && (ent.archetype === 'fraudster' || ent.archetype === 'impostor')) {
          const fdx = ent.x - detector.x;
          const fdy = ent.y - detector.y;
          if (fdx * fdx + fdy * fdy < detectorRadiusSq) desiredSpeed *= 0.35;
        }

        if (this.paperJam) {
          const jdx = ent.x - this.paperJam.x;
          const jdy = ent.y - this.paperJam.y;
          if (jdx * jdx + jdy * jdy < 13225) desiredSpeed *= 0.2;
        }

        if (vortexActive && ent.x * ent.x + ent.y * ent.y < 90000) {
          const d0 = Math.hypot(ent.x, ent.y) || 1;
          const swirlX = ent.y / d0;
          const swirlY = -ent.x / d0;
          ent.vx += ((-ent.x / d0) * 240 + swirlX * 130 - ent.vx) * Math.min(1, dt * 6);
          ent.vy += ((-ent.y / d0) * 240 + swirlY * 130 - ent.vy) * Math.min(1, dt * 6);
        } else {
          if (dist < 18) desiredSpeed *= 0.22;
          ent.vx += ((toX / dist) * desiredSpeed - ent.vx) * Math.min(1, dt * 5);
          ent.vy += ((toY / dist) * desiredSpeed - ent.vy) * Math.min(1, dt * 5);
        }

        const gx = Math.max(1, Math.min(1022, Math.floor(ent.x / GRID_CELL) + GRID_OFFSET));
        const gy = Math.max(1, Math.min(1022, Math.floor(ent.y / GRID_CELL) + GRID_OFFSET));
        let sepChecks = 0;
        for (let ox = -1; ox <= 1 && sepChecks < 10; ox += 1) {
          const xShifted = (gx + ox) << 10;
          for (let oy = -1; oy <= 1 && sepChecks < 10; oy += 1) {
            const cell = this.gridBuckets.get(xShifted | (gy + oy));
            if (!cell || cell.length === 0) continue;
            for (let c = 0; c < cell.length; c += 1) {
              const other = cell[c];
              if (other === ent) continue;
              sepChecks += 1;
              const dx = ent.x - other.x;
              const dy = ent.y - other.y;
              const dSq = dx * dx + dy * dy;
              const minSep = ent.radius + other.radius + 3.5;
              if (dSq > 0.01 && dSq < minSep * minSep) {
                const d = Math.sqrt(dSq);
                const push = ((minSep - d) / minSep) * 165 * dt;
                ent.vx += (dx / d) * push * 8.5;
                ent.vy += (dy / d) * push * 8.5;
              }
              if (sepChecks >= 10) break;
            }
          }
        }

        ent.x += ent.vx * dt;
        ent.y += ent.vy * dt;
        ent.walkPhase += Math.hypot(ent.vx, ent.vy) * dt * 0.25;

        const along = this.getWallAlongDist(ent.x, ent.y);
        const postSigned = this.getWallSignedDist(ent.x, ent.y);
        if (Math.abs(along) > gateHalf && postSigned > -ent.radius) {
          const pushOut = postSigned + ent.radius;
          ent.x -= WALL_NX * pushOut;
          ent.y -= WALL_NY * pushOut;
        } else if (postSigned > 18) {
          ent.x -= WALL_NX * (postSigned - 18);
          ent.y -= WALL_NY * (postSigned - 18);
        }
      } else if (ent.state === 'flying' || ent.state === 'rejected') {
        ent.x += ent.vx * dt;
        ent.y += ent.vy * dt;
        ent.z += ent.vz * dt;
        ent.vz -= 640 * dt;
        ent.tumbleAngle += ent.tumbleSpin * dt;

        if (ent.state === 'flying' && ent.bowlingCharges > 0 && ent.z < 36) {
          const rgx = Math.max(1, Math.min(1022, Math.floor(ent.x / GRID_CELL) + GRID_OFFSET));
          const rgy = Math.max(1, Math.min(1022, Math.floor(ent.y / GRID_CELL) + GRID_OFFSET));
          for (let ox = -1; ox <= 1 && ent.bowlingCharges > 0; ox += 1) {
            const xShifted = (rgx + ox) << 10;
            for (let oy = -1; oy <= 1 && ent.bowlingCharges > 0; oy += 1) {
              const cell = this.gridBuckets.get(xShifted | (rgy + oy));
              if (!cell || cell.length === 0) continue;
              for (let c = 0; c < cell.length; c += 1) {
                const other = cell[c];
                const isBad = other.archetype === 'fraudster' || other.archetype === 'impostor';
                if (other.state !== 'waiting' || isBad) continue;
                const rdx = other.x - ent.x;
                const rdy = other.y - ent.y;
                if (rdx * rdx + rdy * rdy < 324) {
                  ent.bowlingCharges -= 1;
                  if (hasLogistique) {
                    this.chainArcs.push({
                      x1: ent.x,
                      y1: ent.y - ent.z,
                      x2: other.x,
                      y2: other.y,
                      life: 0.22,
                      maxLife: 0.22
                    });
                  }
                  const units = other.batchWeight || 1;
                  this.launchValidatedEntity(other, ent.x, ent.y, false, 0);
                  const bonusVal = Math.ceil(stats.baseEntityValue * units);
                  ricochetUnits += units;
                  ricochetCurrency += bonusVal;
                  ricochetPeople += stats.peoplePerEntity * units;
                  if (ricochetTexts < 2) {
                    ricochetTexts += 1;
                    this.addFloatingText(other.x, other.y - 26, `+${formatNumber(bonusVal, true)}`, '#e11d48', 0.9);
                  }
                  if (ent.bowlingCharges <= 0) break;
                }
              }
            }
          }
        }

        if (ent.z <= 0) {
          ent.z = 0;
          if (ent.state === 'rejected') {
            this.entities.splice(i, 1);
            continue;
          }
          ent.state = 'exiting';
          this.addInkDecal(ent.x, ent.y, 7, true, '');
          ent.vx = WALL_NX * 135 + (Math.random() - 0.5) * 65;
          ent.vy = WALL_NY * 135 + (Math.random() - 0.5) * 65;
          ent.tumbleAngle = 0;
        }
      } else {
        ent.x += ent.vx * dt;
        ent.y += ent.vy * dt;
        ent.walkPhase += dt * 16;
        ent.exitLife -= dt;
        if (ent.exitLife <= 0 || ent.x * ent.x + ent.y * ent.y > 462400) {
          this.entities.splice(i, 1);
        }
      }
    }

    if (ricochetUnits > 0) {
      this.applyValidationProgression({
        validatedUnits: ricochetUnits,
        totalPeople: ricochetPeople,
        currency: ricochetCurrency,
        source: 'manual',
        isManual: false
      });
    }
  }

  updateEffects(dt) {
    for (let i = this.inkDecals.length - 1; i >= 0; i -= 1) {
      this.inkDecals[i].life -= dt / this.inkDecals[i].maxLife;
      if (this.inkDecals[i].life <= 0) this.inkDecals.splice(i, 1);
    }

    for (let i = this.shockwaves.length - 1; i >= 0; i -= 1) {
      const s = this.shockwaves[i];
      s.life -= dt;
      const progress = 1 - s.life / s.maxLife;
      s.radius = s.maxRadius * (0.25 + 0.75 * (1 - (1 - progress) ** 2));
      if (s.life <= 0) this.shockwaves.splice(i, 1);
    }

    for (let i = this.chainArcs.length - 1; i >= 0; i -= 1) {
      this.chainArcs[i].life -= dt;
      if (this.chainArcs[i].life <= 0) this.chainArcs.splice(i, 1);
    }

    for (let i = this.particles.length - 1; i >= 0; i -= 1) {
      const p = this.particles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.92;
      p.vy *= 0.92;
      p.rot += p.rotSpeed * dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i -= 1) {
      const ft = this.floatingTexts[i];
      ft.life -= dt;
      ft.y += ft.vy * dt;
      ft.vy *= 0.94;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }

    for (let i = this.swipeTrail.length - 1; i >= 0; i -= 1) {
      this.swipeTrail[i].life -= dt;
      if (this.swipeTrail[i].life <= 0) this.swipeTrail.splice(i, 1);
    }

    for (let i = this.goldenDrops.length - 1; i >= 0; i -= 1) {
      const d = this.goldenDrops[i];
      d.life -= dt;
      d.swayPhase += dt * 4;
      d.y += d.vy * dt;
      d.x += Math.sin(d.swayPhase) * 28 * dt;
      if (d.life <= 0 || d.y > 260) this.goldenDrops.splice(i, 1);
    }

    if (this.hotZones.length > 0) {
      const stats = this.sm.computeStats();
      for (let i = this.hotZones.length - 1; i >= 0; i -= 1) {
        const hz = this.hotZones[i];
        hz.life -= dt;
        hz.tickTimer -= dt;
        if (hz.tickTimer <= 0) {
          hz.tickTimer = 0.28;
          let burnedUnits = 0;
          let burnedCurr = 0;
          let burnedPeople = 0;
          const rSq = hz.radius * hz.radius;
          for (const ent of this.entities) {
            if (ent.state !== 'waiting') continue;
            if (ent.archetype === 'fraudster' || ent.archetype === 'impostor' || ent.archetype === 'saboteur' || ent.archetype === 'diplomat') continue;
            const dx = ent.x - hz.x;
            const dy = ent.y - hz.y;
            if (dx * dx + dy * dy <= rSq) {
              const units = ent.batchWeight || 1;
              this.launchValidatedEntity(ent, hz.x, hz.y, false, 0);
              burnedUnits += units;
              burnedCurr += stats.baseEntityValue * 2 * (stats.hotZoneBonusMult || 1) * units;
              burnedPeople += stats.peoplePerEntity * units;
              if (burnedUnits >= 8) break;
            }
          }
          if (burnedUnits > 0) {
            this.applyValidationProgression({
              validatedUnits: burnedUnits,
              comboBonus: burnedUnits,
              totalPeople: burnedPeople,
              currency: burnedCurr,
              source: 'events',
              isManual: false,
              countForSingleHit: false
            });
          }
        }
        if (hz.life <= 0) this.hotZones.splice(i, 1);
      }
    }
  }

  cheatSpawn(kind) {
    const stats = this.sm.computeStats();
    if (kind === 'crowd') {
      for (let i = 0; i < 40; i += 1) {
        this.spawnFromApproachEdge(1, { forceNormal: true });
      }
      return;
    }
    if (kind === 'diplomat') {
      this.spawnCitizen(-220, 40, { archetypeOverride: 'diplomat', statsOverride: stats });
      return;
    }
    this.spawnCitizen((Math.random() - 0.5) * 80, 40 + (Math.random() - 0.5) * 40, {
      archetypeOverride: kind,
      statsOverride: stats
    });
  }

  cheatTriggerEvent(evId) {
    const stats = this.sm.computeStats();
    if (evId === 'fever') {
      this.activateFeverMode(stats);
      return;
    }
    if (evId === 'heavy_convoy') {
      this.spawnBus(true);
      return;
    }
    if (evId === 'clause') {
      this.spawnMinisterialClause(stats);
      return;
    }
    this.executeRandomEvent(evId, stats);
  }
}

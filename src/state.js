import { formatNumber } from './format.js';

const STORAGE_KEY = 'tampon_total_save_v1';
const PROFILE_INDEX_KEY = 'tampon_total_active_profile';
const GROUP_STEPS = [1, 3, 10, 32, 110, 400, 1500, 5500, 22000, 90000, 380000, 1600000, 6800000];
const PLANETARY_MULT = [1, 2, 4.5, 11, 28, 75, 220, 680, 2200];
const CYCLE_SCALES = [
  {
    title: 'HUMANITÉ VALIDÉE · 100 %',
    unitLabel: "de l'humanité",
    victoryTitle: 'Humanité Entière Validée !',
    endingKind: 'earth'
  },
  {
    title: 'SYSTÈME SOLAIRE VALIDÉ · 100 %',
    unitLabel: 'du Système Solaire',
    victoryTitle: 'Système Solaire Validé !',
    endingKind: 'solar'
  },
  {
    title: 'VOIE LACTÉE VALIDÉE · 100 %',
    unitLabel: 'de la Voie Lactée',
    victoryTitle: 'Voie Lactée Validée !',
    endingKind: 'galaxy'
  },
  {
    title: 'EMPIRE GALACTIQUE VALIDÉ · 100 %',
    unitLabel: "de l'Empire Galactique",
    victoryTitle: 'Empire Galactique Validé !',
    endingKind: 'cluster'
  }
];
const VALID_POSTURES = ['standard', 'turbo', 'audit'];
const VALID_DOCTRINES = ['equilibre', 'marteau', 'brigade', 'usine'];
const VALID_MANDATES = ['classique', 'urgence', 'audit_strict', 'titan'];
const ASCENSION_CYCLES = [
  {
    cycle: 1,
    name: 'Cycle I · Service Standard',
    badge: '',
    fraudRateMult: 1,
    walkSpeedMult: 1,
    convoyIntervalMult: 1,
    bossExtraEscorts: 0,
    impostorSealMult: 1,
    expressBonusSeals: 0,
    clauseRewardMult: 1,
    bossSupremeMult: 6,
    desc: 'Régime administratif standard.'
  },
  {
    cycle: 2,
    name: 'Cycle II · Audit Fédéral',
    badge: 'Cycle II · Audit Fédéral',
    fraudRateMult: 1.35,
    walkSpeedMult: 1.05,
    convoyIntervalMult: 1,
    bossExtraEscorts: 1,
    impostorSealMult: 2,
    expressBonusSeals: 0,
    clauseRewardMult: 1.5,
    bossSupremeMult: 6,
    desc: 'Faux VIP ×2 Sceaux · Boss +1 Escorte · Clauses ×1,5 · Sceaux +45 % · Décret Majeur gardé · Gains ×2.'
  },
  {
    cycle: 3,
    name: 'Cycle III · Flux Hyper-Urbain',
    badge: 'Cycle III · Hyper-Urbain',
    fraudRateMult: 1.35,
    walkSpeedMult: 1.25,
    convoyIntervalMult: 0.85,
    bossExtraEscorts: 1,
    impostorSealMult: 2,
    expressBonusSeals: 1,
    clauseRewardMult: 2,
    bossSupremeMult: 6,
    desc: 'Cachet Express +1 Sceau · Clauses ×2 · Sceaux ×1,64 · Décret Majeur gardé · Gains ×4 · Blindés +1 PV.'
  },
  {
    cycle: 4,
    name: 'Cycle IV · Régime Impérial',
    badge: 'Cycle IV · Impérial',
    fraudRateMult: 1.5,
    walkSpeedMult: 1.3,
    convoyIntervalMult: 0.72,
    bossExtraEscorts: 2,
    impostorSealMult: 2,
    expressBonusSeals: 2,
    clauseRewardMult: 3,
    bossSupremeMult: 8,
    desc: 'Boss Ω ×8 · Clauses ×3 · Express +2 Sceaux · Sceaux ×1,78 · Décret Majeur gardé · Gains ×8 · Blindés +1 PV.'
  }
];

const DAILY_METRICS = [
  'frauds',
  'seismic',
  'bestCombo',
  'urgent',
  'vip',
  'novas',
  'jams',
  'perfects',
  'reforms',
  'totalStamps'
];

const DAILY_POOL = [
  { id: 'daily_fraud', title: (t) => `Refuser ${t} Fraudeurs ou Faux VIP`, metric: 'frauds', baseTarget: 5, stepPerEra: 2, reward: 15 },
  { id: 'daily_seismic', title: (t) => `Réussir ${t} Frappes Sismiques`, metric: 'seismic', baseTarget: 6, stepPerEra: 2, reward: 15 },
  { id: 'daily_combo', title: (t) => `Atteindre un combo TAMPON ×${t}`, metric: 'bestCombo', baseTarget: 180, stepPerEra: 70, reward: 16 },
  { id: 'daily_urgent', title: (t) => `Valider ${t} plis Chrono-Urgents`, metric: 'urgent', baseTarget: 4, stepPerEra: 2, reward: 16 },
  { id: 'daily_vip', title: (t) => `Tamponner ${t} VIP ou Coursiers Dorés`, metric: 'vip', baseTarget: 5, stepPerEra: 2, reward: 18 },
  { id: 'daily_novas', title: (t) => `Déclencher ${t} Supernovas Administratives`, metric: 'novas', baseTarget: 2, stepPerEra: 1, reward: 18 },
  { id: 'daily_jams', title: (t) => `Débloquer ${t} Bourrages papier`, metric: 'jams', baseTarget: 1, stepPerEra: 1, reward: 20 },
  { id: 'daily_perfects', title: (t) => `Réussir ${t} Frappes Parfaites ×2`, metric: 'perfects', baseTarget: 3, stepPerEra: 2, reward: 18 },
  { id: 'daily_reforms', title: (t) => `Signer ${t} Réforme${t > 1 ? 's' : ''} du Ministère`, metric: 'reforms', baseTarget: 1, stepPerEra: 0, reward: 22 },
  { id: 'daily_stamps', title: (t) => `Effectuer ${t} coups de tampon manuels`, metric: 'totalStamps', baseTarget: 65, stepPerEra: 35, reward: 15 }
];

/**
 * Manages persisted progression, 9 Cross-Decree Synergies, 4 Doctrines, Major Decree, Daily Challenges, and Planetary Ascension.
 */
export class GameStateManager {
  constructor(gameData) {
    this.data = gameData;
    this.upgradeMap = new Map(gameData.runUpgrades.map((u) => [u.id, u]));
    this.decreeMap = new Map(gameData.decrees.map((d) => [d.id, d]));
    this.synergyMap = new Map((gameData.synergies || []).map((s) => [s.id, s]));
    this.doctrineMap = new Map((gameData.doctrines || []).map((d) => [d.id, d]));
    this.postureMap = new Map((gameData.postures || []).map((p) => [p.id, p]));
    this.mandateMap = new Map((gameData.mandates || []).map((m) => [m.id, m]));
    this.metaMap = new Map();
    this.metaColMap = new Map();
    for (const col of gameData.metaColumns) {
      for (const meta of col.upgrades) {
        this.metaMap.set(meta.id, meta);
        this.metaColMap.set(meta.id, col);
      }
    }

    this.activeProfile = this.readActiveProfileSlot();
    this.state = this.createDefaultState();
    this.buffs = this.createDefaultBuffs();
    this.listeners = new Set();
  }

  getTodayKey() {
    return new Date().toISOString().slice(0, 10);
  }

  createDefaultDailyProgress(date = this.getTodayKey()) {
    const progress = { date };
    for (const metric of DAILY_METRICS) {
      progress[metric] = 0;
    }
    return progress;
  }

  createDefaultState() {
    const runUpgrades = {};
    for (const upg of this.data.runUpgrades) {
      runUpgrades[upg.id] = 0;
    }
    const metaUpgrades = {};
    for (const col of this.data.metaColumns) {
      for (const meta of col.upgrades) {
        metaUpgrades[meta.id] = 0;
      }
    }

    return {
      version: 11,
      currency: 0,
      runCurrencyEarned: 0,
      runEntries: 0,
      lifetimeEntries: 0,
      seals: 0,
      reforms: 0,
      bestCombo: 0,
      currentEraIndex: 0,
      buyMode: '1',
      gameSpeed: 1,
      posture: 'standard',
      doctrine: 'equilibre',
      activeMandate: 'classique',
      infiniteMode: false,
      infiniteSector: 0,
      infiniteSectorProgress: 0,
      ascensionLevel: 0,
      cycleStartedPlayTimeSec: 0,
      bestTimesByCycle: {},
      dailyClaimedDate: '',
      dailyProgress: this.createDefaultDailyProgress(),
      onboardingStep: 0,
      seenImpostorIntro: false,
      seenBossIntro: false,
      endingSeen: false,
      runUpgrades,
      metaUpgrades,
      signedDecrees: {},
      priorityDecreeId: null,
      pendingDecreeIds: [],
      pendingRerollsLeft: null,
      runStartedAt: Date.now(),
      runHistory: [],
      incomeBySource: { manual: 0, auto: 0, events: 0, fraud: 0 },
      reachedMilestones: [],
      unlockedAchievements: [],
      unreadAchievements: 0,
      victoryDismissed: false,
      statsTracker: {
        totalStamps: 0,
        seismicStamps: 0,
        fraudstersCaught: 0,
        urgentCaught: 0,
        jamsBroken: 0,
        feversTriggered: 0,
        novasUsed: 0,
        expressConvoysSealed: 0,
        bossesDefeated: 0,
        clausesCompleted: 0,
        saboteursDefused: 0,
        chainTriggers: 0,
        blackoutsSurvived: 0,
        maxSingleHit: 0,
        playTimeSec: 0
      },
      settings: {
        sfxVolume: 0.75,
        musicVolume: 0.45,
        reducedMotion: false,
        autoBuyEnabled: false,
        hapticsEnabled: true
      },
      lastSavedAt: Date.now()
    };
  }

  createDefaultBuffs() {
    return {
      combo: 0,
      comboDecayTimer: 0,
      feverGauge: 0,
      feverTimer: 0,
      rushHourTimer: 0,
      goldenInkTimer: 0,
      inspectorBuffTimer: 0,
      enlargementPartyTimer: 0,
      strikeTimer: 0,
      vortexTimer: 0,
      manualOverdriveTimer: 0,
      supremeDecreeTimer: 0,
      blackoutTimer: 0,
      goldenRainTimer: 0,
      heatGauge: 0,
      incandescentTimer: 0,
      swipeMomentum: 0,
      swipeDecayTimer: 0,
      auditStreak: 0,
      rejectSealCounter: 0,
      manualRapidStamps: 0,
      manualRapidWindow: 0,
      heavyConvoyTimer: 90,
      novaCooldownLeft: 0,
      postureCooldownLeft: 0,
      lastGoldenComboStep: 0
    };
  }

  onChange(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  emitChange() {
    for (const cb of this.listeners) {
      cb(this);
    }
  }

  getRawDecreeLevel(id) {
    return this.state.signedDecrees[id] || 0;
  }

  getMajorDecreeFactor() {
    return 2 + this.getMetaLevel('double_majeur');
  }

  getDecreeLevel(id) {
    const raw = this.getRawDecreeLevel(id);
    if (raw <= 0) return 0;
    return this.state.priorityDecreeId === id ? raw * this.getMajorDecreeFactor() : raw;
  }

  setPriorityDecree(id) {
    if (!id || !this.decreeMap.has(id) || this.getRawDecreeLevel(id) <= 0) return false;
    if (this.state.priorityDecreeId === id) return false;
    this.state.priorityDecreeId = id;
    this.save();
    this.emitChange();
    return true;
  }

  getMetaLevel(id) {
    return this.state.metaUpgrades[id] || 0;
  }

  getRunLevel(id) {
    return this.state.runUpgrades[id] || 0;
  }

  hasSynergy(id) {
    const syn = this.synergyMap.get(id);
    if (!syn) return false;
    return syn.decrees.every((decId) => this.getDecreeLevel(decId) > 0);
  }

  getActiveSynergies() {
    return (this.data.synergies || []).filter((syn) =>
      syn.decrees.every((decId) => this.getDecreeLevel(decId) > 0)
    );
  }

  getMatchingSynergyForDecree(decreeId) {
    for (const syn of this.data.synergies || []) {
      if (!syn.decrees.includes(decreeId)) continue;
      const otherOwned = syn.decrees.some((id) => id !== decreeId && this.getDecreeLevel(id) > 0);
      if (otherOwned) return syn;
    }
    return null;
  }

  getPotentialSynergyForDecree(decreeId) {
    if (this.getMatchingSynergyForDecree(decreeId)) return null;
    for (const syn of this.data.synergies || []) {
      if (!syn.decrees.includes(decreeId)) continue;
      const partnerId = syn.decrees.find((id) => id !== decreeId);
      const partner = partnerId ? this.decreeMap.get(partnerId) : null;
      if (partner) return { synergy: syn, partner };
    }
    return null;
  }

  getCurrentEra() {
    return this.data.eras[this.state.currentEraIndex] || this.data.eras[0];
  }

  getNextEra() {
    return this.data.eras[this.state.currentEraIndex + 1] || null;
  }

  getCurrentPosture() {
    return this.postureMap.get(this.state.posture) || this.data.postures[0];
  }

  getCurrentDoctrine() {
    return this.doctrineMap.get(this.state.doctrine) || (this.data.doctrines || [])[0];
  }

  setPosture(id) {
    if (!VALID_POSTURES.includes(id) || this.state.posture === id) return false;
    this.state.posture = id;
    this.buffs.postureCooldownLeft = 4;
    this.save();
    this.emitChange();
    return true;
  }

  setDoctrine(id) {
    if (!VALID_DOCTRINES.includes(id) || this.state.doctrine === id) return false;
    this.state.doctrine = id;
    this.save();
    this.emitChange();
    return true;
  }

  getMandate(id = this.state.activeMandate) {
    return this.mandateMap.get(id) || (this.data.mandates || [])[0] || { id: 'classique', name: 'Mandat Classique', sealsMult: 1, valueMult: 1 };
  }

  setMandate(id) {
    if (!VALID_MANDATES.includes(id)) return false;
    this.state.activeMandate = id;
    this.save();
    this.emitChange();
    return true;
  }

  readActiveProfileSlot() {
    try {
      const raw = Number(localStorage.getItem(PROFILE_INDEX_KEY));
      if (raw === 1 || raw === 2 || raw === 3) return raw;
    } catch {
      // Ignore storage errors
    }
    return 1;
  }

  getStorageKey(slot = this.activeProfile) {
    return slot === 1 ? STORAGE_KEY : `${STORAGE_KEY}_slot${slot}`;
  }

  getProfileSummary(slot) {
    try {
      const raw = localStorage.getItem(this.getStorageKey(slot));
      if (!raw) return { empty: true, slot };
      const parsed = JSON.parse(raw);
      return {
        empty: false,
        slot,
        reforms: Math.floor(parsed.reforms || 0),
        ascensionLevel: Math.floor(parsed.ascensionLevel || 0),
        seals: Math.floor(parsed.seals || 0),
        playTimeSec: Math.floor(parsed.statsTracker?.playTimeSec || 0)
      };
    } catch {
      return { empty: true, slot };
    }
  }

  switchProfile(slot) {
    const nextSlot = slot === 2 || slot === 3 ? slot : 1;
    if (nextSlot === this.activeProfile) return false;
    this.save();
    this.activeProfile = nextSlot;
    try {
      localStorage.setItem(PROFILE_INDEX_KEY, String(nextSlot));
    } catch {
      // Ignore storage errors
    }
    this.state = this.createDefaultState();
    this.buffs = this.createDefaultBuffs();
    this.load();
    this.emitChange();
    return true;
  }

  getMaxGameSpeed() {
    const lvl = this.getMetaLevel('chronometre_ministeriel');
    if (lvl >= 2) return 4;
    if (lvl >= 1) return 3;
    return 2;
  }

  cycleGameSpeed() {
    const maxSpeed = this.getMaxGameSpeed();
    const choices = [1, 2, 3, 4].filter((s) => s <= maxSpeed);
    const idx = choices.indexOf(this.state.gameSpeed || 1);
    const next = choices[(idx + 1) % choices.length] || 1;
    this.state.gameSpeed = next;
    this.save();
    this.emitChange();
    return next;
  }

  getCycleScaleMeta(level = this.state.ascensionLevel || 0) {
    if (level < CYCLE_SCALES.length) {
      return CYCLE_SCALES[level];
    }
    const multIdx = Math.max(1, level - CYCLE_SCALES.length + 1);
    return {
      title: `MULTIVERS #${multIdx} VALIDÉ · 100 %`,
      unitLabel: `du Multivers #${multIdx}`,
      victoryTitle: `Multivers #${multIdx} Validé !`,
      endingKind: 'multiverse'
    };
  }

  getCyclePopulationGoal(level = this.state.ascensionLevel || 0) {
    return this.data.constants.worldPopulation * (10 ** Math.min(9, level));
  }

  getEraThreshold(era) {
    if (!era || era.index === 0) return 0;
    return Math.round(era.threshold * (10 ** Math.min(9, this.state.ascensionLevel || 0)));
  }

  getInfiniteSectorTarget() {
    return Math.round(120 + (this.state.infiniteSector || 0) * 45);
  }

  advanceInfiniteSector(units) {
    if (!this.state.infiniteMode || units <= 0) return null;
    const target = this.getInfiniteSectorTarget();
    this.state.infiniteSectorProgress = (this.state.infiniteSectorProgress || 0) + units;
    if (this.state.infiniteSectorProgress >= target) {
      this.state.infiniteSector = (this.state.infiniteSector || 0) + 1;
      this.state.infiniteSectorProgress = 0;
      const contractsLvl = this.getMetaLevel('contrats_galactiques');
      const sealsGained = Math.round((18 + this.state.infiniteSector * 8) * (1 + contractsLvl * 0.4));
      this.state.seals += sealsGained;
      this.checkAchievements();
      return { cleared: true, sector: this.state.infiniteSector, sealsGained };
    }
    return null;
  }

  getDailyChallenge() {
    const today = this.getTodayKey();
    if (!this.state.dailyProgress || this.state.dailyProgress.date !== today) {
      this.state.dailyProgress = this.createDefaultDailyProgress(today);
    }
    let hash = 0;
    for (let i = 0; i < today.length; i += 1) {
      hash = (hash + today.charCodeAt(i) * (i + 1)) % 997;
    }
    const base = DAILY_POOL[hash % DAILY_POOL.length];
    const eraIdx = this.state.currentEraIndex || 0;
    const target = base.baseTarget + eraIdx * base.stepPerEra;
    const reward = base.reward + eraIdx * 5;
    const progress = Math.min(target, this.state.dailyProgress[base.metric] || 0);
    return {
      id: base.id,
      title: base.title(target),
      metric: base.metric,
      target,
      reward,
      progress,
      claimed: this.state.dailyClaimedDate === today
    };
  }

  recordDailyEvent(metric, value = 1) {
    if (!DAILY_METRICS.includes(metric)) return { completed: false, challenge: this.getDailyChallenge() };
    const today = this.getTodayKey();
    if (!this.state.dailyProgress || this.state.dailyProgress.date !== today) {
      this.state.dailyProgress = this.createDefaultDailyProgress(today);
    }
    if (metric === 'bestCombo') {
      this.state.dailyProgress.bestCombo = Math.max(this.state.dailyProgress.bestCombo || 0, value);
    } else {
      this.state.dailyProgress[metric] = (this.state.dailyProgress[metric] || 0) + value;
    }
    const ch = this.getDailyChallenge();
    if (!ch.claimed && ch.metric === metric && ch.progress >= ch.target) {
      this.state.dailyClaimedDate = today;
      this.state.seals += ch.reward;
      this.save();
      return { completed: true, challenge: { ...ch, claimed: true } };
    }
    return { completed: false, challenge: ch };
  }

  performAscension(mandateId = this.state.activeMandate || 'classique') {
    const nextTier = (this.state.ascensionLevel || 0) + 1;
    const bonusSeals = 250 * nextTier;
    this.state.ascensionLevel = nextTier;
    this.state.activeMandate = VALID_MANDATES.includes(mandateId) ? mandateId : 'classique';
    this.state.infiniteMode = false;
    this.state.infiniteSector = 0;
    this.state.infiniteSectorProgress = 0;
    this.state.seals += bonusSeals;
    this.state.reforms = 0;
    this.state.lifetimeEntries = 0;
    this.state.currentEraIndex = 0;
    this.state.bestCombo = 0;
    this.state.reachedMilestones = [];
    this.state.victoryDismissed = false;
    this.state.endingSeen = false;
    const keptId =
      this.state.priorityDecreeId && this.decreeMap.has(this.state.priorityDecreeId)
        ? this.state.priorityDecreeId
        : null;
    this.state.signedDecrees = keptId ? { [keptId]: 1 } : {};
    this.state.priorityDecreeId = keptId;
    this.state.runHistory = [];
    this.state.cycleStartedPlayTimeSec = this.state.statsTracker.playTimeSec || 0;
    this.checkAchievements();
    this.startNextRun();
    return {
      tier: nextTier,
      bonusSeals,
      keptDecreeName: keptId ? this.decreeMap.get(keptId).name : null
    };
  }

  getAscensionDirective(level = this.state.ascensionLevel || 0) {
    if (level < ASCENSION_CYCLES.length) {
      return ASCENSION_CYCLES[level];
    }
    return {
      cycle: level + 1,
      name: `Cycle ${level + 1} · Singularité`,
      badge: `Cycle ${level + 1} · Singularité`,
      fraudRateMult: 1.6,
      walkSpeedMult: 1.35,
      convoyIntervalMult: 0.65,
      bossExtraEscorts: 2,
      impostorSealMult: 3,
      expressBonusSeals: 2,
      clauseRewardMult: 4,
      bossSupremeMult: 8,
      desc: `Cadence maximale · Clauses ×4 Sceaux · Boss ×8 · Blindés renforcés · Sceaux ×${(1 + Math.sqrt(level) * 0.45).toFixed(2).replace('.', ',')} · Gains ×${formatNumber(2 ** level, true)}.`
    };
  }

  getEffectiveCombo(combo) {
    if (combo <= 120) return combo;
    return 120 + Math.log2(1 + (combo - 120) / 35) * 65;
  }

  getComboTier(combo) {
    if (combo >= 600) return 'COSMIQUE';
    if (combo >= 300) return 'PLATINE';
    if (combo >= 100) return 'OR';
    return null;
  }

  computeStats() {
    const r = this.state.runUpgrades;
    const m = this.state.metaUpgrades;
    const b = this.buffs;
    const era = this.getCurrentEra();
    const posture = this.state.posture || 'standard';
    const doctrine = this.state.doctrine || 'equilibre';

    const ascensionDirective = this.getAscensionDirective();
    const ascensionMult = 2 ** (this.state.ascensionLevel || 0);
    const mandate = this.getMandate();
    const mandateId = mandate?.id || 'classique';
    const groupIdx = Math.min(GROUP_STEPS.length - 1, m.entree_groupe || 0);
    const planIdx = Math.min(PLANETARY_MULT.length - 1, m.projet_planetaire || 0);
    const satellitePeopleMult = 1 + (m.bureaux_satellites || 0) * 0.35;
    const satellitePassiveRate = (m.bureaux_satellites || 0) * 0.15;
    const singularityMult = 3 ** (m.singularite_cerfa || 0);
    const singularityPeopleMult = 1 + (m.singularite_cerfa || 0) * 0.55;
    const expansionInfinieMult = 1 + (m.expansion_infinie || 0) * 0.12;
    const cadenceInfinieMult = 1.18 ** (m.cadence_infinie || 0);
    const populationInfinieMult = 1.35 ** (m.population_infinie || 0);
    const peoplePerEntity =
      GROUP_STEPS[groupIdx] *
      PLANETARY_MULT[planIdx] *
      satellitePeopleMult *
      singularityPeopleMult *
      populationInfinieMult;

    const stampRadius = (52 + (r.taille || 0) * 10.5) * expansionInfinieMult;

    const effectiveCombo = this.getEffectiveCombo(b.combo);
    const comboBonusPerPoint = (0.002 + (r.encre || 0) * 0.0012) * (1 + (m.combo_renforce || 0) * 0.18);
    const comboMult = 1 + effectiveCombo * comboBonusPerPoint;

    const feverMult = b.feverTimer > 0 ? (this.hasSynergy('syn_fievre') ? 3.2 : 2.5) : 1;
    const goldenMult = b.goldenInkTimer > 0 ? 3.0 : 1;
    const inspectorMult = b.inspectorBuffTimer > 0 ? 4.0 : 1;
    const strikeMult = b.strikeTimer > 0 ? 2.2 : 1;
    const supremeMult = b.supremeDecreeTimer > 0 ? (ascensionDirective.bossSupremeMult || 6) : 1;

    const taxMult = 1.22 ** (r.taxe || 0);
    const metaTaxMult = 1.32 ** (m.negociation_taxe || 0);
    const planetaryMult = 1 + (m.projet_planetaire || 0) * 1.5;
    const reformBonusMult = 1.65 ** this.state.reforms;
    const compoundMult = 1.25 ** (this.state.reforms * (m.subvention_exponentielle || 0) * 0.2);
    const treasuryMult =
      (m.banque_sceaux || 0) > 0
        ? 1 + Math.log10(1 + Math.max(0, this.state.seals)) * 0.65 * m.banque_sceaux
        : 1;
    const imperialOverchargeMult = 1.14 ** (m.surcharge_imperiale || 0);
    const achievementMult = 1 + this.state.unlockedAchievements.length * 0.05;
    const archivesMult = 1 + era.index * 0.35 * this.getDecreeLevel('archives_dorees');
    const eraMult = era.mult * archivesMult;
    const postureValueMult = posture === 'audit' ? 1.45 : 1;

    const infiniteSectorMult = 1 + (this.state.infiniteSector || 0) * (0.15 + (m.contrats_galactiques || 0) * 0.05);
    const mandateValueMult = mandate?.valueMult || 1;
    const baseEntityValue =
      1 *
      taxMult *
      metaTaxMult *
      planetaryMult *
      reformBonusMult *
      compoundMult *
      singularityMult *
      treasuryMult *
      imperialOverchargeMult *
      achievementMult *
      eraMult *
      postureValueMult *
      comboMult *
      feverMult *
      goldenMult *
      inspectorMult *
      strikeMult *
      supremeMult *
      ascensionMult *
      mandateValueMult *
      infiniteSectorMult;

    const doctrineManualMult = doctrine === 'marteau' ? 1.3 : doctrine === 'usine' ? 0.85 : 1;
    const mandateManualPenalty = mandateId === 'titan' ? 0.6 : 1;
    const doctrineAutoRate = doctrine === 'marteau' ? 0.8 : doctrine === 'usine' ? 1.15 : 1;
    const doctrineSpawnMult = doctrine === 'brigade' ? 0.85 : 1;
    const doctrineFraudMult = doctrine === 'brigade' ? 2.2 : 1;
    const doctrineSeismicChargeMult = doctrine === 'marteau' ? 0.65 : 1;
    const seismicRadiusMult = (doctrine === 'marteau' ? 1.2 : 1) * (1 + (m.onde_titan || 0) * 0.2);

    const overdriveDuration = 6.0 + (m.cadence_eternelle || 0) * 2.0;
    const manualOverdriveMult = b.manualOverdriveTimer > 0 ? 2.0 + (m.cadence_eternelle || 0) * 0.5 : 1;
    const vigilanceMult = 1 + b.auditStreak * 0.25;
    const blackoutManualMult = b.blackoutTimer > 0 ? 5 : 1;
    const manualBaseMult = (1 + (m.maitrise_poignet || 0) * 0.8 + (r.auto || 0) * 0.25) * doctrineManualMult * mandateManualPenalty;
    const manualMult = manualBaseMult * manualOverdriveMult * vigilanceMult * blackoutManualMult;

    const effectivePubForBus = (r.publicite || 0) + this.getDecreeLevel('partenariat_navettes') * 2;
    const busTier = effectivePubForBus >= 12 ? 3 : effectivePubForBus >= 7 ? 2 : effectivePubForBus >= 3 ? 1 : 0;
    const busMult = (1 + 0.5 * this.getDecreeLevel('partenariat_navettes')) * (this.hasSynergy('syn_logistique') ? 1.4 : 1);

    const hasUsineSynergy = this.hasSynergy('syn_usine_totale');
    const autoArmsCount = r.auto > 0 ? Math.min(8, 1 + Math.floor((r.auto - 1) / 3)) : 0;
    const subventionLvl = this.getDecreeLevel('subvention_auto');
    const autoTaxBoost =
      subventionLvl > 0 ? Math.min(1e12, (1 + 0.08 * subventionLvl) ** (r.taxe || 0)) : 1;
    const postureAutoRate = posture === 'turbo' ? 1.3 : posture === 'audit' ? 0.75 : 1;
    const overdriveAutoRate = b.manualOverdriveTimer > 0 ? 1.25 : 1;
    const synergyAutoRate = hasUsineSynergy ? 1.2 : 1;
    const rawAutoHitsPerSec =
      r.auto > 0
        ? ((1 + r.auto * 0.25) *
            autoTaxBoost *
            postureAutoRate *
            overdriveAutoRate *
            doctrineAutoRate *
            synergyAutoRate *
            cadenceInfinieMult *
            (b.feverTimer > 0 ? 1.75 : 1) *
            (b.blackoutTimer > 0 ? 0.5 : 1)) /
          1.5
        : 0;
    const autoInterval = r.auto > 0 ? Math.max(0.04, 1 / rawAutoHitsPerSec) : Infinity;
    const autoOverclockMult = r.auto > 0 ? Math.max(1, rawAutoHitsPerSec * autoInterval) : 1;
    const autoCritBonus = hasUsineSynergy ? 0.15 : 0;

    const spawnMult =
      (b.rushHourTimer > 0 ? 3.0 : 1) *
      (b.enlargementPartyTimer > 0 ? 1 + 0.7 * this.getDecreeLevel('fete_agrandissement') : 1) *
      (b.feverTimer > 0 ? 1.7 : 1) *
      (posture === 'turbo' ? 1.4 : 1) *
      doctrineSpawnMult;

    const spawnRatePerSec = (1.35 + (r.publicite || 0) * 1.15) * spawnMult;
    const spawnDensityMult = Math.max(1, spawnRatePerSec / 18);
    const walkSpeed =
      (54 + (r.tapis || 0) * 18) *
        (posture === 'turbo' ? 1.35 : 1) *
        ascensionDirective.walkSpeedMult *
        (mandateId === 'urgence' ? 1.45 : 1) +
      (b.feverTimer > 0 ? 45 : 0) +
      (b.rushHourTimer > 0 ? 32 : 0);

    const critChance = Math.min(0.75, 0.05 + (r.critique || 0) * 0.04 + (posture === 'audit' ? 0.12 : 0));
    const critMult = 2.2 + (r.critique || 0) * 0.35;

    const vipChance =
      (r.vip || 0) === 0
        ? 0
        : Math.min(0.22, 0.03 + (r.vip || 0) * 0.014 + (m.invitations_vip || 0) * 0.01);
    const vipMult = (6 + (r.vip || 0) * 2) * (1.5 ** (m.invitations_vip || 0));

    const comboDecayDuration =
      (this.data.constants.comboDecayBase + (r.encre || 0) * 0.25 + (m.un_peu_repit || 0) * 0.8) *
      (posture === 'turbo' ? 0.8 : 1);

    const feverChargeGain = (4.2 + (r.encre || 0) * 0.9) * (1 + (m.reservoir_fievre || 0) * 0.3);
    const feverDuration = this.data.constants.feverDurationBase + (m.reservoir_fievre || 0) * 3;
    const feverMaxCap = Math.min(45, feverDuration + 10 + (m.demarrage_foudroyant || 0) * 4);

    const busInterval = Math.max(
      4.0,
      (20 - Math.min(10, (r.publicite || 0) * 0.55)) *
        (0.8 ** (m.lignes_bus || 0)) *
        ascensionDirective.convoyIntervalMult
    );
    const busPassengers = Math.round((12 + (r.publicite || 0) * 2.5) * (1 + (m.lignes_bus || 0) * 0.75));

    const heuresLvl = this.getDecreeLevel('heures_sup');
    const eventDurationMult = 1 + heuresLvl * 0.5;
    const eventFrequencyMult = (1 + heuresLvl * 0.35) * (mandateId === 'urgence' ? 1.8 : 1);

    const sealsMult =
      (1 + (m.redevances_brevet || 0) * 0.4) *
      (1 + (m.banque_sceaux || 0) * 0.5) *
      (1 + Math.sqrt(this.state.ascensionLevel || 0) * 0.45) *
      (mandate?.sealsMult || 1);
    const seismicLvl = this.getDecreeLevel('frappe_sismique');
    const seismicChargeTime = Math.max(
      0.14,
      0.46 * (0.78 ** seismicLvl) * doctrineSeismicChargeMult * (0.9 ** (m.onde_titan || 0))
    );
    const seismicValueMult = (seismicLvl > 0 ? 3 + seismicLvl : 2.2) * (mandateId === 'titan' ? 4 : 1);
    const quantumEchoChance = (m.frappe_quantique || 0) * 0.2;
    const expressSealMult = 1 + (m.douane_turbo || 0) * 0.6;
    const expressCooldownCut = (m.douane_turbo || 0) * 0.15;
    const autoAuditInterval =
      mandateId === 'audit_strict'
        ? Infinity
        : (m.audit_automatique || 0) > 0
        ? Math.max(6, 15 - m.audit_automatique * 3)
        : Infinity;

    const hotZoneDuration = 4.5 + (m.encre_incandescente || 0) * 1.4;
    const hotZoneRadius = 38 + (m.encre_incandescente || 0) * 10;
    const heatGainMult = 1 + (m.encre_incandescente || 0) * 0.25;
    const hotZoneBonusMult = mandateId === 'titan' ? 2 : 1;
    const chainMaxJumps = 4 + (m.relais_chaine || 0);
    const chainSpawnBonus = (m.relais_chaine || 0) * 0.015;
    const diplomatAuraRadius = 115 * (1 + (m.immunite_diplomatique || 0) * 0.2);
    const diplomatAuraMult = 3 + (m.immunite_diplomatique || 0) * 0.5;
    const mandateFraudRateMult = mandateId === 'audit_strict' ? 2.5 : 1;

    const novaMaxCooldown = Math.max(
      4.5,
      this.data.constants.novaCooldown *
        (0.75 ** this.getDecreeLevel('nova_surcharge')) *
        (0.96 ** Math.min(20, m.surcharge_imperiale || 0))
    );
    const convoyValueMult = 1 + (m.livraison_lourde || 0);
    const fraudBountyMult =
      (posture === 'audit' ? 2 : 1) * (1 + b.auditStreak * 0.2) * doctrineFraudMult * (mandateId === 'audit_strict' ? 3 : 1);
    const maxRerolls = m.relance_decret || 0;

    return {
      era,
      eraMult,
      ascensionDirective,
      ascensionMult,
      supremeMult,
      postureValueMult,
      peoplePerEntity,
      satellitePeopleMult,
      satellitePassiveRate,
      singularityMult,
      stampRadius,
      seismicRadiusMult,
      comboMult,
      taxMult,
      metaTaxMult,
      planetaryMult,
      reformBonusMult,
      compoundMult,
      treasuryMult,
      imperialOverchargeMult,
      achievementMult,
      archivesMult,
      feverMult,
      feverMaxCap,
      goldenMult,
      inspectorMult,
      strikeMult,
      baseEntityValue,
      manualBaseMult,
      manualMult,
      manualOverdriveMult,
      overdriveDuration,
      vigilanceMult,
      busTier,
      busMult,
      autoArmsCount,
      autoInterval,
      autoOverclockMult,
      autoCritBonus,
      spawnRatePerSec,
      spawnDensityMult,
      expansionInfinieMult,
      cadenceInfinieMult,
      populationInfinieMult,
      walkSpeed,
      critChance,
      critMult,
      vipChance,
      vipMult,
      comboDecayDuration,
      feverChargeGain,
      feverDuration,
      busInterval,
      busPassengers,
      eventDurationMult,
      eventFrequencyMult,
      sealsMult,
      seismicChargeTime,
      seismicValueMult,
      quantumEchoChance,
      expressSealMult,
      expressCooldownCut,
      autoAuditInterval,
      novaMaxCooldown,
      convoyValueMult,
      fraudBountyMult,
      maxRerolls,
      mandate,
      hotZoneDuration,
      hotZoneRadius,
      heatGainMult,
      hotZoneBonusMult,
      chainMaxJumps,
      chainSpawnBonus,
      diplomatAuraRadius,
      diplomatAuraMult,
      mandateFraudRateMult,
      infiniteSectorMult
    };
  }

  getMultiplierBreakdown() {
    const s = this.computeStats();
    const items = [
      { label: `Ère (${s.era.shortName})`, value: s.eraMult },
      { label: 'Taxe de timbre', value: s.taxMult },
      { label: 'Négociation fiscale', value: s.metaTaxMult },
      { label: 'Décret planétaire', value: s.planetaryMult },
      { label: 'Bonus Réformes (1,65^n)', value: s.reformBonusMult },
      { label: `Succès (${this.state.unlockedAchievements.length})`, value: s.achievementMult },
      { label: 'Combo actuel', value: s.comboMult },
      {
        label: 'Bonus actifs (Fièvre/Évén.)',
        value: s.feverMult * s.goldenMult * s.inspectorMult * s.strikeMult * s.supremeMult
      },
      { label: 'Frappe manuelle (Poignet + Auto)', value: s.manualBaseMult }
    ];
    if (s.compoundMult > 1) {
      items.push({ label: 'Intérêts composés', value: s.compoundMult });
    }
    if (s.singularityMult > 1) {
      items.push({ label: 'Singularité Cerfa', value: s.singularityMult });
    }
    if (s.treasuryMult > 1) {
      items.push({ label: 'Trésor Impérial', value: s.treasuryMult });
    }
    if (s.imperialOverchargeMult > 1) {
      items.push({ label: 'Surcharge Impériale (∞)', value: s.imperialOverchargeMult });
    }
    if (s.autoOverclockMult > 1) {
      items.push({ label: 'Surcadence Bras Auto (auto)', value: s.autoOverclockMult, excludeFromManualTotal: true });
    }
    if (s.ascensionMult > 1) {
      items.push({ label: `Ascension Planétaire (×${this.state.ascensionLevel})`, value: s.ascensionMult });
    }
    if (s.manualOverdriveMult > 1) {
      items.push({ label: "Cadence d'Or (Parfait)", value: s.manualOverdriveMult });
    }
    if (s.vigilanceMult > 1) {
      items.push({ label: `Vigilance anti-fraude (×${this.buffs.auditStreak})`, value: s.vigilanceMult });
    }
    if (s.postureValueMult !== 1) {
      items.push({ label: 'Posture (Audit)', value: s.postureValueMult });
    }
    return items;
  }

  isRunUpgradeInfinite() {
    return this.state.currentEraIndex >= 3 || this.state.reforms >= 3;
  }

  getUpgradeMaxLevel(id) {
    const upg = this.upgradeMap.get(id);
    if (!upg) return 0;
    if (this.isRunUpgradeInfinite(id)) {
      return 9999;
    }
    return upg.baseMax + this.getMetaLevel('permis_agrandissement') * 10;
  }

  getRunUpgradeCostAt(id, level) {
    const upg = this.upgradeMap.get(id);
    if (!upg) return Infinity;
    let cost =
      level >= 16
        ? upg.baseCost * (upg.costGrowth ** 16) * ((id === 'taxe' ? 1.24 : 1.32) ** (level - 16))
        : upg.baseCost * (upg.costGrowth ** level);
    if (id === 'publicite' && this.getDecreeLevel('guilde_mecaniciens') > 0) {
      const discount = Math.min(0.65, this.getRunLevel('auto') * 0.08 * this.getDecreeLevel('guilde_mecaniciens'));
      cost *= 1 - discount;
    }
    return Math.ceil(cost);
  }

  getRunUpgradeCost(id) {
    return this.getRunUpgradeCostAt(id, this.getRunLevel(id));
  }

  getRunUpgradeBulk(id, mode = this.state.buyMode) {
    const cur = this.getRunLevel(id);
    const max = this.getUpgradeMaxLevel(id);
    if (cur >= max) {
      return { count: 0, totalCost: 0, maxed: true, canAfford: false };
    }

    const limit = mode === 'max' ? Math.min(250, max - cur) : mode === '10' ? Math.min(10, max - cur) : 1;
    let totalCost = 0;
    let count = 0;

    if (mode === 'max' || mode === '10') {
      while (count < limit) {
        const nextCost = this.getRunUpgradeCostAt(id, cur + count);
        if (!Number.isFinite(nextCost) || totalCost + nextCost > this.state.currency) break;
        totalCost += nextCost;
        count += 1;
      }
      if (count === 0) {
        totalCost = this.getRunUpgradeCostAt(id, cur);
        return { count: 1, totalCost, maxed: false, canAfford: false };
      }
      return { count, totalCost, maxed: false, canAfford: true };
    }

    totalCost = this.getRunUpgradeCostAt(id, cur);
    return {
      count: 1,
      totalCost,
      maxed: false,
      canAfford: this.state.currency >= totalCost
    };
  }

  buyRunUpgrade(id, mode = this.state.buyMode) {
    const bulk = this.getRunUpgradeBulk(id, mode);
    if (bulk.maxed || !bulk.canAfford || bulk.count <= 0) {
      return false;
    }
    this.state.currency -= bulk.totalCost;
    this.state.runUpgrades[id] += bulk.count;

    if (id === 'taille' && this.getDecreeLevel('fete_agrandissement') > 0) {
      const dur = 45 * (1 + this.getDecreeLevel('heures_sup') * 0.5);
      this.buffs.enlargementPartyTimer = Math.max(this.buffs.enlargementPartyTimer, dur);
    }

    if (this.state.onboardingStep === 1) {
      this.state.onboardingStep = 2;
    }

    this.emitChange();
    return true;
  }

  getColumnInvestedLevels(colId, excludeId = null) {
    const col = this.data.metaColumns.find((c) => c.id === colId);
    if (!col) return 0;
    let total = 0;
    for (const meta of col.upgrades) {
      if (meta.id !== excludeId) {
        total += this.getMetaLevel(meta.id);
      }
    }
    return total;
  }

  getMetaLockReason(id) {
    const meta = this.metaMap.get(id);
    if (!meta) return 'Inconnu';
    if (typeof meta.requiresEra === 'number' && this.state.currentEraIndex < meta.requiresEra) {
      return `Requiert Ère ${meta.requiresEra + 1}`;
    }
    if (typeof meta.requiresReforms === 'number' && this.state.reforms < meta.requiresReforms) {
      return `Requiert ${meta.requiresReforms} Réformes (${this.state.reforms}/${meta.requiresReforms})`;
    }
    if (meta.requiresColLevels) {
      const col = this.metaColMap.get(id);
      const colInvested = col ? this.getColumnInvestedLevels(col.id, id) : 0;
      if (colInvested < meta.requiresColLevels) {
        return `Requiert ${meta.requiresColLevels} niv. ici (${colInvested}/${meta.requiresColLevels})`;
      }
    }
    return null;
  }

  isMetaUnlocked(id) {
    return this.getMetaLockReason(id) === null;
  }

  getUnlockedMetaCount() {
    let unlocked = 0;
    let total = 0;
    for (const meta of this.metaMap.values()) {
      if (meta.isInfinite) continue;
      total += 1;
      if (this.isMetaUnlocked(meta.id)) unlocked += 1;
    }
    return { unlocked, total };
  }

  getTotalMetaLevels() {
    let total = 0;
    for (const val of Object.values(this.state.metaUpgrades)) {
      total += val || 0;
    }
    return total;
  }

  getMetaUpgradeCost(id) {
    const meta = this.metaMap.get(id);
    if (!meta) return Infinity;
    return Math.ceil(meta.baseCost * (meta.costGrowth ** this.getMetaLevel(id)));
  }

  canBuyMetaUpgrade(id) {
    const meta = this.metaMap.get(id);
    if (!meta) return false;
    if (!this.isMetaUnlocked(id)) return false;
    if (this.getMetaLevel(id) >= meta.maxLevel) return false;
    return this.state.seals >= this.getMetaUpgradeCost(id);
  }

  buyMetaUpgrade(id) {
    if (!this.canBuyMetaUpgrade(id)) return false;
    const cost = this.getMetaUpgradeCost(id);
    this.state.seals -= cost;
    this.state.metaUpgrades[id] += 1;
    this.checkAchievements();
    this.emitChange();
    return true;
  }

  formatMetaEffect(meta, level) {
    switch (meta.id) {
      case 'capital_depart': {
        const amounts = [0, 75, 350, 1600, 7500, 32000, 140000];
        return `Capital de départ : ${formatNumber(amounts[level] || 140000, false)} Timbres`;
      }
      case 'clients_habitues':
        return `Publicité niv. ${level} au départ`;
      case 'tampon_occasion':
        return `Taille du tampon niv. ${level} au départ`;
      case 'bras_rechange':
        return `Bras automatique niv. ${level} au départ`;
      case 'negociation_taxe':
        return `Valeur des timbres ×${(1.32 ** level).toFixed(2).replace('.', ',')}`;
      case 'maitrise_poignet':
        return `Valeur en frappe manuelle +${level * 80} %`;
      case 'combo_renforce':
        return `Bonus de combo +${level * 18} %`;
      case 'un_peu_repit':
        return `Délai du combo +${(level * 0.8).toFixed(1).replace('.', ',')} s`;
      case 'reservoir_fievre':
        return `Charge +${level * 30} % · Fièvre +${level * 3} s`;
      case 'aspiration_gloups':
        return `8 coups rapides : aspire la file (${12 + level * 6} s)`;
      case 'entree_groupe': {
        const idx = Math.min(GROUP_STEPS.length - 1, level);
        return `1 silhouette = ${formatNumber(GROUP_STEPS[idx], false)} personnes`;
      }
      case 'lignes_bus':
        return `Intervalle -${Math.round((1 - 0.8 ** level) * 100)} % · passagers +${level * 75} %`;
      case 'invitations_vip':
        return `Gains VIP ×${(1.5 ** level).toFixed(2).replace('.', ',')} · fréquence accrue`;
      case 'permis_agrandissement':
        return `Limite d'amélioration +${level * 10} niveaux`;
      case 'projet_planetaire': {
        const idx = Math.min(PLANETARY_MULT.length - 1, level);
        return `Méga-dossiers · valeur ×${(1 + level * 1.5).toFixed(1).replace('.', ',')} · foule ×${PLANETARY_MULT[idx]}`;
      }
      case 'validation_lot':
        return 'Achats en continu en maintenant le bouton';
      case 'secretariat_auto':
        return "Achat auto de l'amélioration la moins chère (C)";
      case 'chronometre_ministeriel':
        return `Vitesse de jeu débloquée : jusqu'à ×${level >= 2 ? 4 : level >= 1 ? 3 : 2}`;
      case 'redevances_brevet':
        return `Sceaux de réforme +${level * 40} %`;
      case 'livraison_lourde':
        return `Toutes les 90 s : convoi blindé jackpot ×${1 + level}`;
      case 'relance_decret':
        return `+${level} relance${level > 1 ? 's' : ''} de décret par réforme`;
      case 'encre_depart':
        return `Encre & Tapis niv. ${level} au départ`;
      case 'subvention_exponentielle': {
        const perReformPct = ((1.25 ** (level * 0.2) - 1) * 100).toFixed(1).replace('.', ',');
        return `Croissance ×${(1.25 ** (this.state.reforms * level * 0.2)).toFixed(2).replace('.', ',')} (+${perReformPct} % / réforme)`;
      }
      case 'demarrage_foudroyant':
        return `Ouverture en Fièvre ${8 * level} s + convoi immédiat`;
      case 'onde_titan':
        return `Rayon sismique +${level * 20} % · charge -${Math.round((1 - 0.9 ** level) * 100)} %`;
      case 'cadence_eternelle':
        return `Cadence d'Or ×${(2 + level * 0.5).toFixed(1).replace('.', ',')} (+${level * 2} s)`;
      case 'frappe_quantique':
        return `${level * 20} % de chance d'écho planétaire ×3`;
      case 'douane_turbo':
        return `Cachet Express ×${(1 + level * 0.6).toFixed(1).replace('.', ',')} · convois -${level * 15} % délai`;
      case 'bureaux_satellites':
        return `Foule +${level * 35} % · +${level * 15} % validations passives`;
      case 'singularite_cerfa':
        return `Gains ×${formatNumber(3 ** level, false)} · foule +${level * 55} %`;
      case 'encre_incandescente':
        return `Zones Chaudes +${(level * 1.4).toFixed(1).replace('.', ',')} s · rayon +${level * 10} px · charge +${level * 25} %`;
      case 'relais_chaine':
        return `Passeurs en Chaîne : ${4 + level} sauts · apparition +${(level * 1.5).toFixed(1).replace('.', ',')} %`;
      case 'immunite_diplomatique':
        return `Aura Diplomate ×${(3 + level * 0.5).toFixed(1).replace('.', ',')} · portée +${level * 20} %`;
      case 'contrats_galactiques':
        return `Mode Infini : +${15 + level * 5} % gains / Secteur & +${level * 40} % Sceaux`;
      case 'double_majeur':
        return `Décret Majeur multiplié ×${2 + level}`;
      case 'audit_automatique':
        return `Auto-rejet fraudeurs toutes les ${Math.max(6, 15 - level * 3)} s (Faux VIP manuel)`;
      case 'banque_sceaux': {
        const liveMult = (1 + Math.log10(1 + Math.max(0, this.state.seals)) * 0.65 * level).toFixed(2).replace('.', ',');
        return `Sceaux +${level * 50} % · réserve actuelle : ×${liveMult}`;
      }
      case 'surcharge_imperiale': {
        const mult = 1.14 ** level;
        const multStr = mult < 100 ? mult.toFixed(2).replace('.', ',') : formatNumber(mult, true);
        return `Puits infini · Gains ×${multStr} · Nova -${Math.round(
          (1 - 0.96 ** Math.min(20, level)) * 100
        )} %`;
      }
      case 'expansion_infinie':
        return `Puits infini · Rayon du tampon +${level * 12} %`;
      case 'cadence_infinie': {
        const mult = 1.18 ** level;
        const multStr = mult < 100 ? mult.toFixed(2).replace('.', ',') : formatNumber(mult, true);
        return `Puits infini · Cadence Bras Auto ×${multStr}`;
      }
      case 'population_infinie': {
        const mult = 1.35 ** level;
        const multStr = mult < 100 ? mult.toFixed(2).replace('.', ',') : formatNumber(mult, true);
        return `Puits infini · Citoyens / silhouette ×${multStr}`;
      }
      default:
        return '';
    }
  }

  getReformThreshold() {
    const { peoplePerEntity } = this.computeStats();
    const r = this.state.reforms;
    const visualBase =
      r === 0 ? 1200 : Math.round(900 * (0.94 ** Math.min(8, r)) + Math.min(10, r) * 35);
    const rawThreshold = Math.round(visualBase * Math.pow(peoplePerEntity, 0.92));
    const minVisualThreshold = Math.round(240 * peoplePerEntity);
    return Math.max(this.data.constants.reformThresholdEntries, rawThreshold, minVisualThreshold);
  }

  calculatePendingSeals() {
    const threshold = this.getReformThreshold();
    if (this.state.runEntries < threshold) return 0;
    const { sealsMult } = this.computeStats();
    const overRatio = this.state.runEntries / threshold;
    const cappedReforms = Math.min(8, this.state.reforms);
    const reformScale =
      1 +
      cappedReforms * 0.55 +
      Math.pow(cappedReforms, 1.25) * 0.3 +
      Math.log2(1 + Math.max(0, this.state.reforms - 8)) * 2.4;
    const wealthBonus = 1 + Math.log10(1 + Math.max(0, this.state.runCurrencyEarned) / 1000) * 0.28;
    const overBonus = 1 + Math.log2(Math.max(1, overRatio)) * 0.95;
    const raw = 22 * overBonus * reformScale * wealthBonus * sealsMult;
    return Math.max(this.data.constants.reformThresholdSeals, Math.floor(raw));
  }

  canReform() {
    return this.calculatePendingSeals() >= this.data.constants.reformThresholdSeals;
  }

  drawDecreeChoices(excludeIds = []) {
    const rarityWeight = { common: 1.0, rare: 0.68, ministerial: 0.4 };
    const pool = this.data.decrees.map((d) => ({
      decree: d,
      score:
        Math.random() /
        (rarityWeight[d.rarity] || 1) /
        (this.getDecreeLevel(d.id) === 0 ? 1.5 : 1) *
        (excludeIds.includes(d.id) ? 2.4 : 1)
    }));
    pool.sort((a, b) => a.score - b.score);
    return pool.slice(0, 3).map((item) => item.decree);
  }

  getOrCreatePendingDecrees() {
    if (
      !Array.isArray(this.state.pendingDecreeIds) ||
      this.state.pendingDecreeIds.length !== 3 ||
      this.state.pendingDecreeIds.some((id) => !this.decreeMap.has(id))
    ) {
      const drawn = this.drawDecreeChoices();
      this.state.pendingDecreeIds = drawn.map((d) => d.id);
      this.state.pendingRerollsLeft = this.computeStats().maxRerolls;
      this.save();
    } else if (this.state.pendingRerollsLeft === null || this.state.pendingRerollsLeft === undefined) {
      this.state.pendingRerollsLeft = this.computeStats().maxRerolls;
      this.save();
    }
    return this.state.pendingDecreeIds.map((id) => this.decreeMap.get(id));
  }

  rerollPendingDecrees() {
    if (!this.state.pendingRerollsLeft || this.state.pendingRerollsLeft <= 0) {
      return this.getOrCreatePendingDecrees();
    }
    this.state.pendingRerollsLeft -= 1;
    const drawn = this.drawDecreeChoices(this.state.pendingDecreeIds);
    this.state.pendingDecreeIds = drawn.map((d) => d.id);
    this.save();
    return drawn;
  }

  applyReform(decreeId) {
    const gained = this.calculatePendingSeals();
    this.state.seals += gained;
    this.state.reforms += 1;
    if (decreeId && this.decreeMap.has(decreeId)) {
      this.state.signedDecrees[decreeId] = (this.state.signedDecrees[decreeId] || 0) + 1;
      if (!this.state.priorityDecreeId || !this.state.signedDecrees[this.state.priorityDecreeId]) {
        this.state.priorityDecreeId = decreeId;
      }
    }

    const durationSec = Math.max(1, Math.round((Date.now() - (this.state.runStartedAt || Date.now())) / 1000));
    this.state.runHistory.unshift({
      reform: this.state.reforms,
      durationSec,
      entries: this.state.runEntries,
      sealsGained: gained,
      eraShort: this.getCurrentEra().shortName
    });
    if (this.state.runHistory.length > 8) {
      this.state.runHistory.length = 8;
    }

    this.state.pendingDecreeIds = [];
    this.state.pendingRerollsLeft = null;
    this.checkAchievements();
    this.save();
    this.emitChange();
    return gained;
  }

  startNextRun() {
    const amounts = [0, 75, 350, 1600, 7500, 32000, 140000];
    const startCap = amounts[this.getMetaLevel('capital_depart')] || 0;

    for (const upg of this.data.runUpgrades) {
      this.state.runUpgrades[upg.id] = 0;
    }
    this.state.runUpgrades.publicite = this.getMetaLevel('clients_habitues');
    this.state.runUpgrades.taille = this.getMetaLevel('tampon_occasion');
    this.state.runUpgrades.auto = this.getMetaLevel('bras_rechange');
    const encreStart = this.getMetaLevel('encre_depart');
    this.state.runUpgrades.encre = encreStart;
    this.state.runUpgrades.tapis = encreStart;

    this.state.currency = startCap;
    this.state.runCurrencyEarned = 0;
    this.state.runEntries = 0;
    this.state.pendingDecreeIds = [];
    this.state.pendingRerollsLeft = null;
    this.state.runStartedAt = Date.now();
    this.state.incomeBySource = { manual: 0, auto: 0, events: 0, fraud: 0 };
    this.buffs = this.createDefaultBuffs();

    const startFever = this.getMetaLevel('demarrage_foudroyant');
    if (startFever > 0) {
      const stats = this.computeStats();
      this.buffs.feverTimer = Math.min(stats.feverMaxCap, 8 * startFever);
    }

    this.save();
    this.emitChange();
  }

  recordIncomeSource(source, amount) {
    if (!Number.isFinite(amount) || amount <= 0) return;
    if (this.state.incomeBySource[source] !== undefined) {
      this.state.incomeBySource[source] += amount;
    }
  }

  checkEraPromotion() {
    let targetIdx = 0;
    for (let i = 0; i < this.data.eras.length; i += 1) {
      if (this.state.lifetimeEntries >= this.getEraThreshold(this.data.eras[i])) {
        targetIdx = i;
      }
    }
    if (targetIdx > this.state.currentEraIndex) {
      this.state.currentEraIndex = targetIdx;
      return this.data.eras[targetIdx];
    }
    return null;
  }

  getAchievementMetricValue(metric) {
    if (metric === 'bestCombo') return this.state.bestCombo;
    if (metric === 'reforms') return this.state.reforms;
    if (metric === 'currentEraIndex') return this.state.currentEraIndex;
    if (metric === 'uniqueDecrees') return Object.keys(this.state.signedDecrees).length;
    if (metric === 'totalMetaLevels') return this.getTotalMetaLevels();
    if (metric === 'activeSynergies') return this.getActiveSynergies().length;
    if (metric === 'ascensionLevel') return this.state.ascensionLevel || 0;
    if (metric === 'surchargeLevel') return this.getMetaLevel('surcharge_imperiale');
    if (metric === 'infiniteSector') return this.state.infiniteSector || 0;
    return this.state.statsTracker[metric] || 0;
  }

  checkAchievements() {
    const newlyUnlocked = [];
    for (const ach of this.data.achievements) {
      if (this.state.unlockedAchievements.includes(ach.id)) continue;
      if (this.getAchievementMetricValue(ach.metric) >= ach.target) {
        this.state.unlockedAchievements.push(ach.id);
        this.state.seals += ach.bonusSeals;
        this.state.unreadAchievements += 1;
        newlyUnlocked.push(ach);
      }
    }
    return newlyUnlocked;
  }

  recordValidation(count, earnedCurrency, source = 'manual') {
    this.state.currency += earnedCurrency;
    this.state.runCurrencyEarned += earnedCurrency;
    this.state.runEntries += count;
    this.state.lifetimeEntries += count;
    this.recordIncomeSource(source, earnedCurrency);

    const unlockedMilestones = [];
    const cycleGoal = this.getCyclePopulationGoal();
    for (const milestone of this.data.milestones) {
      const targetThreshold = milestone.id === 'humanite' ? cycleGoal : milestone.threshold;
      if (
        this.state.lifetimeEntries >= targetThreshold &&
        !this.state.reachedMilestones.includes(milestone.id)
      ) {
        this.state.reachedMilestones.push(milestone.id);
        this.state.seals += milestone.bonusSeals;
        if (milestone.id === 'humanite') {
          const cycleKey = String((this.state.ascensionLevel || 0) + 1);
          const elapsed = Math.max(
            1,
            Math.floor((this.state.statsTracker.playTimeSec || 0) - (this.state.cycleStartedPlayTimeSec || 0))
          );
          const prevBest = this.state.bestTimesByCycle[cycleKey];
          if (!prevBest || elapsed < prevBest) {
            this.state.bestTimesByCycle[cycleKey] = elapsed;
          }
        }
        unlockedMilestones.push(milestone);
      }
    }

    const promotedEra = this.checkEraPromotion();
    const unlockedAchievements = this.checkAchievements();
    return { unlockedMilestones, promotedEra, unlockedAchievements };
  }

  getMilestoneProgress() {
    let current = null;
    let next = null;
    const cycleGoal = this.getCyclePopulationGoal();
    for (const milestone of this.data.milestones) {
      const effThreshold = milestone.id === 'humanite' ? cycleGoal : milestone.threshold;
      if (this.state.lifetimeEntries >= effThreshold) {
        current = milestone;
      } else if (!next) {
        next = milestone;
      }
    }
    const prevFloor = current ? (current.id === 'humanite' ? cycleGoal : current.threshold) : 0;
    const nextCeiling = next ? (next.id === 'humanite' ? cycleGoal : next.threshold) : cycleGoal;
    const ratio = next
      ? Math.min(1, Math.max(0, (this.state.lifetimeEntries - prevFloor) / (nextCeiling - prevFloor)))
      : 1;
    return { current, next, ratio, nextCeiling };
  }

  tryAutoBuy() {
    if (!this.getMetaLevel('secretariat_auto') || !this.state.settings.autoBuyEnabled) {
      return null;
    }
    let lastBoughtId = null;
    for (let step = 0; step < 10; step += 1) {
      let cheapestId = null;
      let cheapestCost = Infinity;
      for (const upg of this.data.runUpgrades) {
        const lvl = this.getRunLevel(upg.id);
        if (lvl >= this.getUpgradeMaxLevel(upg.id)) continue;
        const cost = this.getRunUpgradeCost(upg.id);
        if (cost <= this.state.currency && cost < cheapestCost) {
          cheapestCost = cost;
          cheapestId = upg.id;
        }
      }
      if (!cheapestId || !this.buyRunUpgrade(cheapestId, '1')) {
        break;
      }
      lastBoughtId = cheapestId;
    }
    return lastBoughtId;
  }

  save() {
    this.state.lastSavedAt = Date.now();
    try {
      localStorage.setItem(this.getStorageKey(), JSON.stringify(this.state));
    } catch {
      // Ignore quota errors
    }
  }

  load() {
    try {
      const raw = localStorage.getItem(this.getStorageKey());
      if (!raw) return null;
      return this.applyLoadedObject(JSON.parse(raw));
    } catch {
      return null;
    }
  }

  sanitizeNumber(val, fallback = 0, min = 0, max = 1e300) {
    if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
    return Math.min(max, Math.max(min, val));
  }

  applyLoadedObject(parsed) {
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    const base = this.createDefaultState();
    const oldSettings = parsed.settings && typeof parsed.settings === 'object' ? parsed.settings : {};

    let sfxVol = this.sanitizeNumber(oldSettings.sfxVolume, 0.75, 0, 1);
    let musVol = this.sanitizeNumber(oldSettings.musicVolume, 0.45, 0, 1);
    if (typeof oldSettings.soundEnabled === 'boolean' && oldSettings.sfxVolume === undefined) {
      sfxVol = oldSettings.soundEnabled ? 0.75 : 0;
      musVol = oldSettings.soundEnabled ? 0.45 : 0;
    }

    const cleanRunUpgrades = { ...base.runUpgrades };
    if (parsed.runUpgrades && typeof parsed.runUpgrades === 'object') {
      for (const upg of this.data.runUpgrades) {
        cleanRunUpgrades[upg.id] = Math.floor(this.sanitizeNumber(parsed.runUpgrades[upg.id], 0, 0, 9999));
      }
    }

    const cleanMetaUpgrades = { ...base.metaUpgrades };
    if (parsed.metaUpgrades && typeof parsed.metaUpgrades === 'object') {
      for (const [id, meta] of this.metaMap) {
        cleanMetaUpgrades[id] = Math.floor(this.sanitizeNumber(parsed.metaUpgrades[id], 0, 0, meta.maxLevel));
      }
    }

    const cleanDecrees = {};
    if (parsed.signedDecrees && typeof parsed.signedDecrees === 'object') {
      for (const [id, lvl] of Object.entries(parsed.signedDecrees)) {
        if (this.decreeMap.has(id)) {
          const cleanLvl = Math.floor(this.sanitizeNumber(lvl, 0, 0, 99));
          if (cleanLvl > 0) cleanDecrees[id] = cleanLvl;
        }
      }
    }

    const cleanStats = { ...base.statsTracker };
    if (parsed.statsTracker && typeof parsed.statsTracker === 'object') {
      for (const key of Object.keys(base.statsTracker)) {
        cleanStats[key] = this.sanitizeNumber(parsed.statsTracker[key], 0, 0);
      }
    }

    const cleanIncome = { ...base.incomeBySource };
    if (parsed.incomeBySource && typeof parsed.incomeBySource === 'object') {
      for (const key of Object.keys(base.incomeBySource)) {
        cleanIncome[key] = this.sanitizeNumber(parsed.incomeBySource[key], 0, 0);
      }
    }

    const cleanDaily = this.createDefaultDailyProgress(base.dailyProgress.date);
    if (
      parsed.dailyProgress &&
      typeof parsed.dailyProgress === 'object' &&
      parsed.dailyProgress.date === base.dailyProgress.date
    ) {
      for (const metric of DAILY_METRICS) {
        const maxCap = metric === 'bestCombo' || metric === 'totalStamps' ? Number.MAX_SAFE_INTEGER : 9999;
        cleanDaily[metric] = Math.floor(this.sanitizeNumber(parsed.dailyProgress[metric], 0, 0, maxCap));
      }
    }

    const cleanBestTimes = {};
    if (parsed.bestTimesByCycle && typeof parsed.bestTimesByCycle === 'object' && !Array.isArray(parsed.bestTimesByCycle)) {
      for (const [k, v] of Object.entries(parsed.bestTimesByCycle)) {
        if (/^\d+$/.test(k) && typeof v === 'number' && Number.isFinite(v) && v >= 1) {
          cleanBestTimes[k] = Math.floor(v);
        }
      }
    }

    const signedKeys = Object.keys(cleanDecrees);
    const cleanPriorityDecreeId =
      typeof parsed.priorityDecreeId === 'string' && cleanDecrees[parsed.priorityDecreeId] > 0
        ? parsed.priorityDecreeId
        : signedKeys[0] || null;
    const hasPriorProgress =
      this.sanitizeNumber(parsed.lifetimeEntries, 0, 0) > 0 || this.sanitizeNumber(parsed.reforms, 0, 0) > 0;

    this.state = {
      ...base,
      version: 11,
      currency: this.sanitizeNumber(parsed.currency, 0, 0),
      runCurrencyEarned: this.sanitizeNumber(parsed.runCurrencyEarned, 0, 0),
      runEntries: Math.floor(this.sanitizeNumber(parsed.runEntries, 0, 0)),
      lifetimeEntries: Math.floor(this.sanitizeNumber(parsed.lifetimeEntries, 0, 0)),
      seals: Math.floor(this.sanitizeNumber(parsed.seals, 0, 0)),
      reforms: Math.floor(this.sanitizeNumber(parsed.reforms, 0, 0)),
      bestCombo: Math.floor(this.sanitizeNumber(parsed.bestCombo, 0, 0)),
      currentEraIndex: Math.floor(this.sanitizeNumber(parsed.currentEraIndex, 0, 0, this.data.eras.length - 1)),
      buyMode: ['1', '10', 'max'].includes(parsed.buyMode) ? parsed.buyMode : '1',
      posture: VALID_POSTURES.includes(parsed.posture) ? parsed.posture : 'standard',
      gameSpeed: [1, 2, 3, 4].includes(parsed.gameSpeed) ? parsed.gameSpeed : 1,
      doctrine: VALID_DOCTRINES.includes(parsed.doctrine) ? parsed.doctrine : 'equilibre',
      activeMandate: VALID_MANDATES.includes(parsed.activeMandate) ? parsed.activeMandate : 'classique',
      infiniteMode: Boolean(parsed.infiniteMode),
      infiniteSector: Math.floor(this.sanitizeNumber(parsed.infiniteSector, 0, 0, 999)),
      infiniteSectorProgress: this.sanitizeNumber(parsed.infiniteSectorProgress, 0, 0),
      ascensionLevel: Math.floor(this.sanitizeNumber(parsed.ascensionLevel, 0, 0, 99)),
      cycleStartedPlayTimeSec: this.sanitizeNumber(parsed.cycleStartedPlayTimeSec, 0, 0),
      bestTimesByCycle: cleanBestTimes,
      dailyClaimedDate: typeof parsed.dailyClaimedDate === 'string' ? parsed.dailyClaimedDate : '',
      dailyProgress: cleanDaily,
      onboardingStep: Math.floor(
        this.sanitizeNumber(parsed.onboardingStep, hasPriorProgress ? 5 : 0, 0, 5)
      ),
      seenImpostorIntro: Boolean(parsed.seenImpostorIntro),
      seenBossIntro: Boolean(parsed.seenBossIntro),
      endingSeen: Boolean(parsed.endingSeen),
      runUpgrades: cleanRunUpgrades,
      metaUpgrades: cleanMetaUpgrades,
      signedDecrees: cleanDecrees,
      priorityDecreeId: cleanPriorityDecreeId,
      pendingDecreeIds: Array.isArray(parsed.pendingDecreeIds)
        ? parsed.pendingDecreeIds.filter((id) => this.decreeMap.has(id)).slice(0, 3)
        : [],
      pendingRerollsLeft:
        typeof parsed.pendingRerollsLeft === 'number' && Number.isFinite(parsed.pendingRerollsLeft)
          ? Math.max(0, Math.floor(parsed.pendingRerollsLeft))
          : null,
      runStartedAt: this.sanitizeNumber(parsed.runStartedAt, Date.now(), 0),
      runHistory: Array.isArray(parsed.runHistory) ? parsed.runHistory.slice(0, 8) : [],
      incomeBySource: cleanIncome,
      reachedMilestones: Array.isArray(parsed.reachedMilestones) ? parsed.reachedMilestones : [],
      unlockedAchievements: Array.isArray(parsed.unlockedAchievements) ? parsed.unlockedAchievements : [],
      unreadAchievements: Math.floor(this.sanitizeNumber(parsed.unreadAchievements, 0, 0)),
      victoryDismissed: Boolean(parsed.victoryDismissed),
      statsTracker: cleanStats,
      settings: {
        sfxVolume: sfxVol,
        musicVolume: musVol,
        reducedMotion: Boolean(oldSettings.reducedMotion),
        autoBuyEnabled: Boolean(oldSettings.autoBuyEnabled),
        hapticsEnabled: oldSettings.hapticsEnabled !== false
      },
      lastSavedAt: this.sanitizeNumber(parsed.lastSavedAt, Date.now(), 0)
    };
    this.checkEraPromotion();
    return this.computeOfflineGains();
  }

  computeOfflineGains() {
    const now = Date.now();
    const elapsedSec = Math.min(8 * 3600, Math.max(0, (now - (this.state.lastSavedAt || now)) / 1000));
    const stats = this.computeStats();
    if (elapsedSec < 30 || stats.autoArmsCount === 0) return null;
    const estHitsPerSec = Math.min(6, (stats.autoArmsCount / stats.autoInterval) * 1.6);
    const entries = Math.floor(estHitsPerSec * elapsedSec * stats.peoplePerEntity * 0.45);
    const currency = Math.floor(estHitsPerSec * elapsedSec * stats.baseEntityValue * 0.45);
    if (entries <= 0 && currency <= 0) return null;
    const res = this.recordValidation(entries, currency, 'auto');
    this.save();
    return {
      elapsedSec,
      entries,
      currency,
      triggeredVictory:
        res.unlockedMilestones.some((m) => m.id === 'humanite') && !this.state.victoryDismissed
    };
  }

  exportSaveJson() {
    this.save();
    return JSON.stringify(this.state, null, 2);
  }

  importSaveJson(raw) {
    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      Array.isArray(parsed) ||
      typeof parsed.currency !== 'number' ||
      !Number.isFinite(parsed.currency) ||
      parsed.currency < 0
    ) {
      throw new Error('Format JSON invalide');
    }
    this.applyLoadedObject(parsed);
    this.buffs = this.createDefaultBuffs();
    this.save();
    this.emitChange();
  }

  hardReset() {
    localStorage.removeItem(this.getStorageKey());
    this.state = this.createDefaultState();
    this.buffs = this.createDefaultBuffs();
    this.save();
    this.emitChange();
  }
}

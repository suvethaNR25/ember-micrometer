const canvas = document.querySelector("#workshop");
const ctx = canvas.getContext("2d");
const beginButton = document.querySelector("#begin-button");
const buttonLabel = document.querySelector("#button-label");
const runStatus = document.querySelector("#run-status");
const gameCard = document.querySelector(".game-card");
const dialReading = document.querySelector("#dial-reading");
const dialDivision = document.querySelector("#dial-division");
const bridgePosition = document.querySelector("#bridge-position");
const bridgeReading = document.querySelector("#bridge-reading");
const calibrationIndicator = document.querySelector("#calibration-indicator");
const calibrationLabel = document.querySelector("#calibration-label");
const calibrationChances = document.querySelector("#calibration-chances");
const calibrationBudget = document.querySelector(".calibration-budget");
const gearNetworkHint = document.querySelector("#gear-network-hint");
const bridgeFeedback = document.querySelector("#bridge-feedback");
const bridgeResult = document.querySelector("#bridge-result");
const bridgeRule = document.querySelector(".bridge-rule");
const draftIndicator = document.querySelector("#draft-indicator");
const draftIndicatorText = document.querySelector("#draft-indicator-text");
const selectedBridgeLabel = document.querySelector("#selected-bridge-label");
const bridgeTabs = Array.from(document.querySelectorAll(".bridge-tab"));
const bridgeSelector = document.querySelector(".bridge-selector");
const thimbleButtons = Array.from(document.querySelectorAll(".thimble-step"));
const retryButton = document.querySelector("#retry-run");
const releaseButton = document.querySelector("#release-marble");
const advanceLevelButton = document.querySelector("#advance-level");
const objectiveName = document.querySelector(".objective-name");
const objectiveStageLabel = document.querySelector("#objective-stage-label");
const locationName = document.querySelector("#location-name");
const scoreOutput = document.querySelector("#score");
const levelLabel = document.querySelector("#level-label");
const escapeAction = document.querySelector("#escape-action");

const width = 1440;
const height = 810;
const divisionsPerTurn = 50;
const maxMicrometerTicks = 500;
const alignmentToleranceTicks = 2;
const dialCenter = { x: 911, y: 501 };
const marbleStartX = 520;
const marbleRadius = 17;
const railHalfWidth = 17;
const collisionRadius = marbleRadius + railHalfWidth;
const trackSampleSpacing = 2;
const pixelsPerMillimeter = 10;
const levelConfigs = {
  1: {
    number: 1,
    bridgeCount: 2,
    calibrationAttempts: 3,
    bridgePositionPeriodSeconds: 12,
    alignmentTargetsTicks: [[260, 222], [240, 196], [220, 171]],
    marbleDiameterMm: 3.4,
    safeGapMm: 3.2,
    completionScore: 100,
    marbleSpeed: 245,
    bridgeMotionAmplitude: 14,
    gearTeeth: [14, 11, 10],
    movingObstacles: [
      { x: 592, horizontalAmplitude: 23, verticalAmplitude: 32, periodSeconds: 2.8, phase: .3 },
    ],
    collisionRestitution: .04,
    rollingFriction: 14,
    charcoalDrafts: true,
    firstDraftZone: 1,
    drafts: {
      warningSeconds: 1.1,
      activeSeconds: 2.2,
      calmSeconds: 1.5,
      unsafeGapMm: 2.8,
      windAcceleration: 120,
      zoneHalfWidth: 145,
    },
  },
  2: {
    number: 2,
    bridgeCount: 2,
    calibrationAttempts: 3,
    bridgePositionPeriodSeconds: 10,
    alignmentTargetsTicks: [[230, 173], [220, 160], [210, 147]],
    marbleDiameterMm: 3.4,
    safeGapMm: 2.9,
    completionScore: 150,
    marbleSpeed: 315,
    bridgeMotionAmplitude: 26,
    gearTeeth: [16, 12, 9],
    movingObstacles: [
      { x: 592, horizontalAmplitude: 28, verticalAmplitude: 36, periodSeconds: 2.5, phase: .2 },
      { x: 855, horizontalAmplitude: 34, verticalAmplitude: 40, periodSeconds: 2.1, phase: 2.1 },
    ],
    collisionRestitution: .08,
    rollingFriction: 11,
    charcoalDrafts: true,
    firstDraftZone: 0,
    drafts: {
      warningSeconds: .9,
      activeSeconds: 2.5,
      calmSeconds: 1.1,
      unsafeGapMm: 2.35,
      windAcceleration: 170,
      zoneHalfWidth: 165,
    },
  },
  3: {
    number: 3,
    bridgeCount: 3,
    calibrationAttempts: 2,
    initialBridgeTicks: [30, 330, 30],
    bridgePositionPeriodSeconds: 8,
    alignmentTargetsTicks: [[120, 192, 230], [129, 178, 250], [111, 205, 210]],
    marbleDiameterMm: 3.4,
    safeGapMm: 2.6,
    completionScore: 200,
    perfectRunBonus: 100,
    marbleSpeed: 360,
    bridgeMotionAmplitude: 34,
    gearTeeth: [20, 13, 9],
    movingObstacles: [
      { x: 590, horizontalAmplitude: 31, verticalAmplitude: 38, periodSeconds: 2.2, phase: .5 },
      { x: 855, horizontalAmplitude: 36, verticalAmplitude: 42, periodSeconds: 1.9, phase: 2.3 },
      { x: 1070, horizontalAmplitude: 39, verticalAmplitude: 46, periodSeconds: 1.7, phase: 4.1 },
    ],
    collisionRestitution: .12,
    rollingFriction: 9,
    charcoalDrafts: true,
    firstDraftZone: 1,
    drafts: {
      warningSeconds: .75,
      activeSeconds: 2.8,
      calmSeconds: .8,
      unsafeGapMm: 2.1,
      windAcceleration: 220,
      zoneHalfWidth: 180,
    },
  },
  4: {
    number: 4,
    bridgeCount: 4,
    gearCount: 4,
    calibrationAttempts: 2,
    initialBridgeTicks: [30, 330, 30, 330],
    bridgePositionPeriodSeconds: 7,
    alignmentTargetsTicks: [[120, 218, 180, 130], [130, 205, 197, 108], [140, 193, 213, 86]],
    marbleDiameterMm: 3.4,
    safeGapMm: 2.3,
    completionScore: 250,
    perfectRunBonus: 150,
    marbleSpeed: 405,
    bridgeMotionAmplitude: 43,
    gearTeeth: [20, 16, 12, 9],
    gearNetworks: [
      { name: "FURNACE DRIVE", bridgeIndices: [0, 1], driverBridgeIndex: 0 },
      { name: "BRIDGE SYNCHRONIZER", bridgeIndices: [1, 2, 3], driverBridgeIndex: 1 },
    ],
    couplingBridgeIndex: 1,
    bridgePositionOffsets: [0, 1, 2, 1],
    movingObstacles: [
      { x: 575, horizontalAmplitude: 32, verticalAmplitude: 39, periodSeconds: 2, phase: .4 },
      { x: 845, horizontalAmplitude: 37, verticalAmplitude: 43, periodSeconds: 1.8, phase: 1.9 },
      { x: 1060, horizontalAmplitude: 41, verticalAmplitude: 47, periodSeconds: 1.6, phase: 3.4 },
      { x: 1250, horizontalAmplitude: 44, verticalAmplitude: 50, periodSeconds: 1.45, phase: 5 },
    ],
    collisionRestitution: .16,
    rollingFriction: 8,
    charcoalDrafts: true,
    firstDraftZone: 2,
    drafts: {
      warningSeconds: .65,
      activeSeconds: 3,
      calmSeconds: .65,
      unsafeGapMm: 1.8,
      windAcceleration: 260,
      zoneHalfWidth: 190,
    },
  },
};
const finalLevelNumber = Math.max(...Object.keys(levelConfigs).map(Number));
let activeLevelConfig = levelConfigs[1];
let maximumSafeGap = activeLevelConfig.safeGapMm * pixelsPerMillimeter;
const micrometerNodes = [
  { id: "A", x: 650 },
  { id: "B", x: 860 },
  { id: "C", x: 1070 },
  { id: "D", x: 1280 },
  { id: "E", x: 1408 },
];
const bridges = [
  { id: "AB", leftNode: "A", rightNode: "B", centerX: 755, ticks: 400, outcome: "pending" },
  { id: "BC", leftNode: "B", rightNode: "C", centerX: 965, ticks: 400, outcome: "pending" },
  { id: "CD", leftNode: "C", rightNode: "D", centerX: 1175, ticks: 400, outcome: "pending" },
  { id: "DE", leftNode: "D", rightNode: "E", centerX: 1344, ticks: 400, outcome: "pending" },
];
let charcoalDraftConfig = activeLevelConfig.drafts;
const trackCurves = [
  { x0: 0, y0: 610, x1: 185, y1: 558, x2: 279, y2: 650, x3: 442, y3: 621 },
  { x0: 442, y0: 621, x1: 611, y1: 590, x2: 682, y2: 672, x3: 861, y3: 631 },
  { x0: 861, y0: 631, x1: 1060, y1: 585, x2: 1181, y2: 624, x3: 1440, y3: 565 },
];
const levelThreeTrackCurves = [
  { x0: 0, y0: 611, x1: 166, y1: 552, x2: 291, y2: 676, x3: 442, y3: 620 },
  { x0: 442, y0: 620, x1: 580, y1: 561, x2: 714, y2: 692, x3: 861, y3: 635 },
  { x0: 861, y0: 635, x1: 1008, y1: 568, x2: 1149, y2: 678, x3: 1440, y3: 568 },
];
const levelFourTrackCurves = [
  { x0: 0, y0: 610, x1: 162, y1: 548, x2: 286, y2: 681, x3: 442, y3: 620 },
  { x0: 442, y0: 620, x1: 574, y1: 548, x2: 708, y2: 700, x3: 861, y3: 635 },
  { x0: 861, y0: 635, x1: 1004, y1: 562, x2: 1142, y2: 685, x3: 1440, y3: 568 },
];
const gears = [
  { x: 1168, y: 297, radius: 113, teeth: 14 },
  { x: 1328, y: 405, radius: 68, teeth: 11 },
  { x: 1062, y: 432, radius: 52, teeth: 10 },
  { x: 1375, y: 300, radius: 30, teeth: 8 },
];
const standardGearLayout = gears.map((gear) => ({ ...gear }));
const levelThreeGearLayout = [
  { x: 1050, y: 352, radius: 64, teeth: 14 },
  { x: 1168, y: 352, radius: 64, teeth: 14 },
  { x: 1286, y: 352, radius: 64, teeth: 14 },
];
const levelFourGearLayout = [
  { x: 1010, y: 350, radius: 47, teeth: 20 },
  { x: 1104, y: 350, radius: 47, teeth: 16 },
  { x: 1198, y: 350, radius: 47, teeth: 12 },
  { x: 1292, y: 350, radius: 47, teeth: 9 },
];
const auxiliaryGears = [
  { x: 716, y: 295, radius: 36, teeth: 14 },
  { x: 788, y: 295, radius: 36, teeth: 11 },
  { x: 860, y: 295, radius: 36, teeth: 8 },
];
const gearTrain = {
  idlerIndex: 2,
  phase: 0,
  idleSpeed: 0.00035,
  referenceTicks: bridges.slice(0, activeLevelConfig.bridgeCount).map((bridge) => bridge.ticks),
};
const draftState = {
  enabled: false,
  elapsed: 0,
  phase: "standby",
  phaseRemaining: 0,
  zoneIndex: 1,
  noticeKey: "",
};

let pixelRatio = 1;
let lastFrameTime = 0;
let hazardElapsed = 0;
let sceneScale = 1;
let sceneOffsetX = 0;
let sceneOffsetY = 0;
let bridgePositionSignature = "";
let calibrationAttemptsRemaining = levelConfigs[1].calibrationAttempts;
let gearNetworkStates = [];
let gearNetworkHintKey = "";
const gameState = {
  mode: "idle",
  currentLevel: 1,
  selectedBridgeIndex: 0,
  score: 0,
  completedLevels: new Set(),
  checkpoint: null,
  motionElapsed: 0,
};
const micrometerState = {
  ticks: 400,
  dragging: false,
  previousPointerAngle: 0,
  dragRemainder: 0,
};
const marbleState = {
  x: marbleStartX,
  y: 0,
  vx: 0,
  vy: 0,
  rotation: 0,
  status: "ready",
  crossing: false,
  falling: false,
  bridgeStallTime: 0,
  bridgeIndex: 0,
};
let trackSamples = Array.from({ length: width / trackSampleSpacing + 1 }, (_, index) => {
  const x = index * trackSampleSpacing;
  return { x, y: trackYAt(x) };
});
function rebuildTrackSamples() {
  trackSamples = Array.from({ length: width / trackSampleSpacing + 1 }, (_, index) => {
    const x = index * trackSampleSpacing;
    return { x, y: trackYAt(x) };
  });
}
let embers = Array.from({ length: 72 }, (_, i) => {
  const charcoal = i % 3 === 0;
  return {
    x: 590 + Math.random() * 335,
    y: 455 + Math.random() * 270,
    rise: 0.25 + Math.random() * 1.15,
    phase: Math.random() * Math.PI * 2,
    size: charcoal ? 2.2 + Math.random() * 1.8 : 1 + Math.random() * 2.2,
    charcoal,
  };
});

function cubicValue(start, control1, control2, end, t) {
  const inverse = 1 - t;
  return inverse ** 3 * start + 3 * inverse ** 2 * t * control1 + 3 * inverse * t ** 2 * control2 + t ** 3 * end;
}

function currentTrackCurves() {
  return activeLevelConfig.number === 4
    ? levelFourTrackCurves
    : activeLevelConfig.number === 3 ? levelThreeTrackCurves : trackCurves;
}

function trackYAt(x) {
  const clampedX = Math.max(0, Math.min(width, x));
  const curves = currentTrackCurves();
  const curve = curves.find((segment) => clampedX <= segment.x3) || curves[curves.length - 1];
  let low = 0;
  let high = 1;
  for (let i = 0; i < 16; i++) {
    const middle = (low + high) / 2;
    if (cubicValue(curve.x0, curve.x1, curve.x2, curve.x3, middle) < clampedX) low = middle;
    else high = middle;
  }
  return cubicValue(curve.y0, curve.y1, curve.y2, curve.y3, (low + high) / 2);
}

function trackPointAt(x) {
  const clampedX = Math.max(0, Math.min(width, x));
  const index = Math.min(trackSamples.length - 2, Math.floor(clampedX / trackSampleSpacing));
  const start = trackSamples[index];
  const end = trackSamples[index + 1];
  const amount = (clampedX - start.x) / (end.x - start.x);
  return { x: clampedX, y: start.y + (end.y - start.y) * amount };
}

function trackNormalAt(x) {
  const before = trackPointAt(x - 1);
  const after = trackPointAt(x + 1);
  const dx = after.x - before.x;
  const dy = after.y - before.y;
  const length = Math.hypot(dx, dy);
  return { x: dy / length, y: -dx / length };
}

function activeBridgeCount() {
  return activeLevelConfig.bridgeCount;
}

function bridgeCountWord() {
  return ["", "", "two", "three", "four"][activeBridgeCount()];
}

function activeBridges() {
  return bridges.slice(0, activeBridgeCount());
}

function allBridgesAligned() {
  return activeBridges().every((_, index) => bridgeIsAligned(index));
}

function hasLevelVictoryCondition() {
  return activeBridges().every((bridge) => bridge.outcome === "success")
    && allBridgesAligned();
}

function canAdjustBridgeGaps() {
  return (gameState.mode !== "running" || marbleState.status !== "rolling")
    && calibrationAttemptsRemaining > 0;
}

function gearDirection(index) {
  return activeLevelConfig.number >= 3 && index % 2 === 1 ? -1 : 1;
}

function movingObstaclePosition(obstacle) {
  const phase = hazardElapsed * Math.PI * 2 / obstacle.periodSeconds + obstacle.phase;
  const x = obstacle.x + Math.sin(phase) * obstacle.horizontalAmplitude;
  const y = trackYAt(x) - 45 + Math.cos(phase) * obstacle.verticalAmplitude;
  return { x, y };
}

function bridgePositionPhase() {
  const elapsed = gameState.motionElapsed / activeLevelConfig.bridgePositionPeriodSeconds;
  const fullCycles = Math.floor(elapsed);
  return {
    current: ((fullCycles % 3) + 3) % 3,
    progress: elapsed - fullCycles,
  };
}

function bridgePositionIndex() {
  const phase = bridgePositionPhase();
  return phase.progress >= .8 ? (phase.current + 1) % 3 : phase.current;
}

function bridgeGapBounds(bridge = bridges[gameState.selectedBridgeIndex]) {
  const gapWidth = (bridge.ticks / 100) * pixelsPerMillimeter;
  const phase = bridgePositionPhase();
  const offsets = [0, -activeLevelConfig.bridgeMotionAmplitude, activeLevelConfig.bridgeMotionAmplitude];
  const bridgeIndex = bridges.indexOf(bridge);
  const positionOffset = activeLevelConfig.bridgePositionOffsets
    ? activeLevelConfig.bridgePositionOffsets[bridgeIndex]
    : 0;
  const currentPosition = (phase.current + positionOffset) % offsets.length;
  const next = (currentPosition + 1) % offsets.length;
  const transition = Math.max(0, Math.min(1, (phase.progress - .8) / .2));
  const easedTransition = transition * transition * (3 - 2 * transition);
  const offset = offsets[currentPosition] + (offsets[next] - offsets[currentPosition]) * easedTransition;
  const centerX = bridge.centerX + offset;
  return {
    width: gapWidth,
    left: centerX - gapWidth / 2,
    right: centerX + gapWidth / 2,
    centerX,
    positionIndex: bridgePositionIndex(),
  };
}

function bridgeSafeGapLimit(bridgeIndex) {
  const draftTargetsBridge = draftState.enabled
    && draftState.phase === "active"
    && draftState.zoneIndex === bridgeIndex;
  return draftTargetsBridge
    ? charcoalDraftConfig.unsafeGapMm * pixelsPerMillimeter
    : maximumSafeGap;
}

function bridgeAlignmentTargetTicks(bridgeIndex) {
  return activeLevelConfig.alignmentTargetsTicks[bridgePositionIndex()][bridgeIndex];
}

function bridgeIsAligned(bridgeIndex) {
  const bridge = activeBridges()[bridgeIndex];
  if (!bridge) return false;
  const targetTicks = bridgeAlignmentTargetTicks(bridgeIndex);
  return Math.abs(bridge.ticks - targetTicks) <= alignmentToleranceTicks
    && bridge.ticks / 100 <= bridgeSafeGapLimit(bridgeIndex) / pixelsPerMillimeter;
}

function updateDraftIndicator() {
  const currentBridges = activeBridges();
  const bridge = currentBridges[draftState.zoneIndex];
  draftIndicator.dataset.state = draftState.phase;
  if (draftState.phase === "standby") {
    draftIndicatorText.textContent = "DRAFTS READY · ROLL TO START";
  } else if (draftState.phase === "warning") {
    draftIndicatorText.textContent = `DRAFT WARNING · ${bridge.leftNode}–${bridge.rightNode} · ${draftState.phaseRemaining.toFixed(1)}S`;
  } else if (draftState.phase === "active") {
    draftIndicatorText.textContent = `DRAFT ACTIVE · ${bridge.leftNode}–${bridge.rightNode} · ${draftState.phaseRemaining.toFixed(1)}S`;
  } else if (draftState.phase === "calm") {
    const nextBridge = currentBridges[(draftState.zoneIndex + 1) % currentBridges.length];
    draftIndicatorText.textContent = `DRAFTS CLEAR · NEXT ${nextBridge.leftNode}–${nextBridge.rightNode} · ${draftState.phaseRemaining.toFixed(1)}S`;
  } else {
    draftIndicatorText.textContent = "DRAFTS CALMED";
  }
}

function updateBridgeRule() {
  const active = draftState.enabled && draftState.phase === "active";
  const warning = draftState.enabled && draftState.phase === "warning";
  if (active) {
    const bridge = activeBridges()[draftState.zoneIndex];
    bridgeRule.textContent = `DRAFT ACTIVE · ${bridge.leftNode}–${bridge.rightNode} LIMIT ≤ ${charcoalDraftConfig.unsafeGapMm.toFixed(2)} MM`;
  } else if (warning) {
    const bridge = activeBridges()[draftState.zoneIndex];
    bridgeRule.textContent = `DRAFT WARNING · ${bridge.leftNode}–${bridge.rightNode} SOON · LIMIT ≤ ${charcoalDraftConfig.unsafeGapMm.toFixed(2)} MM`;
  } else {
    const networkLabel = activeLevelConfig.gearNetworks
      ? "TWO COUPLED GEAR NETWORKS"
      : activeBridgeCount() === 3
        ? "3-RING GEAR NETWORK"
        : activeBridgeCount() === 4
          ? "4-RING SYNCHRONIZED TRAIN"
          : activeLevelConfig.number === 2 ? "RATIO GEAR TRAIN" : "GEARS LINKED";
    bridgeRule.textContent = `${activeLevelConfig.charcoalDrafts ? "DRAFTS ON" : "DRAFTS OFF"} · ${networkLabel} · SHIFT ${activeLevelConfig.bridgePositionPeriodSeconds}S · ALIGN P${bridgePositionIndex() + 1}`;
  }
}

function updateGearNetworkHint() {
  const networkCount = activeLevelConfig.gearNetworks ? activeLevelConfig.gearNetworks.length : 0;
  gearNetworkHint.hidden = networkCount === 0;
  if (!networkCount) {
    gearNetworkHintKey = "";
    return;
  }

  const phase = bridgePositionPhase();
  const progressToShift = phase.progress < .8 ? .8 - phase.progress : 1.8 - phase.progress;
  const secondsToShift = Math.max(0, progressToShift * activeLevelConfig.bridgePositionPeriodSeconds);
  const countdown = secondsToShift.toFixed(1);
  const key = `${networkCount}:${countdown}`;
  if (key === gearNetworkHintKey) return;
  gearNetworkHintKey = key;
  gearNetworkHint.textContent = `${networkCount} COUPLED LOOPS · B–C SHARES BOTH · SHIFT IN ${countdown}S`;
}

function updateDraftCycle(delta) {
  if (!draftState.enabled || gameState.mode === "idle" || gameState.mode === "paused") return;
  draftState.elapsed += delta;
  const cycleDuration = charcoalDraftConfig.warningSeconds
    + charcoalDraftConfig.activeSeconds
    + charcoalDraftConfig.calmSeconds;
  const cycleIndex = Math.floor(draftState.elapsed / cycleDuration);
  const cycleTime = draftState.elapsed % cycleDuration;
  draftState.zoneIndex = (activeLevelConfig.firstDraftZone + cycleIndex) % activeBridgeCount();
  draftState.phase = cycleTime < charcoalDraftConfig.warningSeconds
    ? "warning"
    : cycleTime < charcoalDraftConfig.warningSeconds + charcoalDraftConfig.activeSeconds
      ? "active"
      : "calm";
  draftState.phaseRemaining = draftState.phase === "warning"
    ? charcoalDraftConfig.warningSeconds - cycleTime
    : draftState.phase === "active"
      ? charcoalDraftConfig.warningSeconds + charcoalDraftConfig.activeSeconds - cycleTime
      : cycleDuration - cycleTime;

  const noticeKey = `${draftState.phase}:${draftState.zoneIndex}:${Math.ceil(draftState.phaseRemaining * 10)}`;
  if (noticeKey !== draftState.noticeKey) {
    draftState.noticeKey = noticeKey;
    updateDraftIndicator();
    updateBridgeRule();
    updateBridgeIndicators();
  }
}

function startDraftCycle() {
  draftState.enabled = activeLevelConfig.charcoalDrafts;
  draftState.elapsed = 0;
  draftState.phase = draftState.enabled ? "warning" : "standby";
  draftState.phaseRemaining = charcoalDraftConfig.warningSeconds;
  draftState.zoneIndex = activeLevelConfig.firstDraftZone;
  draftState.noticeKey = "";
  updateDraftIndicator();
  updateBridgeRule();
  updateBridgeIndicators();
}

function stopDraftCycle() {
  draftState.enabled = false;
  draftState.phase = "calmed";
  draftState.phaseRemaining = 0;
  draftState.noticeKey = "";
  updateDraftIndicator();
  updateBridgeRule();
  updateBridgeIndicators();
}

function resetMarble(launch, useCheckpoint = false) {
  if (launch) {
    if (calibrationAttemptsRemaining <= 0) return false;
    calibrationAttemptsRemaining--;
    updateCalibrationBudget();
  }
  const checkpoint = launch && useCheckpoint ? gameState.checkpoint : null;
  const startX = checkpoint ? checkpoint.x : marbleStartX;
  const normal = trackNormalAt(startX);
  const trackPoint = trackPointAt(startX);
  marbleState.x = startX;
  marbleState.y = trackPoint.y + normal.y * collisionRadius;
  marbleState.vx = launch ? activeLevelConfig.marbleSpeed : 0;
  marbleState.vy = 0;
  marbleState.rotation = 0;
  marbleState.status = launch ? "rolling" : "ready";
  marbleState.crossing = false;
  marbleState.falling = false;
  marbleState.bridgeStallTime = 0;
  marbleState.bridgeIndex = checkpoint ? checkpoint.bridgeIndex : 0;
  if (launch) {
    bridges.forEach((bridge, index) => {
      if (!checkpoint || index >= checkpoint.bridgeIndex) bridge.outcome = "pending";
    });
    startDraftCycle();
  }
  bridgeFeedback.dataset.outcome = "ready";
  bridgeResult.textContent = launch
    ? checkpoint
      ? `CHECKPOINT ${checkpoint.nodeId} · ROLLING TO ${activeBridges()[checkpoint.bridgeIndex].rightNode}`
      : "ROLLING TO BRIDGE A–B"
    : `ALIGN ALL BRIDGE RINGS · POSITION ${bridgePositionIndex() + 1}`;
  releaseButton.hidden = !(!launch && gameState.mode === "calibrating");
  retryButton.hidden = true;
  updateBridgeIndicators();
  return true;
}

function finishBridgeCrossing(success, failureReason = "") {
  stopDraftCycle();
  if (!success && activeBridges()[marbleState.bridgeIndex]) {
    const failedBridge = activeBridges()[marbleState.bridgeIndex];
    failedBridge.outcome = "failed";
    gameState.selectedBridgeIndex = marbleState.bridgeIndex;
    micrometerState.ticks = failedBridge.ticks;
    updateMicrometer();
  }
  marbleState.status = success ? "success" : "failed";
  marbleState.falling = !success;
  bridgeFeedback.dataset.outcome = success ? "success" : "failed";
  releaseButton.hidden = true;
  if (success) {
    let bonusScore = 0;
    if (!gameState.completedLevels.has(gameState.currentLevel)) {
      gameState.completedLevels.add(gameState.currentLevel);
      gameState.score += activeLevelConfig.completionScore;
      if (activeLevelConfig.perfectRunBonus
        && calibrationAttemptsRemaining === activeLevelConfig.calibrationAttempts - 1) {
        bonusScore = activeLevelConfig.perfectRunBonus;
        gameState.score += bonusScore;
      }
      scoreOutput.textContent = String(gameState.score).padStart(3, "0");
    }
    const hasNextLevel = gameState.currentLevel < finalLevelNumber;
    const reward = `+${activeLevelConfig.completionScore} POINTS${bonusScore ? ` · +${bonusScore} FIRST-TRY BONUS` : ""}`;
    bridgeResult.textContent = hasNextLevel
      ? gameState.currentLevel === 3
        ? `LEVEL 3 VICTORY · THREE BRIDGES SYNCHRONIZED · ${reward}`
        : `LEVEL ${activeLevelConfig.number} COMPLETE · ${reward}`
      : `ALL CHALLENGES COMPLETE · ${reward}`;
    objectiveName.textContent = gameState.currentLevel === 3
      ? "Level 3 victory · Level 4 unlocked"
      : `Path crossed · Level ${activeLevelConfig.number} complete`;
    retryButton.hidden = true;
    advanceLevelButton.hidden = !hasNextLevel;
    if (hasNextLevel) advanceLevelButton.textContent = `UNLOCK LEVEL ${gameState.currentLevel + 1}`;
  } else {
    bridgeResult.textContent = failureReason || `BRIDGE ${activeBridges()[marbleState.bridgeIndex].leftNode}–${activeBridges()[marbleState.bridgeIndex].rightNode} FAILED`;
    objectiveName.textContent = calibrationAttemptsRemaining <= 0
      ? "Calibration chances exhausted"
      : gameState.checkpoint
        ? `Checkpoint ${gameState.checkpoint.nodeId} saved · retry from here`
        : `Bridge ${activeBridges()[marbleState.bridgeIndex].leftNode}–${activeBridges()[marbleState.bridgeIndex].rightNode} failed · retry`;
    retryButton.hidden = false;
    retryButton.textContent = calibrationAttemptsRemaining > 0
      ? gameState.checkpoint ? `RETRY FROM ${gameState.checkpoint.nodeId}` : "ROLL AGAIN"
      : "NO CALIBRATIONS LEFT";
    advanceLevelButton.hidden = true;
  }
  runStatus.textContent = success
    ? gameState.currentLevel === finalLevelNumber
      ? "WORKSHOP COMPLETE"
      : gameState.currentLevel === 3 ? "LEVEL 3 VICTORY" : `LEVEL ${activeLevelConfig.number} COMPLETE`
    : "BRIDGE FAILED";
  runStatus.parentElement.classList.remove("is-active");
  runStatus.parentElement.classList.toggle("is-success", success);
  runStatus.parentElement.classList.toggle("is-failed", !success);
  if (!success) {
    updateMicrometer();
    if (failureReason) bridgeResult.textContent = failureReason;
  }
  updateCalibrationControls();
}

function resolveTrackCollisions(gaps, safeGapLimits, alignmentStates, delta) {
  const first = Math.max(0, Math.floor((marbleState.x - collisionRadius) / trackSampleSpacing));
  const last = Math.min(trackSamples.length - 2, Math.ceil((marbleState.x + collisionRadius) / trackSampleSpacing));
  let nearestCollision = null;

  for (let i = first; i <= last; i++) {
    const start = trackSamples[i];
    const end = trackSamples[i + 1];
    if (gaps.some((gap, index) =>
      (!alignmentStates[index] || gap.width > safeGapLimits[index]) && start.x < gap.right && end.x > gap.left,
    )) continue;

    const segmentX = end.x - start.x;
    const segmentY = end.y - start.y;
    const lengthSquared = segmentX * segmentX + segmentY * segmentY;
    const projection = Math.max(0, Math.min(1,
      ((marbleState.x - start.x) * segmentX + (marbleState.y - start.y) * segmentY) / lengthSquared,
    ));
    const closestX = start.x + segmentX * projection;
    const closestY = start.y + segmentY * projection;
    const offsetX = marbleState.x - closestX;
    const offsetY = marbleState.y - closestY;
    const distance = Math.hypot(offsetX, offsetY);
    if (!distance || distance >= collisionRadius) continue;

    const normalX = offsetX / distance;
    const normalY = offsetY / distance;
    if (normalY > .35) continue;

    if (!nearestCollision || distance < nearestCollision.distance) {
      nearestCollision = { distance, normalX, normalY };
    }
  }

  if (!nearestCollision) return;
  const { distance, normalX, normalY } = nearestCollision;
  const penetration = collisionRadius - distance;
  marbleState.x += normalX * penetration;
  marbleState.y += normalY * penetration;

  const normalSpeed = marbleState.vx * normalX + marbleState.vy * normalY;
  if (normalSpeed < 0) {
    const bounce = 1 + activeLevelConfig.collisionRestitution;
    marbleState.vx -= normalSpeed * bounce * normalX;
    marbleState.vy -= normalSpeed * bounce * normalY;
  }

  const tangentX = -normalY;
  const tangentY = normalX;
  const tangentSpeed = marbleState.vx * tangentX + marbleState.vy * tangentY;
  const friction = Math.min(Math.abs(tangentSpeed), activeLevelConfig.rollingFriction * delta);
  marbleState.vx -= Math.sign(tangentSpeed) * friction * tangentX;
  marbleState.vy -= Math.sign(tangentSpeed) * friction * tangentY;
}

function updateMarblePhysics(delta) {
  let remaining = delta;
  while (remaining > 0 && (marbleState.status === "rolling" || marbleState.falling)) {
    const step = Math.min(remaining, 1 / 120);
    remaining -= step;

    if (draftState.enabled && draftState.phase === "active") {
      const draftBridge = activeBridges()[draftState.zoneIndex];
      if (Math.abs(marbleState.x - bridgeGapBounds(draftBridge).centerX) <= charcoalDraftConfig.zoneHalfWidth) {
        const draftDirection = activeBridgeCount() === 3 || draftState.zoneIndex % 2 === 0 ? 1 : -1;
        marbleState.vx += draftDirection * charcoalDraftConfig.windAcceleration * step;
      }
    }
    marbleState.vy += 900 * step;
    marbleState.vx *= Math.exp(-.08 * step);
    marbleState.x += marbleState.vx * step;
    marbleState.y += marbleState.vy * step;
    marbleState.rotation += marbleState.vx / marbleRadius * step;

    if (marbleState.status === "failed") {
      if (marbleState.y > height + marbleRadius) marbleState.falling = false;
      continue;
    }

    const struckObstacle = activeLevelConfig.movingObstacles.find((obstacle) => {
      const position = movingObstaclePosition(obstacle);
      return Math.hypot(marbleState.x - position.x, marbleState.y - position.y) <= marbleRadius + 15;
    });
    if (struckObstacle) {
      finishBridgeCrossing(false, "STRUCK BY A MOVING FORGE HAZARD");
      continue;
    }

    const currentBridges = activeBridges();
    const gaps = currentBridges.map((bridge) => bridgeGapBounds(bridge));
    const safeGapLimits = currentBridges.map((_, index) => bridgeSafeGapLimit(index));
    const alignmentStates = currentBridges.map((_, index) => bridgeIsAligned(index));
    const bridge = currentBridges[marbleState.bridgeIndex];
    if (!bridge) continue;
    const gap = gaps[marbleState.bridgeIndex];
    const safeGap = gaps.find((candidate, index) =>
      alignmentStates[index]
      && candidate.width <= safeGapLimits[index]
      && marbleState.x >= candidate.left - collisionRadius
      && marbleState.x <= candidate.right + collisionRadius,
    );
    if (safeGap) {
      const slope = (trackPointAt(marbleState.x + 1).y - trackPointAt(marbleState.x - 1).y) / 2;
      marbleState.y = trackPointAt(marbleState.x).y - collisionRadius;
      marbleState.vy = marbleState.vx * slope;
    } else {
      resolveTrackCollisions(gaps, safeGapLimits, alignmentStates, step);
    }

    if (!marbleState.crossing && marbleState.x + marbleRadius >= gap.left) {
      marbleState.crossing = true;
      marbleState.bridgeStallTime = 0;
      bridgeResult.textContent = `MARBLE ON BRIDGE ${bridge.leftNode}–${bridge.rightNode}`;
    }

    const trackTop = trackPointAt(marbleState.x).y - marbleRadius;
    if (marbleState.crossing && marbleState.x > gap.left - marbleRadius) {
      if ((!alignmentStates[marbleState.bridgeIndex] || gap.width > safeGapLimits[marbleState.bridgeIndex]) && marbleState.y > trackTop) finishBridgeCrossing(false);
      if (marbleState.status === "rolling") {
        marbleState.bridgeStallTime = Math.abs(marbleState.vx) < 30 ? marbleState.bridgeStallTime + step : 0;
        if (marbleState.bridgeStallTime > .35) finishBridgeCrossing(false);
      }
    }

    if (marbleState.status === "rolling" && marbleState.crossing && marbleState.x > gap.right + marbleRadius) {
      if (!alignmentStates[marbleState.bridgeIndex] || gap.width > safeGapLimits[marbleState.bridgeIndex]) {
        finishBridgeCrossing(false);
      } else {
        bridge.outcome = "success";
        updateBridgeIndicators();
        marbleState.bridgeIndex++;
        if (marbleState.bridgeIndex === activeBridgeCount()) {
          if (hasLevelVictoryCondition()) {
            finishBridgeCrossing(true);
          } else {
            const unalignedIndex = currentBridges.findIndex((_, index) => !bridgeIsAligned(index));
            gameState.checkpoint = null;
            marbleState.bridgeIndex = unalignedIndex === -1 ? 0 : unalignedIndex;
            finishBridgeCrossing(false);
          }
        } else {
          marbleState.crossing = false;
          marbleState.bridgeStallTime = 0;
          const nextBridge = currentBridges[marbleState.bridgeIndex];
          const checkpointNode = micrometerNodes.find((node) => node.id === bridge.rightNode);
          if (checkpointNode) {
            gameState.checkpoint = {
              bridgeIndex: marbleState.bridgeIndex,
              x: checkpointNode.x + 24,
              nodeId: checkpointNode.id,
            };
          }
          bridgeResult.textContent = checkpointNode
            ? `${bridge.leftNode}–${bridge.rightNode} PASSED · CHECKPOINT ${checkpointNode.id}`
            : `${bridge.leftNode}–${bridge.rightNode} PASSED · NEXT ${nextBridge.leftNode}–${nextBridge.rightNode}`;
          if (checkpointNode) objectiveName.textContent = `Checkpoint ${checkpointNode.id} reached · ${nextBridge.leftNode}–${nextBridge.rightNode} next`;
        }
      }
    }

    if (marbleState.status === "rolling" && marbleState.y > height + marbleRadius) finishBridgeCrossing(false);
  }
}

function drawMovingObstacles() {
  if (gameState.mode === "idle") return;
  activeLevelConfig.movingObstacles.forEach((obstacle, index) => {
    const { x, y } = movingObstaclePosition(obstacle);
    const phase = hazardElapsed * Math.PI * 2 / obstacle.periodSeconds + obstacle.phase;
    const warning = gameState.mode === "running";
    ctx.save();
    ctx.globalAlpha = warning ? .95 : .72;
    ctx.strokeStyle = warning ? "#f07855" : "#c39c66";
    ctx.fillStyle = "#493726";
    ctx.lineWidth = 4;
    line([[x, y - 62], [x, y - 17]], "#8f704d", 3);
    ctx.translate(x, y);
    ctx.rotate(Math.sin(phase) * .12);
    ctx.fillRect(-17, -13, 34, 25);
    ctx.strokeRect(-17, -13, 34, 25);
    ctx.fillStyle = warning ? "#e86c4e" : "#d0a467";
    ctx.fillRect(-11, -7, 22, 5);
    ctx.fillStyle = "#221912";
    ctx.fillRect(-12, 9, 24, 5);
    ctx.restore();

    if (warning) {
      ctx.save();
      ctx.globalAlpha = .25 + (Math.sin(lastFrameTime * .012 + index) + 1) * .12;
      ctx.strokeStyle = "#f07855";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, trackYAt(x) - 9, 25, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  });
}

function polygon(points, fill, stroke, lineWidth = 1) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke(); }
}

function line(points, color, lineWidth = 1) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.stroke();
}

function drawBrickwork() {
  const wall = ctx.createLinearGradient(0, 80, 0, 810);
  wall.addColorStop(0, "#39271d");
  wall.addColorStop(.57, "#4b3022");
  wall.addColorStop(1, "#291c16");
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = "#201712";
  ctx.fillRect(0, 0, width, 86);
  for (let x = 40; x < width; x += 330) {
    ctx.fillStyle = "#261b15";
    ctx.fillRect(x, 0, 24, 285);
    ctx.fillStyle = "#66452d";
    ctx.fillRect(x + 24, 83, 4, 180);
  }
  ctx.fillStyle = "#68472e";
  ctx.fillRect(0, 82, width, 7);
  ctx.fillStyle = "#241914";
  ctx.fillRect(0, 89, width, 4);

  const brickColors = ["#61432e", "#765136", "#513727", "#69472f", "#593c2a"];
  for (let row = 0; row < 8; row++) {
    const y = 119 + row * 52;
    const offset = row % 2 ? -55 : 0;
    for (let x = offset; x < width; x += 110) {
      const shade = brickColors[(row * 7 + Math.floor((x + 55) / 110)) % brickColors.length];
      ctx.fillStyle = shade;
      ctx.fillRect(x + 2, y + 2, 105, 47);
      ctx.fillStyle = "#2e211a";
      ctx.fillRect(x + 2, y + 47, 105, 4);
      ctx.fillRect(x + 105, y + 2, 5, 47);
      ctx.fillStyle = "#896140";
      ctx.fillRect(x + 5, y + 4, 97, 2);
    }
  }

  for (let x = 55; x < width; x += 330) {
    ctx.fillStyle = "#241914";
    ctx.fillRect(x, 276, 13, 446);
    ctx.fillStyle = "#60422e";
    ctx.fillRect(x + 13, 279, 5, 439);
    ctx.fillStyle = "#997148";
    ctx.fillRect(x - 5, 270, 34, 10);
    ctx.fillRect(x - 5, 712, 34, 11);
  }
  const ambient = ctx.createRadialGradient(710, 488, 20, 710, 488, 470);
  ambient.addColorStop(0, "#ed9b383a");
  ambient.addColorStop(1, "#ed9b3800");
  ctx.fillStyle = ambient;
  ctx.fillRect(180, 110, 1000, 620);
}

function drawWorkshopLighting(time) {
  const seconds = time / 1000;
  const pulse = .5 + Math.sin(seconds * 3.1) * .32 + Math.sin(seconds * 6.7 + .8) * .18;
  ctx.save();
  ctx.globalCompositeOperation = "screen";

  const furnaceLight = ctx.createRadialGradient(520, 488, 28, 520, 488, 430);
  furnaceLight.addColorStop(0, `rgba(255, 131, 45, ${.22 + pulse * .12})`);
  furnaceLight.addColorStop(.48, "rgba(204, 74, 30, .09)");
  furnaceLight.addColorStop(1, "rgba(204, 74, 30, 0)");
  ctx.fillStyle = furnaceLight;
  ctx.fillRect(100, 100, 940, 710);

  if (gameState.currentLevel >= 4) {
    const gearLight = ctx.createRadialGradient(1110, 337, 20, 1110, 337, 380);
    gearLight.addColorStop(0, `rgba(255, 188, 95, ${.12 + pulse * .08})`);
    gearLight.addColorStop(.55, "rgba(191, 105, 48, .07)");
    gearLight.addColorStop(1, "rgba(191, 105, 48, 0)");
    ctx.fillStyle = gearLight;
    ctx.fillRect(720, 100, 720, 560);
  }
  ctx.restore();
}

function drawAdvancedCourseAmbience(time) {
  if (gameState.currentLevel < 3) return;
  ctx.save();

  const glow = ctx.createRadialGradient(525, 408, 12, 525, 408, 330);
  glow.addColorStop(0, "#ff9b3d18");
  glow.addColorStop(1, "#ff9b3d00");
  ctx.fillStyle = glow;
  ctx.fillRect(180, 100, 850, 520);

  for (let index = 0; index < 8; index++) {
    const rise = (time * .00008 + index / 8) % 1;
    const x = 470 + index * 18 + Math.sin(time * .0015 + index) * 12;
    const y = 271 - rise * 135;
    const radius = 7 + rise * 11;
    ctx.globalAlpha = (1 - rise) * .09;
    ctx.fillStyle = "#c3a789";
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.translate(835, 188);
  ctx.strokeStyle = "#98714b";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 42, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "#38291d";
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.arc(0, 0, 34, 0, Math.PI * 2);
  ctx.stroke();
  ctx.rotate(time * .00045);
  for (let blade = 0; blade < 4; blade++) {
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = "#795838";
    ctx.beginPath();
    ctx.moveTo(4, -5);
    ctx.quadraticCurveTo(28, -13, 29, -27);
    ctx.quadraticCurveTo(8, -30, -3, -6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#c19257";
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.fillStyle = "#d7a360";
  ctx.beginPath();
  ctx.arc(0, 0, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFurnace(time) {
  const seconds = time / 1000;
  const heatPulse = .5 + Math.sin(seconds * 3.4) * .32 + Math.sin(seconds * 7.2 + .9) * .18;
  const advancedFurnace = gameState.currentLevel >= 3;
  ctx.save();
  ctx.shadowColor = "#ed772b80";
  ctx.shadowBlur = (advancedFurnace ? 50 : 35) + heatPulse * (gameState.currentLevel >= 4 ? 44 : 18);
  ctx.fillStyle = "#21150f";
  ctx.beginPath();
  ctx.moveTo(395, 570);
  ctx.lineTo(395, 357);
  ctx.arcTo(395, 228, 522, 228, 127);
  ctx.arcTo(649, 228, 649, 357, 127);
  ctx.lineTo(649, 570);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = "#8f6038";
  ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.moveTo(403, 566);
  ctx.lineTo(403, 357);
  ctx.arcTo(403, 236, 524, 236, 121);
  ctx.arcTo(645, 236, 645, 357, 121);
  ctx.lineTo(645, 566);
  ctx.stroke();
  ctx.strokeStyle = "#bd8a50";
  ctx.lineWidth = 2;
  ctx.stroke();

  if (gameState.currentLevel >= 3) {
    ctx.save();
    ctx.globalAlpha = .12 + heatPulse * .19;
    ctx.strokeStyle = "#ffb650";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.ellipse(522, 492, 126, 83, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  const fire = ctx.createRadialGradient(520, 494, 8, 520, 494, 112 + heatPulse * 24);
  fire.addColorStop(0, "#fff1aa");
  fire.addColorStop(.22, "#ffb650");
  fire.addColorStop(.58, "#f05a26");
  fire.addColorStop(1, "#7d2518");
  ctx.fillStyle = fire;
  ctx.fillRect(415, 358, 218, 201);
  ctx.fillStyle = "#261710";
  ctx.fillRect(415, 543, 218, 37);

  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const flameCount = gameState.currentLevel >= 4 ? 9 : advancedFurnace ? 7 : 5;
  for (let i = 0; i < flameCount; i++) {
    const sway = Math.sin(seconds * 3.6 + i * 1.4) * (gameState.currentLevel >= 4 ? 30 : advancedFurnace ? 22 : 15);
    const x = 426 + i * (gameState.currentLevel >= 4 ? 25 : advancedFurnace ? 32 : 43);
    const top = 398 + (i % 2) * 26 - Math.sin(seconds * 4.6 + i * 1.3) * (gameState.currentLevel >= 4 ? 26 : advancedFurnace ? 20 : 13);
    const flame = ctx.createLinearGradient(x, 548, x, top);
    flame.addColorStop(0, "#ffd36a");
    flame.addColorStop(.55, "#ff7830");
    flame.addColorStop(1, "#ed4324");
    ctx.fillStyle = flame;
    ctx.shadowColor = "#ff7c32";
    ctx.shadowBlur = gameState.currentLevel >= 4 ? 16 + heatPulse * 22 : 10;
    ctx.beginPath();
    ctx.moveTo(x - 23, 553);
    ctx.quadraticCurveTo(x - 33 + sway, 490 - heatPulse * 12, x + sway, top);
    ctx.quadraticCurveTo(x + 32 - sway, 489 - heatPulse * 9, x + 24, 553);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  line([[391, 584], [655, 584]], "#201610", 11);
  line([[408, 588], [638, 588]], "#a87645", 3);
  for (let x = 416; x < 648; x += 28) {
    ctx.fillStyle = "#291a12";
    ctx.fillRect(x, 571, 8, 23);
  }
  ctx.fillStyle = "#302017";
  ctx.fillRect(376, 590, 300, 22);
  ctx.fillStyle = "#805b39";
  ctx.fillRect(376, 590, 300, 4);

  // Bellows, leather folds and handle.
  polygon([[314, 441], [372, 422], [391, 452], [388, 515], [365, 541], [312, 523]], "#64422c", "#b28352", 3);
  polygon([[320, 449], [367, 434], [378, 456], [377, 505], [361, 527], [320, 515]], "#3f2a1d", "#946741", 2);
  line([[329, 451], [340, 516]], "#a47749", 3);
  line([[344, 444], [353, 521]], "#a47749", 3);
  line([[362, 439], [369, 515]], "#a47749", 3);
  ctx.fillStyle = "#a57949";
  ctx.fillRect(294, 476, 24, 10);
  ctx.fillRect(280, 478, 7, 7);
  ctx.fillStyle = "#2d2017";
  ctx.fillRect(285, 474, 12, 16);
  line([[391, 464], [414, 474]], "#4c3828", 9);
  line([[389, 464], [412, 474]], "#a77a49", 3);

  for (let i = 0; i < 6; i++) {
    ctx.strokeStyle = `rgba(238, 165, 81, ${.18 - i * .022})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(522, 493, 100 + i * 8 + Math.sin(seconds * 3.8 + i) * 3, 62 + i * 5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawGear(gear, index, time, gearSystem = gears, phase = gearTrain.phase, speed = gearTrain.idleSpeed) {
  const driver = gearSystem[0];
  const direction = gearSystem === gears
    ? activeLevelConfig.number >= 3
      ? gearDirection(index)
      : index === gearTrain.idlerIndex ? -1 : 1
    : index % 2 === 1 ? -1 : 1;
  const angle = direction * (phase + time * speed) * driver.teeth / gear.teeth;
  ctx.save();
  ctx.translate(gear.x, gear.y);
  ctx.rotate(angle);
  ctx.fillStyle = "#493726";
  ctx.strokeStyle = "#aa8051";
  ctx.lineWidth = 3;
  ctx.beginPath();
  const inner = gear.radius * .76;
  for (let i = 0; i < gear.teeth * 4; i++) {
    const radius = i % 4 < 2 ? gear.radius : inner;
    const a = (i / (gear.teeth * 4)) * Math.PI * 2;
    const x = Math.cos(a) * radius;
    const y = Math.sin(a) * radius;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = "#806341";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, gear.radius * .58, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    line([[Math.cos(a) * gear.radius * .19, Math.sin(a) * gear.radius * .19], [Math.cos(a) * gear.radius * .55, Math.sin(a) * gear.radius * .55]], "#9b774c", Math.max(2, gear.radius * .035));
  }
  ctx.fillStyle = "#271d16";
  ctx.beginPath();
  ctx.arc(0, 0, gear.radius * .19, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#bd925b";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = "#d0a467";
  ctx.beginPath();
  ctx.arc(0, 0, gear.radius * .055, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawAuxiliaryGearSystem(time) {
  if (gameState.currentLevel !== 4) return;
  ctx.save();
  ctx.fillStyle = "#211812";
  ctx.fillRect(674, 232, 228, 126);
  ctx.strokeStyle = "#806341";
  ctx.lineWidth = 2;
  ctx.strokeRect(674, 232, 228, 126);
  ctx.fillStyle = "#e0bd82";
  ctx.font = "7px DM Mono, monospace";
  ctx.textAlign = "center";
  ctx.fillText("BRIDGE SYNCHRONIZER · A–E", 788, 248);
  ctx.restore();

  const bridgePhase = gameState.motionElapsed * Math.PI * 2
    / (activeLevelConfig.bridgePositionPeriodSeconds * 3);
  auxiliaryGears.forEach((gear, index) =>
    drawGear(gear, index, time, auxiliaryGears, bridgePhase, 0),
  );

  ctx.save();
  ctx.strokeStyle = "#bd925b";
  ctx.lineWidth = 4;
  line([[896, 295], [931, 295], [953, 315], [978, 315]], "#bd925b", 4);
  ctx.fillStyle = "#d0a467";
  ctx.beginPath();
  ctx.arc(978, 315, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMicrometer() {
  const bridgeOffset = (micrometerState.ticks / 100) * 6;
  ctx.save();
  ctx.translate(dialCenter.x, dialCenter.y);
  ctx.rotate(-.14);

  ctx.fillStyle = "#211914";
  ctx.beginPath();
  ctx.moveTo(5, -52);
  ctx.bezierCurveTo(-35, -87, -103, -58, -99, 7);
  ctx.bezierCurveTo(-97, 61, -53, 90, 17, 75);
  ctx.lineTo(35, 48);
  ctx.bezierCurveTo(-17, 65, -70, 56, -72, 6);
  ctx.bezierCurveTo(-76, -34, -42, -55, -8, -38);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#bd9259";
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.strokeStyle = "#583d29";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.save();
  ctx.translate(bridgeOffset, 0);
  const body = ctx.createLinearGradient(-8, -9, 106, 15);
  body.addColorStop(0, "#644b34");
  body.addColorStop(.45, "#c29a63");
  body.addColorStop(1, "#725334");
  ctx.fillStyle = body;
  ctx.fillRect(-10, -9, 100, 18);
  ctx.strokeStyle = "#e2bf82";
  ctx.lineWidth = 2;
  ctx.strokeRect(-10, -9, 100, 18);
  for (let i = 0; i < 11; i++) line([[10 + i * 6, -7], [10 + i * 6, i % 5 === 0 ? 1 : -2]], "#38291d", 1);

  ctx.fillStyle = "#8b6941";
  ctx.fillRect(82, -19, 25, 38);
  ctx.strokeStyle = "#d0a365";
  ctx.lineWidth = 2;
  ctx.strokeRect(82, -19, 25, 38);
  for (let i = 0; i < 8; i++) line([[85 + i * 3, -17], [85 + i * 3, 17]], "#5a4029", 1);
  ctx.fillStyle = "#38281c";
  ctx.fillRect(104, -5, 34, 10);
  ctx.fillStyle = "#c09a65";
  ctx.fillRect(136, -10, 8, 20);
  ctx.fillStyle = "#d7b275";
  ctx.beginPath();
  ctx.arc(150, 0, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#5d4128";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  const dialRotation = (micrometerState.ticks % divisionsPerTurn) * Math.PI * 2 / divisionsPerTurn;
  for (let i = 0; i < divisionsPerTurn; i++) {
    const angle = (i * Math.PI * 2 / divisionsPerTurn) + dialRotation;
    const major = i % 5 === 0;
    const innerRadius = major ? 10 : 12;
    ctx.moveTo(150 + Math.cos(angle) * innerRadius, Math.sin(angle) * innerRadius);
    ctx.lineTo(150 + Math.cos(angle) * 15, Math.sin(angle) * 15);
  }
  ctx.strokeStyle = "#49331f";
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = "#49331f";
  ctx.beginPath();
  ctx.arc(150, 0, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = "#c7a36d";
  ctx.fillRect(-25, 49, 58, 8);
  ctx.fillStyle = "#35261a";
  ctx.fillRect(-15, 57, 38, 21);
  ctx.fillStyle = "#a07a4c";
  ctx.fillRect(-22, 77, 52, 5);
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = "#24201a";
    ctx.beginPath();
    ctx.arc(-18 + i * 10, 57, 1.7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawDraftZone(time) {
  if (!draftState.enabled || !["warning", "active"].includes(draftState.phase)) return;
  const bridge = activeBridges()[draftState.zoneIndex];
  const centerX = bridgeGapBounds(bridge).centerX;
  const active = draftState.phase === "active";
  const left = centerX - charcoalDraftConfig.zoneHalfWidth;
  const top = trackYAt(centerX) - 47;
  const zoneWidth = charcoalDraftConfig.zoneHalfWidth * 2;
  const direction = activeBridgeCount() === 3 || draftState.zoneIndex % 2 === 0 ? 1 : -1;

  ctx.save();
  ctx.globalAlpha = active ? .2 : .1;
  ctx.fillStyle = active ? "#d84b36" : "#e3ad58";
  ctx.fillRect(left, top, zoneWidth, 92);
  ctx.globalAlpha = .8;
  ctx.strokeStyle = active ? "#f07855" : "#f0c477";
  ctx.lineWidth = 2;
  ctx.setLineDash(active ? [] : [8, 7]);
  ctx.strokeRect(left, top, zoneWidth, 92);
  ctx.setLineDash([]);

  for (let index = 0; index < 4; index++) {
    const progress = (time * .00012 + index * .25) % 1;
    const x = left + (direction > 0 ? progress : 1 - progress) * zoneWidth;
    const y = trackYAt(x) - 28 + Math.sin(time * .006 + index) * 8;
    line([[x - direction * 13, y], [x + direction * 11, y]], active ? "#ff956c" : "#f1ce8a", 2);
    line([[x + direction * 5, y - 5], [x + direction * 11, y], [x + direction * 5, y + 5]], active ? "#ff956c" : "#f1ce8a", 2);
  }
  ctx.restore();
}

function createTrackPath(verticalOffset) {
  const curves = currentTrackCurves();
  const path = new Path2D();
  path.moveTo(curves[0].x0, curves[0].y0 + verticalOffset);
  for (const curve of curves) {
    path.bezierCurveTo(
      curve.x1, curve.y1 + verticalOffset,
      curve.x2, curve.y2 + verticalOffset,
      curve.x3, curve.y3 + verticalOffset,
    );
  }
  return path;
}

function drawBridgeAlignmentIndicator(bridge, bridgeIndex, time) {
  const bounds = bridgeGapBounds(bridge);
  const x = bounds.centerX;
  const y = trackYAt(x) - 54;
  const aligned = bridgeIsAligned(bridgeIndex);
  const color = aligned ? "#a8cf8c" : "#e16f56";
  const pulse = aligned ? .85 : .52 + (Math.sin(time * .012) + 1) * .22;
  const startAngle = Math.PI * .75;
  const sweep = Math.PI * 1.5;
  const readingAngle = startAngle + (bridge.ticks / maxMicrometerTicks) * sweep;
  const targetAngle = startAngle + (bridgeAlignmentTargetTicks(bridgeIndex) / maxMicrometerTicks) * sweep;

  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "#211914";
  ctx.beginPath();
  ctx.arc(0, 0, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.globalAlpha = pulse;
  ctx.lineWidth = 2;
  ctx.shadowColor = color;
  ctx.shadowBlur = aligned ? 8 : 13;
  ctx.beginPath();
  ctx.arc(0, 0, 19, startAngle, startAngle + sweep);
  ctx.stroke();
  ctx.shadowBlur = 0;

  for (let tick = 0; tick <= 6; tick++) {
    const angle = startAngle + tick / 6 * sweep;
    const outer = 17;
    const inner = tick === 0 || tick === 6 ? 12 : 14;
    line([[Math.cos(angle) * inner, Math.sin(angle) * inner], [Math.cos(angle) * outer, Math.sin(angle) * outer]], "#b99463", 1);
  }

  ctx.strokeStyle = "#9dc58a";
  ctx.lineWidth = 2;
  line([[Math.cos(targetAngle) * 8, Math.sin(targetAngle) * 8], [Math.cos(targetAngle) * 16, Math.sin(targetAngle) * 16]], "#9dc58a", 2);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  line([[0, 0], [Math.cos(readingAngle) * 12, Math.sin(readingAngle) * 12]], color, 2);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, 0, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#e9d6b8";
  ctx.font = "6px DM Mono, monospace";
  ctx.textAlign = "center";
  ctx.fillText(`P${bridgePositionIndex() + 1}`, 0, 29);
  ctx.restore();
}

function drawTrack() {
  const rail = createTrackPath(0);
  const base = createTrackPath(21);

  ctx.lineCap = "round";
  ctx.strokeStyle = "#1b1713";
  ctx.lineWidth = 52;
  ctx.stroke(base);
  ctx.strokeStyle = "#a18968";
  ctx.lineWidth = 34;
  ctx.stroke(rail);
  ctx.strokeStyle = "#dbcaab";
  ctx.lineWidth = 3;
  ctx.stroke(rail);
  ctx.strokeStyle = "#5e4b35";
  ctx.lineWidth = 2;
  ctx.stroke(base);

  drawDraftZone(lastFrameTime);

  for (let x = 35; x < width; x += 48) {
    const y = trackYAt(x);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-.1);
    ctx.fillStyle = "#422f20";
    ctx.fillRect(-3, -15, 7, 42);
    ctx.fillStyle = "#8e704e";
    ctx.fillRect(-3, -15, 3, 42);
    ctx.restore();
  }

  ctx.lineCap = "butt";
  ctx.fillStyle = "#352319";
  ctx.fillRect(0, 655, width, 155);
  ctx.fillStyle = "#765132";
  ctx.fillRect(0, 655, width, 7);
  ctx.fillStyle = "#9d7146";
  ctx.fillRect(0, 655, width, 2);
  for (let x = 0; x < width; x += 112) {
    ctx.fillStyle = "#503622";
    ctx.fillRect(x + 4, 669, 4, 141);
    ctx.fillStyle = "#271c15";
    ctx.fillRect(x + 106, 669, 5, 141);
  }
  for (let y = 677; y < height; y += 30) {
    ctx.fillStyle = "#64452c";
    ctx.fillRect(0, y, width, 2);
    ctx.fillStyle = "#241a14";
    ctx.fillRect(0, y + 2, width, 2);
  }
  for (let x = 18; x < width; x += 112) {
    for (let y = 690; y < height; y += 30) {
      ctx.fillStyle = "#a17a4b";
      ctx.beginPath();
      ctx.arc(x, y, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  activeBridges().forEach((bridge, bridgeIndex) => {
    const gap = bridgeGapBounds(bridge);
    const bridgeY = trackYAt(gap.centerX);
    ctx.fillStyle = "#17130f";
    ctx.fillRect(gap.left, bridgeY - 27, gap.width, 54);
    line([[gap.left, bridgeY - 16], [gap.left, bridgeY + 12]], "#c39c66", 2);
    line([[gap.right, bridgeY - 16], [gap.right, bridgeY + 12]], "#c39c66", 2);
    if (gameState.currentLevel >= 3) {
      const pulse = .45 + (Math.sin(lastFrameTime * .008 + bridgeIndex) + 1) * .2;
      for (const edgeX of [gap.left, gap.right]) {
        ctx.fillStyle = "#3a281b";
        ctx.fillRect(edgeX - 7, bridgeY - 19, 14, 40);
        ctx.fillStyle = "#cf9b5d";
        ctx.fillRect(edgeX - 5, bridgeY - 16, 2, 34);
        ctx.globalAlpha = pulse;
        ctx.fillStyle = "#ffb965";
        ctx.beginPath();
        ctx.arc(edgeX, bridgeY - 21, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
    drawBridgeAlignmentIndicator(bridge, bridgeIndex, lastFrameTime);
  });

  drawMovingObstacles();

  for (const node of micrometerNodes.slice(0, activeBridgeCount() + 1)) {
    const { x, id: label } = node;
    const bridgeY = trackYAt(x);
    if (gameState.checkpoint && gameState.checkpoint.nodeId === label) {
      ctx.strokeStyle = "#a8cf8c";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, bridgeY - 10, 14, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = "#241b14";
    ctx.fillRect(x - 4, bridgeY - 20, 8, 39);
    ctx.fillStyle = "#bd9259";
    ctx.fillRect(x - 2, bridgeY - 18, 2, 36);
    ctx.fillStyle = "#e0bd82";
    ctx.fillRect(x - 5, bridgeY - 21, 10, 3);
    if (gameState.currentLevel >= 3) {
      ctx.strokeStyle = "#e1b56f";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(x, bridgeY - 10, 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#684a2d";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x, bridgeY - 10, 6, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = "#f0c886";
    ctx.font = "10px DM Mono, monospace";
    ctx.textAlign = "center";
    ctx.fillText(label, x, bridgeY - 30);
  }

  drawMarble();
}

function drawMarble() {
  const { x, y, rotation } = marbleState;
  const marble = ctx.createRadialGradient(x - 7, y - 8, 2, x, y, 19);
  marble.addColorStop(0, "#f2f0e8");
  marble.addColorStop(.43, "#b9c0bd");
  marble.addColorStop(1, "#66716f");
  ctx.fillStyle = marble;
  ctx.beginPath();
  ctx.arc(x, y, marbleRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#d7d5c8";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.strokeStyle = "#7e8783";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(-1, 0, 8, 14, -.35, -.9, 1.7);
  ctx.stroke();
  ctx.restore();
}

function drawEmbers(time) {
  const seconds = time / 1000;
  const visibleEmbers = gameState.currentLevel >= 4 ? embers : embers.slice(0, 42);
  ctx.save();
  for (const ember of visibleEmbers) {
    ember.y -= ember.rise * .35;
    ember.x += Math.sin(seconds * 1.6 + ember.phase) * (ember.charcoal ? .42 : .18);
    if (ember.y < 320) {
      ember.y = 480 + Math.random() * 235;
      ember.x = 590 + Math.random() * 325;
    }
    const glow = .5 + Math.sin(seconds * 4.2 + ember.phase) * .5;
    ctx.globalAlpha = ember.charcoal ? .28 + glow * .46 : .2 + glow * .42;
    ctx.fillStyle = ember.charcoal ? "#ffbf68" : "#ffb45b";
    ctx.shadowColor = ember.charcoal ? "#ff6b2d" : "#ff8c38";
    ctx.shadowBlur = ember.charcoal ? 13 + glow * 12 : 9;
    ctx.beginPath();
    ctx.arc(ember.x, ember.y, ember.size, 0, Math.PI * 2);
    ctx.fill();
    if (ember.charcoal) {
      ctx.globalAlpha = .62 + glow * .2;
      ctx.fillStyle = "#542719";
      ctx.shadowBlur = 2;
      ctx.beginPath();
      ctx.arc(ember.x, ember.y, ember.size * .42, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawScene(time) {
  const delta = lastFrameTime ? Math.min((time - lastFrameTime) / 1000, .05) : 0;
  lastFrameTime = time;
  if (gameState.mode !== "idle" && gameState.mode !== "paused") hazardElapsed += delta;
  updateDraftCycle(delta);
  if (gameState.mode === "calibrating"
    || gameState.mode === "running" && marbleState.status !== "rolling" && marbleState.status !== "success") {
    gameState.motionElapsed += delta;
    updateBridgePositionCycle();
  }
  updateGearNetworkHint();
  if (gameState.mode === "running") updateMarblePhysics(delta);

  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  ctx.clearRect(0, 0, canvas.width / pixelRatio, canvas.height / pixelRatio);
  ctx.setTransform(
    pixelRatio * sceneScale,
    0,
    0,
    pixelRatio * sceneScale,
    pixelRatio * sceneOffsetX,
    pixelRatio * sceneOffsetY,
  );
  drawBrickwork();
  drawWorkshopLighting(time);
  drawAdvancedCourseAmbience(time);

  const supportLeft = gameState.currentLevel >= 3 ? 980 : 966;
  const supportWidth = gameState.currentLevel === 4 ? 414 : gameState.currentLevel === 3 ? 410 : 474;
  ctx.fillStyle = "#241911";
  ctx.fillRect(supportLeft, 261, supportWidth, 10);
  ctx.fillStyle = "#98704a";
  ctx.fillRect(supportLeft, 261, supportWidth, 3);
  ctx.fillStyle = "#39291d";
  ctx.fillRect(gameState.currentLevel >= 3 ? 980 : 1003, 271, 16, 137);
  ctx.fillRect(1390, 271, 16, 137);
  gears.slice(0, activeLevelConfig.gearCount || 3).forEach((gear, index) => drawGear(gear, index, time));
  drawAuxiliaryGearSystem(time);

  drawFurnace(time);
  drawMicrometer();

  ctx.fillStyle = "#211812";
  ctx.fillRect(785, 589, 313, 18);
  ctx.fillStyle = "#ab8253";
  ctx.fillRect(785, 589, 313, 4);
  ctx.fillStyle = "#49331f";
  ctx.fillRect(810, 607, 18, 46);
  ctx.fillRect(1047, 607, 18, 46);
  ctx.fillStyle = "#80603c";
  ctx.fillRect(803, 649, 33, 5);
  ctx.fillRect(1040, 649, 33, 5);
  drawTrack();
  drawEmbers(time);

  requestAnimationFrame((stamp) => drawScene(stamp));
}

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(rect.width * pixelRatio);
  canvas.height = Math.round(rect.height * pixelRatio);
  sceneScale = Math.max(rect.width / width, rect.height / height);
  const horizontalOverflow = rect.width - width * sceneScale;
  const portraitFocus = rect.width / rect.height < width / height ? .63 : .5;
  sceneOffsetX = horizontalOverflow * portraitFocus;
  sceneOffsetY = (rect.height - height * sceneScale) / 2;
}

function setGameMode(mode) {
  gameState.mode = mode;
  gameCard.classList.toggle("is-engaged", mode !== "idle");
  const active = mode === "running";
  const calibrating = mode === "calibrating";
  escapeAction.textContent = calibrating ? "BACK" : "PAUSE";
  buttonLabel.textContent = mode === "idle"
    ? "ENTER THE WORKSHOP"
    : calibrating
      ? `CALIBRATE ${bridgeCountWord().toUpperCase()} BRIDGES`
      : active
        ? "PAUSE YOUR RUN"
        : "RESUME YOUR RUN";
  runStatus.textContent = mode === "idle"
    ? "WORKSHOP IDLE"
    : calibrating
      ? `CALIBRATE ${bridgeCountWord().toUpperCase()} BRIDGES`
      : active
        ? "RUN IN PROGRESS"
        : "WORKSHOP PAUSED";
  releaseButton.hidden = !calibrating;
  runStatus.parentElement.classList.toggle("is-active", active);
  runStatus.parentElement.classList.remove("is-success", "is-failed");
  updateCalibrationControls();
}

function toggleRun() {
  if (gameState.mode === "idle") {
    setGameMode("calibrating");
    resetMarble(false);
    updateMicrometer();
    objectiveName.textContent = `Align all ${bridgeCountWord()} synchronized bridge rings, then roll`;
    canvas.focus();
    return;
  }
  if (gameState.mode === "running" || gameState.mode === "paused") {
    setGameMode(gameState.mode === "running" ? "paused" : "running");
  }
}

function startLevel(number) {
  const nextConfig = levelConfigs[number];
  if (!nextConfig) return;
  activeLevelConfig = nextConfig;
  gameState.currentLevel = number;
  gameCard.dataset.level = String(number);
  rebuildTrackSamples();
  bridgePositionSignature = "";
  locationName.textContent = number === 4
    ? "THE FOURFOLD FOUNDRY"
    : number >= 3 ? "THE GEARWORKS" : "THE BELLOWS ROOM";
  bridgeSelector.setAttribute("aria-label", number === 4
    ? "Choose a bridge in either of two coupled gear networks; bridge B to C links the networks and adjustments affect neighboring bridges"
    : number === 3
      ? "Choose one of three gear-linked bridges to calibrate; turning any bridge changes all three readings"
      : "Choose a gear-linked bridge to calibrate; turning either bridge changes both readings");
  const gearLayout = number === 4
    ? levelFourGearLayout
    : number === 3 ? levelThreeGearLayout : standardGearLayout;
  gears.forEach((gear, index) => Object.assign(gear, gearLayout[index]));
  gears.forEach((gear, index) => {
    if (activeLevelConfig.gearTeeth[index] !== undefined) {
      gear.teeth = activeLevelConfig.gearTeeth[index];
    }
  });
  gameState.checkpoint = null;
  gameState.motionElapsed = 0;
  hazardElapsed = 0;
  gameState.selectedBridgeIndex = 0;
  maximumSafeGap = activeLevelConfig.safeGapMm * pixelsPerMillimeter;
  calibrationAttemptsRemaining = activeLevelConfig.calibrationAttempts;
  updateCalibrationBudget();
  charcoalDraftConfig = activeLevelConfig.drafts;
  draftState.enabled = false;
  draftState.elapsed = 0;
  draftState.phase = "standby";
  draftState.zoneIndex = activeLevelConfig.firstDraftZone;
  draftState.noticeKey = "";
  updateDraftIndicator();
  gearTrain.phase = 0;
  const initialBridgeTicks = activeLevelConfig.initialBridgeTicks || [];
  bridges.forEach((bridge, index) => {
    bridge.ticks = initialBridgeTicks[index] === undefined ? 400 : initialBridgeTicks[index];
    bridge.outcome = "pending";
  });
  gearTrain.referenceTicks = activeBridges().map((bridge) => bridge.ticks);
  gearNetworkStates = activeLevelConfig.gearNetworks
    ? activeLevelConfig.gearNetworks.map((network) => ({
      ...network,
      phaseTicks: 0,
      referenceTicks: gearTrain.referenceTicks.slice(),
    }))
    : [];
  gearNetworkHintKey = "";
  updateGearNetworkHint();
  micrometerState.ticks = bridges[0].ticks;
  setGameMode("calibrating");
  resetMarble(false);
  updateMicrometer();
  objectiveStageLabel.textContent = number === 1 ? "FIRST TASK" : `LEVEL ${number} OBJECTIVE`;
  objectiveName.textContent = `Level ${number}: calibrate ${bridgeCountWord()} moving bridges · positions shift`;
  advanceLevelButton.hidden = true;
  canvas.focus();
}

function updateBridgeIndicators() {
  bridgeTabs.forEach((tab, index) => {
    const bridge = bridges[index];
    if (!bridge) return;
    tab.hidden = index >= activeBridgeCount();
    if (tab.hidden) {
      tab.disabled = true;
      return;
    }
    const aligned = bridgeIsAligned(index);
    const draftActive = draftState.enabled && draftState.phase === "active" && draftState.zoneIndex === index;
    const draftWarning = draftState.enabled && draftState.phase === "warning" && draftState.zoneIndex === index;
    const state = !aligned
      ? draftActive ? "unsafe" : "misaligned"
      : bridge.outcome === "success"
        ? "passed"
        : bridge.outcome === "failed"
          ? "failed"
          : draftActive ? "draft" : draftWarning ? "warning" : "ready";
    tab.dataset.state = state;
    tab.classList.toggle("is-selected", index === gameState.selectedBridgeIndex);
    tab.setAttribute("aria-pressed", String(index === gameState.selectedBridgeIndex));
    tab.querySelector("output").textContent = (bridge.ticks / 100).toFixed(2);
    tab.querySelector(".bridge-tab-state").textContent = state === "passed"
      ? "PASSED"
      : state === "failed"
        ? "FAILED"
        : state === "unsafe"
          ? `P${bridgePositionIndex() + 1} OFF`
          : state === "misaligned"
            ? `P${bridgePositionIndex() + 1} · SET ${(bridgeAlignmentTargetTicks(index) / 100).toFixed(2)}`
          : state === "draft"
            ? "DRAFT ACTIVE"
            : state === "warning"
              ? `SHIFT P${(bridgePositionIndex() + 1) % 3 + 1} SOON`
              : `P${bridgePositionIndex() + 1} ALIGNED`;
  });
  updateCalibrationControls();
}

function updateCalibrationControls() {
  const canAdjust = canAdjustBridgeGaps();
  bridgeTabs.forEach((tab, index) => {
    tab.disabled = !canAdjust || index >= activeBridgeCount();
  });
  thimbleButtons.forEach((button) => { button.disabled = !canAdjust; });
  bridgePosition.disabled = !canAdjust;
  releaseButton.disabled = gameState.mode === "calibrating"
    && (!allBridgesAligned() || calibrationAttemptsRemaining <= 0);
  retryButton.disabled = marbleState.status === "failed"
    && (!allBridgesAligned() || calibrationAttemptsRemaining <= 0);
}

function updateCalibrationBudget() {
  calibrationChances.textContent = `${calibrationAttemptsRemaining} / ${activeLevelConfig.calibrationAttempts}`;
  calibrationBudget.dataset.state = calibrationAttemptsRemaining === 0
    ? "empty"
    : calibrationAttemptsRemaining === 1 ? "low" : "ready";
  calibrationBudget.setAttribute(
    "aria-label",
    `${calibrationAttemptsRemaining} of ${activeLevelConfig.calibrationAttempts} calibration chances remaining`,
  );
}

function updateMicrometer() {
  gameCard.dataset.level = String(activeLevelConfig.number);
  const bridge = activeBridges()[gameState.selectedBridgeIndex];
  bridge.ticks = micrometerState.ticks;
  const reading = (micrometerState.ticks / 100).toFixed(2);
  dialReading.textContent = reading;
  bridgeReading.textContent = `${reading} mm`;
  selectedBridgeLabel.textContent = `BRIDGE ${bridge.leftNode}–${bridge.rightNode} GAP`;
  bridgePosition.value = reading;
  bridgePosition.style.setProperty("--bridge-progress", `${micrometerState.ticks / maxMicrometerTicks * 100}%`);
  bridgePosition.setAttribute("aria-valuetext", `Bridge ${bridge.leftNode} to ${bridge.rightNode}: ${reading} millimeters`);

  const division = String(micrometerState.ticks % divisionsPerTurn).padStart(2, "0");
  const revolutions = Math.floor(micrometerState.ticks / divisionsPerTurn);
  dialDivision.textContent = `DIV ${division} / ${divisionsPerTurn} · ${revolutions} REV`;

  const atZero = micrometerState.ticks === 0;
  const atLimit = micrometerState.ticks === maxMicrometerTicks;
  calibrationIndicator.dataset.state = atZero ? "zero" : atLimit ? "limit" : "range";
  calibrationLabel.textContent = atZero ? "ZERO SET" : atLimit ? "MAX RANGE" : "IN RANGE";
  levelLabel.textContent = `LEVEL ${String(activeLevelConfig.number).padStart(2, "0")}`;
  scoreOutput.textContent = String(gameState.score).padStart(3, "0");
  updateBridgeRule();
  updateBridgeIndicators();
  if (gameState.mode === "calibrating" || marbleState.status === "failed") {
    const uncalibratedIndex = activeBridges().findIndex((_, index) => !bridgeIsAligned(index));
    const uncalibrated = activeBridges()[uncalibratedIndex];
    bridgeFeedback.dataset.outcome = uncalibrated ? "warning" : "ready";
    bridgeResult.textContent = uncalibrated
      ? `BRIDGE ${uncalibrated.leftNode}–${uncalibrated.rightNode} · POSITION ${bridgePositionIndex() + 1} · SET ${(bridgeAlignmentTargetTicks(uncalibratedIndex) / 100).toFixed(2)} MM`
      : gameState.mode === "calibrating"
        ? activeBridgeCount() >= 3 ? `ALL ${bridgeCountWord().toUpperCase()} RINGS ALIGNED · READY` : "ALL BRIDGES ALIGNED · READY"
        : activeBridgeCount() >= 3 ? `ALL ${bridgeCountWord().toUpperCase()} RINGS ALIGNED · RETRY` : "ALL BRIDGES ALIGNED · RETRY";
  }
  const courseDescription = activeLevelConfig.number >= 4
    ? "Level 4 five-node course with four synchronized moving bridges"
    : activeBridgeCount() === 3
      ? "Level 3 four-node course with three narrow bridges"
      : "Workshop with two calibrated bridges";
  canvas.setAttribute("aria-label", `${courseDescription}. Micrometer reading ${reading} millimeters. Use arrow keys to adjust.`);
}

function updateBridgePositionCycle() {
  const signature = String(bridgePositionIndex());
  if (signature === bridgePositionSignature) return;
  bridgePositionSignature = signature;
  updateMicrometer();
}

function gearNetworkCoefficient(network, bridgeIndex) {
  const driverIndex = network.driverBridgeIndex;
  return gears[driverIndex].teeth / gears[bridgeIndex].teeth
    * gearDirection(bridgeIndex) / gearDirection(driverIndex);
}

function applyGearNetworkPhase(network, phaseTicks) {
  const phaseBounds = network.bridgeIndices.map((bridgeIndex) => {
    const coefficient = gearNetworkCoefficient(network, bridgeIndex);
    const referenceTicks = network.referenceTicks[bridgeIndex];
    const minimum = -referenceTicks / coefficient;
    const maximum = (maxMicrometerTicks - referenceTicks) / coefficient;
    return { min: Math.min(minimum, maximum), max: Math.max(minimum, maximum) };
  });
  const minimumPhase = Math.max(...phaseBounds.map((bounds) => bounds.min));
  const maximumPhase = Math.min(...phaseBounds.map((bounds) => bounds.max));
  network.phaseTicks = Math.max(minimumPhase, Math.min(maximumPhase, phaseTicks));

  network.bridgeIndices.forEach((bridgeIndex) => {
    const referenceTicks = network.referenceTicks[bridgeIndex];
    const ticks = referenceTicks + network.phaseTicks * gearNetworkCoefficient(network, bridgeIndex);
    bridges[bridgeIndex].ticks = Math.max(0, Math.min(maxMicrometerTicks, Math.round(ticks)));
  });
}

function setCoupledGearNetworkTicks(selectedIndex, desiredTicks) {
  const sourceIndex = gearNetworkStates.findIndex((network) =>
    network.bridgeIndices.includes(selectedIndex),
  );
  if (sourceIndex === -1) return false;

  const sourceNetwork = gearNetworkStates[sourceIndex];
  const sourceCoefficient = gearNetworkCoefficient(sourceNetwork, selectedIndex);
  const sourcePhase = (desiredTicks - sourceNetwork.referenceTicks[selectedIndex]) / sourceCoefficient;
  applyGearNetworkPhase(sourceNetwork, sourcePhase);

  const sharedBridgeIndex = activeLevelConfig.couplingBridgeIndex;
  const linkedNetwork = gearNetworkStates.find((network, index) =>
    index !== sourceIndex && network.bridgeIndices.includes(sharedBridgeIndex),
  );
  if (linkedNetwork) {
    const linkedCoefficient = gearNetworkCoefficient(linkedNetwork, sharedBridgeIndex);
    const linkedPhase = (bridges[sharedBridgeIndex].ticks
      - linkedNetwork.referenceTicks[sharedBridgeIndex]) / linkedCoefficient;
    applyGearNetworkPhase(linkedNetwork, linkedPhase);
  }

  const tickAngle = Math.PI * 2 / divisionsPerTurn;
  gearTrain.phase = (bridges[0].ticks - gearTrain.referenceTicks[0]) * tickAngle;
  return true;
}

function setMicrometerTicks(ticks) {
  if (!canAdjustBridgeGaps()) return;
  const selectedIndex = gameState.selectedBridgeIndex;
  const currentBridges = activeBridges();
  const selectedBridge = currentBridges[selectedIndex];
  const desiredTicks = Math.max(0, Math.min(maxMicrometerTicks, Math.round(ticks)));
  if (gearNetworkStates.length) {
    if (!setCoupledGearNetworkTicks(selectedIndex, desiredTicks)) return;
    micrometerState.ticks = selectedBridge.ticks;
    updateMicrometer();
    return;
  }

  const selectedGear = gears[selectedIndex];
  const tickAngle = Math.PI * 2 / divisionsPerTurn;
  const baseTeeth = gears[0].teeth;
  const phaseDelta = (desiredTicks - selectedBridge.ticks) * tickAngle * selectedGear.teeth / baseTeeth * gearDirection(selectedIndex);
  const phaseBounds = currentBridges.map((bridge, index) => {
    const phasePerTick = tickAngle * gears[index].teeth / baseTeeth * gearDirection(index);
    const minimum = -gearTrain.referenceTicks[index] * phasePerTick;
    const maximum = (maxMicrometerTicks - gearTrain.referenceTicks[index]) * phasePerTick;
    return { min: Math.min(minimum, maximum), max: Math.max(minimum, maximum) };
  });
  const minimumPhase = Math.max(...phaseBounds.map((bounds) => bounds.min));
  const maximumPhase = Math.min(...phaseBounds.map((bounds) => bounds.max));
  gearTrain.phase = Math.max(minimumPhase, Math.min(maximumPhase, gearTrain.phase + phaseDelta));

  currentBridges.forEach((bridge, index) => {
    const ringRotation = gearTrain.phase * baseTeeth / gears[index].teeth * gearDirection(index);
    bridge.ticks = Math.max(0, Math.min(maxMicrometerTicks,
      Math.round(gearTrain.referenceTicks[index] + ringRotation / tickAngle),
    ));
  });
  micrometerState.ticks = selectedBridge.ticks;
  updateMicrometer();
}

function selectBridge(index) {
  if (!canAdjustBridgeGaps() || !activeBridges()[index]) return;
  gameState.selectedBridgeIndex = index;
  micrometerState.ticks = bridges[index].ticks;
  updateMicrometer();
}

function rotateThimble(divisions) {
  setMicrometerTicks(micrometerState.ticks + divisions);
}

function pointerScenePosition(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left - sceneOffsetX) / sceneScale,
    y: (event.clientY - rect.top - sceneOffsetY) / sceneScale,
  };
}

function dialPosition() {
  const bridgeOffset = (micrometerState.ticks / 100) * 6;
  const rotatedX = 150 + bridgeOffset;
  return {
    x: dialCenter.x + Math.cos(-.14) * rotatedX,
    y: dialCenter.y + Math.sin(-.14) * rotatedX,
  };
}

function pointerIsOnDial(point) {
  const center = dialPosition();
  return Math.hypot(point.x - center.x, point.y - center.y) <= 27;
}

function normalizeAngle(angle) {
  while (angle > Math.PI) angle -= Math.PI * 2;
  while (angle < -Math.PI) angle += Math.PI * 2;
  return angle;
}

function endDialDrag() {
  if (!micrometerState.dragging) return;
  micrometerState.dragging = false;
  micrometerState.dragRemainder = 0;
  canvas.classList.remove("is-turning");
  canvas.style.cursor = "default";
}

window.addEventListener("resize", resizeCanvas);
beginButton.addEventListener("click", toggleRun);
releaseButton.addEventListener("click", () => {
  if (gameState.mode !== "calibrating" || !allBridgesAligned()) {
    updateMicrometer();
    return;
  }
  if (!resetMarble(true)) return;
  setGameMode("running");
  objectiveName.textContent = `Cross all ${bridgeCountWord()} calibrated bridges`;
  canvas.focus();
});
retryButton.addEventListener("click", () => {
  if (!allBridgesAligned()) {
    updateMicrometer();
    return;
  }
  if (!resetMarble(true, Boolean(gameState.checkpoint))) return;
  setGameMode("running");
});
advanceLevelButton.addEventListener("click", () => {
  if (!gameState.completedLevels.has(gameState.currentLevel) || gameState.currentLevel >= finalLevelNumber) return;
  startLevel(gameState.currentLevel + 1);
});
thimbleButtons.forEach((button) => {
  button.addEventListener("click", () => rotateThimble(Number(button.dataset.turn)));
});
bridgeTabs.forEach((tab) => {
  tab.addEventListener("click", () => selectBridge(Number(tab.dataset.bridgeIndex)));
});
bridgePosition.addEventListener("input", () => {
  setMicrometerTicks(Number(bridgePosition.value) * 100);
});
canvas.addEventListener("pointerdown", (event) => {
  if (event.button !== 0 || !canAdjustBridgeGaps()) return;
  const point = pointerScenePosition(event);
  if (!pointerIsOnDial(point)) return;
  const center = dialPosition();
  micrometerState.dragging = true;
  micrometerState.previousPointerAngle = Math.atan2(point.y - center.y, point.x - center.x);
  micrometerState.dragRemainder = 0;
  canvas.classList.add("is-turning");
  canvas.style.cursor = "grabbing";
  canvas.setPointerCapture(event.pointerId);
  event.preventDefault();
});
canvas.addEventListener("pointermove", (event) => {
  const point = pointerScenePosition(event);
  if (!micrometerState.dragging) {
    canvas.style.cursor = pointerIsOnDial(point) ? "grab" : "default";
    return;
  }

  const center = dialPosition();
  const angle = Math.atan2(point.y - center.y, point.x - center.x);
  micrometerState.dragRemainder += normalizeAngle(angle - micrometerState.previousPointerAngle);
  micrometerState.previousPointerAngle = angle;

  const divisionAngle = Math.PI * 2 / divisionsPerTurn;
  const divisions = Math.trunc(micrometerState.dragRemainder / divisionAngle);
  if (divisions) {
    const previousTicks = micrometerState.ticks;
    rotateThimble(divisions);
    const appliedDivisions = micrometerState.ticks - previousTicks;
    micrometerState.dragRemainder -= appliedDivisions * divisionAngle;
    if (appliedDivisions !== divisions) micrometerState.dragRemainder = 0;
  }
});
canvas.addEventListener("pointerup", endDialDrag);
canvas.addEventListener("pointercancel", endDialDrag);
window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (gameState.mode === "calibrating") {
      setGameMode("idle");
      resetMarble(false);
      objectiveName.textContent = `Calibrate ${bridgeCountWord()} bridges`;
    } else if (gameState.mode !== "idle") {
      toggleRun();
    }
    return;
  }
  if (event.target instanceof HTMLInputElement || gameState.mode === "idle" || !canAdjustBridgeGaps()) return;

  const keyboardTurns = {
    ArrowLeft: -1,
    ArrowRight: 1,
    ArrowDown: -10,
    ArrowUp: 10,
  };
  if (keyboardTurns[event.key]) {
    event.preventDefault();
    rotateThimble(keyboardTurns[event.key]);
  }
});

resizeCanvas();
resetMarble(false);
updateMicrometer();
requestAnimationFrame(drawScene);

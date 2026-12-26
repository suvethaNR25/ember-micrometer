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

const width = 1440;
const height = 810;
const divisionsPerTurn = 50;
const maxMicrometerTicks = 500;
const dialCenter = { x: 911, y: 501 };
const gears = [
  { x: 1168, y: 297, radius: 113, teeth: 14, speed: 0.055 },
  { x: 1328, y: 405, radius: 68, teeth: 11, speed: -0.09 },
  { x: 1062, y: 432, radius: 52, teeth: 10, speed: -0.08 },
];

let pixelRatio = 1;
let lastFrameTime = 0;
let sceneScale = 1;
let sceneOffsetX = 0;
let sceneOffsetY = 0;
const gameState = {
  mode: "idle",
  elapsed: 0,
};
const micrometerState = {
  ticks: 0,
  dragging: false,
  previousPointerAngle: 0,
  dragRemainder: 0,
};
let embers = Array.from({ length: 34 }, (_, i) => ({
  x: 590 + Math.random() * 335,
  y: 455 + Math.random() * 270,
  rise: 0.25 + Math.random() * 1.15,
  phase: Math.random() * Math.PI * 2,
  size: 1 + Math.random() * 2.2,
}));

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

function drawFurnace(time) {
  ctx.save();
  ctx.shadowColor = "#ed772b80";
  ctx.shadowBlur = 35 + Math.sin(time * 2) * 6;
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

  const fire = ctx.createRadialGradient(520, 494, 10, 520, 494, 120);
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
  for (let i = 0; i < 5; i++) {
    const sway = Math.sin(time * 1.8 + i * 1.4) * 15;
    const x = 432 + i * 43;
    const top = 402 + (i % 2) * 29 - Math.sin(time * 2.3 + i) * 13;
    const flame = ctx.createLinearGradient(x, 548, x, top);
    flame.addColorStop(0, "#ffd36a");
    flame.addColorStop(.55, "#ff7830");
    flame.addColorStop(1, "#ed4324");
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.moveTo(x - 23, 553);
    ctx.quadraticCurveTo(x - 33 + sway, 490, x + sway, top);
    ctx.quadraticCurveTo(x + 32 - sway, 489, x + 24, 553);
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
    ctx.ellipse(522, 493, 100 + i * 8 + Math.sin(time * 2 + i) * 2, 62 + i * 5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawGear(gear, time) {
  const angle = time * gear.speed;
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

function drawTrack() {
  const rail = new Path2D();
  rail.moveTo(0, 610);
  rail.bezierCurveTo(185, 558, 279, 650, 442, 621);
  rail.bezierCurveTo(611, 590, 682, 672, 861, 631);
  rail.bezierCurveTo(1060, 585, 1181, 624, 1440, 565);

  const base = new Path2D();
  base.moveTo(0, 631);
  base.bezierCurveTo(185, 579, 279, 671, 442, 642);
  base.bezierCurveTo(611, 611, 682, 693, 861, 652);
  base.bezierCurveTo(1060, 606, 1181, 645, 1440, 586);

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

  for (let x = 35; x < width; x += 48) {
    const y = 610 - Math.sin((x / width) * Math.PI * 1.75) * 18 - (x / width) * 22;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-.1);
    ctx.fillStyle = "#422f20";
    ctx.fillRect(-3, -15, 7, 42);
    ctx.fillStyle = "#8e704e";
    ctx.fillRect(-3, -15, 3, 42);
    ctx.restore();
  }

  const marbleX = 310 + (gameState.elapsed * 11) % 390;
  const marbleY = 609 - Math.sin((marbleX / width) * Math.PI * 1.75) * 18 - (marbleX / width) * 22 - 18;
  const marble = ctx.createRadialGradient(marbleX - 7, marbleY - 8, 2, marbleX, marbleY, 19);
  marble.addColorStop(0, "#f2f0e8");
  marble.addColorStop(.43, "#b9c0bd");
  marble.addColorStop(1, "#66716f");
  ctx.fillStyle = marble;
  ctx.beginPath();
  ctx.arc(marbleX, marbleY, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#d7d5c8";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.strokeStyle = "#7e8783";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(marbleX - 1, marbleY, 8, 14, -.35, -.9, 1.7);
  ctx.stroke();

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
}

function drawEmbers(time) {
  ctx.save();
  for (const ember of embers) {
    ember.y -= ember.rise * .35;
    ember.x += Math.sin(time + ember.phase) * .18;
    if (ember.y < 320) {
      ember.y = 480 + Math.random() * 235;
      ember.x = 590 + Math.random() * 325;
    }
    ctx.globalAlpha = .25 + (Math.sin(time * 2 + ember.phase) + 1) * .3;
    ctx.fillStyle = "#ffb45b";
    ctx.shadowColor = "#ff8c38";
    ctx.shadowBlur = 9;
    ctx.beginPath();
    ctx.arc(ember.x, ember.y, ember.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawScene(time) {
  const delta = lastFrameTime ? Math.min((time - lastFrameTime) / 1000, .05) : 0;
  lastFrameTime = time;
  if (gameState.mode === "running") gameState.elapsed += delta;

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

  ctx.fillStyle = "#241911";
  ctx.fillRect(966, 261, 474, 10);
  ctx.fillStyle = "#98704a";
  ctx.fillRect(966, 261, 474, 3);
  ctx.fillStyle = "#39291d";
  ctx.fillRect(1003, 271, 16, 137);
  ctx.fillRect(1390, 271, 16, 137);
  for (const gear of gears) drawGear(gear, time);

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
  buttonLabel.textContent = active ? "PAUSE YOUR RUN" : "RESUME YOUR RUN";
  runStatus.textContent = active ? "RUN IN PROGRESS" : "WORKSHOP PAUSED";
  runStatus.parentElement.classList.toggle("is-active", active);
}

function toggleRun() {
  if (gameState.mode === "idle") {
    setGameMode("running");
    canvas.focus();
    return;
  }
  setGameMode(gameState.mode === "running" ? "paused" : "running");
}

function updateMicrometer() {
  const reading = (micrometerState.ticks / 100).toFixed(2);
  dialReading.textContent = reading;
  bridgeReading.textContent = `${reading} mm`;
  bridgePosition.value = reading;
  bridgePosition.style.setProperty("--bridge-progress", `${micrometerState.ticks / maxMicrometerTicks * 100}%`);
  bridgePosition.setAttribute("aria-valuetext", `${reading} millimeters`);

  const division = String(micrometerState.ticks % divisionsPerTurn).padStart(2, "0");
  const revolutions = Math.floor(micrometerState.ticks / divisionsPerTurn);
  dialDivision.textContent = `DIV ${division} / ${divisionsPerTurn} · ${revolutions} REV`;

  const atZero = micrometerState.ticks === 0;
  const atLimit = micrometerState.ticks === maxMicrometerTicks;
  calibrationIndicator.dataset.state = atZero ? "zero" : atLimit ? "limit" : "range";
  calibrationLabel.textContent = atZero ? "ZERO SET" : atLimit ? "MAX RANGE" : "IN RANGE";
  canvas.setAttribute("aria-label", `Blacksmith workshop. Micrometer reading ${reading} millimeters. Use arrow keys to adjust.`);
}

function setMicrometerTicks(ticks) {
  micrometerState.ticks = Math.max(0, Math.min(maxMicrometerTicks, Math.round(ticks)));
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
document.querySelectorAll(".thimble-step").forEach((button) => {
  button.addEventListener("click", () => rotateThimble(Number(button.dataset.turn)));
});
bridgePosition.addEventListener("input", () => {
  setMicrometerTicks(Number(bridgePosition.value) * 100);
});
canvas.addEventListener("pointerdown", (event) => {
  if (event.button !== 0) return;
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
  if (event.key === "Escape" && gameState.mode !== "idle") {
    toggleRun();
    return;
  }
  if (event.target instanceof HTMLInputElement || gameState.mode === "idle") return;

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
updateMicrometer();
requestAnimationFrame(drawScene);

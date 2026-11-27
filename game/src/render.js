// Canvas drawing for Turkey Trot: farmyard and kitchen scenes, characters, HUD.

import { VIEW, ESCAPE_DISTANCE } from './world.js';

const COLORS = {
  skyFarm: '#f6c177',
  skyKitchen: '#e8b4a0',
  hill: '#b5651d',
  ground: '#7a4a21',
  groundLine: '#5d3717',
  barn: '#9b2c2c',
  roof: '#5b2a1a',
  wall: '#f3d9b8',
  counter: '#8a5a33',
  ink: '#3b2416',
  cream: '#fff3d6',
  turkey: '#8a5a2b',
  turkeyDark: '#6b3f1d',
  feather: '#c1443c',
  farmer: '#31572c',
  skin: '#f2c29b',
  oven: '#4a4a52',
  ovenDoor: '#23232a',
  steel: '#d9dee7',
  corn: '#f6c90e',
  hay: '#e3b505',
};

function rect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function text(ctx, value, x, y, size, color = COLORS.ink, align = 'left', weight = 'bold') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Georgia, serif`;
  ctx.textAlign = align;
  ctx.fillText(value, x, y);
}

function drawFarmyard(ctx, game) {
  rect(ctx, 0, 0, VIEW.width, VIEW.height, COLORS.skyFarm);
  ellipse(ctx, 830, 78, 52, 52, '#ffe08a');
  ctx.fillStyle = COLORS.hill;
  ctx.beginPath();
  ctx.moveTo(0, 330);
  ctx.quadraticCurveTo(240, 250, 480, 322);
  ctx.quadraticCurveTo(720, 390, 960, 300);
  ctx.lineTo(960, VIEW.ground);
  ctx.lineTo(0, VIEW.ground);
  ctx.fill();
  const barnX = 690 - (game.distance * 2 % 40);
  rect(ctx, barnX, 238, 150, 150, COLORS.barn);
  ctx.fillStyle = COLORS.roof;
  ctx.beginPath();
  ctx.moveTo(barnX - 12, 242);
  ctx.lineTo(barnX + 75, 188);
  ctx.lineTo(barnX + 162, 242);
  ctx.fill();
  rect(ctx, barnX + 52, 306, 46, 82, '#5b2a1a');
  rect(ctx, 86, 286, 12, 102, '#6b3f1d');
  ellipse(ctx, 92, 258, 58, 48, '#b5651d');
  ellipse(ctx, 58, 282, 38, 30, '#d97706');
  ellipse(ctx, 126, 282, 38, 30, '#92400e');
}

function drawKitchen(ctx, game) {
  rect(ctx, 0, 0, VIEW.width, VIEW.height, COLORS.wall);
  rect(ctx, 0, 92, VIEW.width, 120, '#f8e7c9');
  for (let x = 30; x < VIEW.width; x += 118) {
    rect(ctx, x, 112, 82, 76, '#c98f5f');
    rect(ctx, x + 10, 124, 62, 52, '#e7bd8f');
  }
  rect(ctx, 0, 342, VIEW.width, 54, COLORS.counter);
  rect(ctx, 610, 300, 150, 42, '#6b3f1d');
  ellipse(ctx, 660, 292, 34, 16, '#d97706');
  ellipse(ctx, 706, 292, 28, 14, '#b45309');
  rect(ctx, 120, 300, 120, 42, '#6b3f1d');
  ellipse(ctx, 180, 294, 42, 18, '#e3b505');
}

function drawGround(ctx, game) {
  rect(ctx, 0, VIEW.ground, VIEW.width, VIEW.height - VIEW.ground, COLORS.ground);
  rect(ctx, 0, VIEW.ground, VIEW.width, 6, COLORS.groundLine);
  ctx.fillStyle = '#96622f';
  const offset = Math.floor(game.distance * 8) % 72;
  for (let x = -offset; x < VIEW.width; x += 72) {
    ctx.fillRect(x, VIEW.ground + 28, 34, 5);
    ctx.fillRect(x + 18, VIEW.ground + 58, 22, 4);
  }
}

function drawHaystack(ctx, hay) {
  ctx.fillStyle = COLORS.hay;
  ctx.beginPath();
  ctx.moveTo(hay.x, hay.y + hay.h);
  ctx.quadraticCurveTo(hay.x + hay.w / 2, hay.y - 26, hay.x + hay.w, hay.y + hay.h);
  ctx.fill();
  ctx.strokeStyle = '#a16207';
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(hay.x + 12 + i * 18, hay.y + hay.h - 6);
    ctx.lineTo(hay.x + 30 + i * 16, hay.y + 16);
    ctx.stroke();
  }
  text(ctx, 'HIDE', hay.x + hay.w / 2, hay.y + 30, 13, '#713f12', 'center');
}

function drawOven(ctx, hazard) {
  rect(ctx, hazard.x, hazard.y, hazard.w, hazard.h, COLORS.oven);
  rect(ctx, hazard.x + 8, hazard.y + 16, hazard.w - 16, hazard.h - 24, COLORS.ovenDoor);
  rect(ctx, hazard.x + 8, hazard.y + 6, hazard.w - 16, 5, COLORS.steel);
  ellipse(ctx, hazard.x + 18, hazard.y + 12, 4, 4, COLORS.steel);
  ellipse(ctx, hazard.x + 44, hazard.y + 12, 4, 4, COLORS.steel);
  ctx.fillStyle = '#f97316';
  ctx.beginPath();
  ctx.moveTo(hazard.x + 24, hazard.y + 42);
  ctx.lineTo(hazard.x + 32, hazard.y + 28);
  ctx.lineTo(hazard.x + 40, hazard.y + 42);
  ctx.fill();
  text(ctx, 'OVEN', hazard.x + hazard.w / 2, hazard.y - 8, 12, '#7c2d12', 'center');
}

function drawKnife(ctx, hazard) {
  ctx.fillStyle = COLORS.steel;
  ctx.beginPath();
  ctx.moveTo(hazard.x, hazard.y + 16);
  ctx.lineTo(hazard.x + 42, hazard.y + 4);
  ctx.lineTo(hazard.x + 58, hazard.y + 14);
  ctx.lineTo(hazard.x + 18, hazard.y + 26);
  ctx.fill();
  rect(ctx, hazard.x - 12, hazard.y + 10, 16, 8, '#5b2a1a');
  ctx.strokeStyle = '#7c2d12';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(hazard.x + 8, hazard.y + 34);
  ctx.lineTo(hazard.x + 48, hazard.y + 34);
  ctx.stroke();
  text(ctx, 'DUCK!', hazard.x + hazard.w / 2, hazard.y - 8, 12, '#7c2d12', 'center');
}

function drawCorn(ctx, pickup) {
  ellipse(ctx, pickup.x + 11, pickup.y + 15, 10, 15, COLORS.corn);
  ctx.fillStyle = '#65a30d';
  ctx.beginPath();
  ctx.moveTo(pickup.x + 4, pickup.y + 26);
  ctx.lineTo(pickup.x - 4, pickup.y + 38);
  ctx.lineTo(pickup.x + 12, pickup.y + 30);
  ctx.lineTo(pickup.x + 24, pickup.y + 38);
  ctx.lineTo(pickup.x + 18, pickup.y + 24);
  ctx.fill();
  ctx.fillStyle = '#a16207';
  for (let y = pickup.y + 6; y < pickup.y + 26; y += 6) ctx.fillRect(pickup.x + 5, y, 12, 2);
}

function drawFarmer(ctx, farmer) {
  const legSwing = Math.sin(farmer.runPhase * 8) * 8;
  rect(ctx, farmer.x + 10, farmer.y + 48, 10, 24, '#1f3d1f');
  rect(ctx, farmer.x + 24, farmer.y + 48 + legSwing * 0.3, 10, 24, '#1f3d1f');
  rect(ctx, farmer.x + 6, farmer.y + 20, 30, 34, COLORS.farmer);
  rect(ctx, farmer.x + 12, farmer.y + 20, 18, 20, '#b91c1c');
  ellipse(ctx, farmer.x + 21, farmer.y + 12, 13, 13, COLORS.skin);
  rect(ctx, farmer.x + 2, farmer.y + 2, 38, 7, '#e3b505');
  rect(ctx, farmer.x + 12, farmer.y - 8, 20, 12, '#e3b505');
  ctx.strokeStyle = '#5b2a1a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(farmer.x + 34, farmer.y + 28);
  ctx.lineTo(farmer.x + 58, farmer.y + 16);
  ctx.stroke();
  ctx.strokeStyle = COLORS.steel;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(farmer.x + 58, farmer.y + 16);
  ctx.lineTo(farmer.x + 70, farmer.y + 8);
  ctx.moveTo(farmer.x + 58, farmer.y + 16);
  ctx.lineTo(farmer.x + 72, farmer.y + 18);
  ctx.stroke();
  if (farmer.searching) text(ctx, '?', farmer.x + 22, farmer.y - 18, 24, '#7c2d12', 'center');
}

function drawTurkey(ctx, game) {
  const t = game.turkey;
  const blink = game.invulnerable > 0 && Math.floor(game.time / 5) % 2 === 0;
  if (blink) return;
  const bodyY = t.ducking ? VIEW.ground - 22 : t.y + 22;
  const legSwing = Math.sin(t.runPhase * 9) * 7;
  ctx.fillStyle = COLORS.feather;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.ellipse(t.x + 4, bodyY - 8 + i * 5, 18, 6, -0.7 + i * 0.28, 0, Math.PI * 2);
    ctx.fill();
  }
  ellipse(ctx, t.x + 26, bodyY, 24, t.ducking ? 13 : 17, COLORS.turkey);
  ellipse(ctx, t.x + 30, bodyY + 3, 15, 10, COLORS.turkeyDark);
  ellipse(ctx, t.x + 48, bodyY - (t.ducking ? 8 : 16), 10, 10, '#a16207');
  ctx.fillStyle = '#f97316';
  ctx.beginPath();
  ctx.moveTo(t.x + 56, bodyY - (t.ducking ? 8 : 16));
  ctx.lineTo(t.x + 68, bodyY - (t.ducking ? 5 : 13));
  ctx.lineTo(t.x + 56, bodyY - (t.ducking ? 3 : 11));
  ctx.fill();
  ellipse(ctx, t.x + 51, bodyY - (t.ducking ? 11 : 19), 2.5, 2.5, '#1d1108');
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(t.x + 22, bodyY + 14);
  ctx.lineTo(t.x + 18 + legSwing, VIEW.ground);
  ctx.moveTo(t.x + 34, bodyY + 14);
  ctx.lineTo(t.x + 38 - legSwing, VIEW.ground);
  ctx.stroke();
  if (t.hidden) text(ctx, 'hidden!', t.x + 26, bodyY - 34, 14, '#365314', 'center');
}

function drawHud(ctx, game) {
  rect(ctx, 14, 12, 430, 58, 'rgba(255,243,214,0.92)');
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 2;
  ctx.strokeRect(14, 12, 430, 58);
  text(ctx, `Score ${Math.floor(game.score)}`, 28, 38, 20);
  text(ctx, `Distance ${Math.floor(game.distance)}m / ${ESCAPE_DISTANCE}m`, 28, 62, 16);
  text(ctx, `Corn ${game.corn}`, 250, 38, 18);
  text(ctx, game.stage, 250, 62, 16);
  for (let i = 0; i < 3; i += 1) {
    ellipse(ctx, 820 + i * 38, 34, 13, 13, i < game.lives ? '#c1443c' : '#d6c7b2');
    text(ctx, '♥', 820 + i * 38, 41, 16, i < game.lives ? '#fff3d6' : '#8a7a63', 'center');
  }
  rect(ctx, 700, 56, 230, 12, '#e7d3ac');
  rect(ctx, 700, 56, 230 * Math.min(1, game.distance / ESCAPE_DISTANCE), 12, '#65a30d');
  text(ctx, 'escape', 815, 86, 13, COLORS.ink, 'center');
  if (game.bannerTime > 0 && game.banner) {
    rect(ctx, 280, 92, 400, 42, 'rgba(59,36,22,0.88)');
    text(ctx, game.banner, 480, 120, 20, COLORS.cream, 'center');
  }
}

function drawTitle(ctx, game) {
  drawFarmyard(ctx, game);
  drawGround(ctx, game);
  drawFarmer(ctx, { ...game.farmer, x: 120 });
  drawTurkey(ctx, { ...game, turkey: { ...game.turkey, x: 250, y: VIEW.ground - 40 } });
  drawOven(ctx, { x: 620, y: VIEW.ground - 54, w: 62, h: 54 });
  drawKnife(ctx, { x: 730, y: VIEW.ground - 86, w: 58, h: 30 });
  rect(ctx, 190, 86, 580, 210, 'rgba(255,243,214,0.94)');
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 3;
  ctx.strokeRect(190, 86, 580, 210);
  text(ctx, 'TURKEY TROT', 480, 150, 48, '#7c2d12', 'center');
  text(ctx, 'Dinner Dodger', 480, 188, 28, COLORS.ink, 'center');
  text(ctx, 'Escape Thanksgiving dinner!', 480, 226, 20, COLORS.ink, 'center');
  text(ctx, 'Jump the oven · Duck the knife · Hide in hay', 480, 256, 17, COLORS.ink, 'center');
  rect(ctx, 390, 316, 180, 46, '#65a30d');
  text(ctx, 'START RUN', 480, 347, 22, '#ffffff', 'center');
  text(ctx, 'Press Enter or click Start', 480, 392, 16, COLORS.ink, 'center');
}

function drawEnd(ctx, game) {
  if (game.stage === 'Kitchen') drawKitchen(ctx, game);
  else drawFarmyard(ctx, game);
  drawGround(ctx, game);
  for (const hay of game.haystacks) drawHaystack(ctx, hay);
  for (const hazard of game.hazards) {
    if (hazard.kind === 'oven') drawOven(ctx, hazard);
    else drawKnife(ctx, hazard);
  }
  drawFarmer(ctx, game.farmer);
  drawTurkey(ctx, game);
  rect(ctx, 230, 120, 500, 220, 'rgba(255,243,214,0.95)');
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 3;
  ctx.strokeRect(230, 120, 500, 220);
  if (game.mode === 'escaped') {
    text(ctx, 'YOU ESCAPED!', 480, 190, 40, '#365314', 'center');
    text(ctx, 'Dinner is cancelled. The turkey wins.', 480, 230, 19, COLORS.ink, 'center');
  } else {
    text(ctx, 'CAUGHT!', 480, 190, 44, '#991b1b', 'center');
    text(ctx, 'The farmer got the turkey this time.', 480, 230, 19, COLORS.ink, 'center');
  }
  text(ctx, `Score ${Math.floor(game.score)} · Distance ${Math.floor(game.distance)}m · Corn ${game.corn}`, 480, 268, 18, COLORS.ink, 'center');
  rect(ctx, 390, 292, 180, 42, '#65a30d');
  text(ctx, 'RUN AGAIN', 480, 320, 20, '#ffffff', 'center');
  text(ctx, 'Press R or click Run Again', 480, 362, 15, COLORS.ink, 'center');
}

export function renderGame(ctx, game) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  if (game.mode === 'title') {
    drawTitle(ctx, game);
    return;
  }
  if (game.stage === 'Kitchen') drawKitchen(ctx, game);
  else drawFarmyard(ctx, game);
  drawGround(ctx, game);
  for (const hay of game.haystacks) drawHaystack(ctx, hay);
  for (const pickup of game.pickups) drawCorn(ctx, pickup);
  for (const hazard of game.hazards) {
    if (hazard.kind === 'oven') drawOven(ctx, hazard);
    else drawKnife(ctx, hazard);
  }
  drawFarmer(ctx, game.farmer);
  drawTurkey(ctx, game);
  drawHud(ctx, game);
  if (game.mode === 'caught' || game.mode === 'escaped') drawEnd(ctx, game);
  if (game.mode === 'paused') {
    rect(ctx, 360, 220, 240, 70, 'rgba(59,36,22,0.9)');
    text(ctx, 'PAUSED', 480, 264, 30, COLORS.cream, 'center');
  }
}

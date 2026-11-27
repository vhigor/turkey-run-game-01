// Pure game logic for Turkey Trot: state, movement, spawning, collisions.
// No DOM or canvas here, so the rules can be unit-tested under Node.

export const VIEW = { width: 960, height: 540, ground: 452 };
export const ESCAPE_DISTANCE = 1200;
export const KITCHEN_DISTANCE = 560;

const GRAVITY = 0.62;
const JUMP_VELOCITY = -12.4;
const TURKEY_X = 170;

export function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  return function next() {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createGame(seed = 7) {
  return {
    mode: 'title',
    rng: makeRng(seed),
    seed,
    time: 0,
    distance: 0,
    score: 0,
    corn: 0,
    lives: 3,
    speed: 5,
    stage: 'Farmyard',
    banner: '',
    bannerTime: 0,
    invulnerable: 0,
    spawnIn: 70,
    cornIn: 130,
    haystackIn: 420,
    turkey: { x: TURKEY_X, y: VIEW.ground - 40, vy: 0, w: 48, h: 40, ducking: false, hidden: false, runPhase: 0 },
    farmer: { x: 36, y: VIEW.ground - 74, w: 42, h: 74, runPhase: 0, searching: false },
    hazards: [],
    pickups: [],
    haystacks: [],
    events: [],
  };
}

export function startRun(game) {
  const fresh = createGame(game.seed);
  fresh.mode = 'playing';
  fresh.banner = 'Run, turkey, run!';
  fresh.bannerTime = 90;
  return fresh;
}

function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function turkeyBox(game) {
  const t = game.turkey;
  if (t.ducking) return { x: t.x, y: VIEW.ground - 24, w: t.w, h: 24 };
  return { x: t.x, y: t.y, w: t.w, h: t.h };
}

function spawnHazard(game) {
  const kitchen = game.distance >= KITCHEN_DISTANCE;
  const roll = game.rng();
  if (kitchen && roll < 0.42) {
    game.hazards.push({ kind: 'knife', x: VIEW.width + 30, y: VIEW.ground - 66, w: 58, h: 30, passed: false });
  } else if (roll < 0.72) {
    game.hazards.push({ kind: 'oven', x: VIEW.width + 30, y: VIEW.ground - 54, w: 62, h: 54, passed: false });
  } else {
    game.hazards.push({ kind: 'knife', x: VIEW.width + 30, y: VIEW.ground - 66, w: 58, h: 30, passed: false });
  }
  const base = kitchen ? 62 : 82;
  game.spawnIn = base + Math.floor(game.rng() * 46);
}

function loseLife(game, reason) {
  if (game.invulnerable > 0 || game.mode !== 'playing') return;
  game.lives -= 1;
  game.events.push({ type: 'hit', reason });
  game.invulnerable = 80;
  game.farmer.x = Math.max(10, game.farmer.x - 46);
  game.banner = reason === 'farmer' ? 'The farmer grabbed a feather!' : 'Ouch! That was close.';
  game.bannerTime = 70;
  if (game.lives <= 0) {
    game.mode = 'caught';
    game.events.push({ type: 'caught' });
  }
}

export function stepGame(game, input = {}) {
  game.events = [];
  if (game.mode !== 'playing') return game;
  game.time += 1;
  if (game.bannerTime > 0) game.bannerTime -= 1;
  if (game.invulnerable > 0) game.invulnerable -= 1;

  const stageBefore = game.stage;
  game.stage = game.distance >= KITCHEN_DISTANCE ? 'Kitchen' : 'Farmyard';
  if (stageBefore !== game.stage) {
    game.banner = 'Into the kitchen — watch the knife!';
    game.bannerTime = 100;
    game.events.push({ type: 'stage' });
  }
  game.speed = 5 + Math.min(3.4, game.distance / 320);
  game.distance += game.speed * 0.16;
  game.score += 1;

  const turkey = game.turkey;
  turkey.ducking = Boolean(input.duck);
  const onGround = turkey.y >= VIEW.ground - turkey.h;
  if (input.jump && onGround && !turkey.ducking) {
    turkey.vy = JUMP_VELOCITY;
    game.events.push({ type: 'jump' });
  }
  turkey.vy += GRAVITY;
  turkey.y += turkey.vy;
  if (turkey.y > VIEW.ground - turkey.h) {
    turkey.y = VIEW.ground - turkey.h;
    turkey.vy = 0;
  }
  turkey.runPhase += game.speed * 0.06;

  game.spawnIn -= 1;
  if (game.spawnIn <= 0) spawnHazard(game);
  game.cornIn -= 1;
  if (game.cornIn <= 0) {
    game.pickups.push({ kind: 'corn', x: VIEW.width + 20, y: VIEW.ground - 44 - Math.floor(game.rng() * 40), w: 22, h: 30 });
    game.cornIn = 150 + Math.floor(game.rng() * 120);
  }
  game.haystackIn -= 1;
  if (game.haystackIn <= 0) {
    game.haystacks.push({ x: VIEW.width + 40, y: VIEW.ground - 58, w: 92, h: 58 });
    game.haystackIn = 520 + Math.floor(game.rng() * 240);
  }

  const box = turkeyBox(game);
  turkey.hidden = turkey.ducking && game.haystacks.some((hay) => overlaps(box, hay));

  const farmer = game.farmer;
  farmer.runPhase += game.speed * 0.055;
  farmer.searching = turkey.hidden;
  if (turkey.hidden) {
    farmer.x -= 0.55;
  } else {
    farmer.x += 0.34 + game.distance / 2600;
  }
  farmer.x = Math.max(8, Math.min(TURKEY_X - 58, farmer.x));
  if (!turkey.hidden && farmer.x + farmer.w >= turkey.x - 6) {
    loseLife(game, 'farmer');
  }

  for (const hazard of game.hazards) {
    hazard.x -= game.speed;
    if (!hazard.passed && hazard.x + hazard.w < turkey.x) {
      hazard.passed = true;
      game.score += 25;
      const nearMiss =
        (hazard.kind === 'knife' && turkey.ducking) ||
        (hazard.kind === 'oven' && turkey.y < VIEW.ground - turkey.h);
      if (nearMiss) {
        game.score += 15;
        game.banner = 'Close one!';
        game.bannerTime = 45;
      }
      game.events.push({ type: 'dodge', kind: hazard.kind });
    }
    if (overlaps(box, hazard)) {
      loseLife(game, hazard.kind);
      hazard.x = -200;
    }
  }
  game.hazards = game.hazards.filter((hazard) => hazard.x > -240);

  for (const pickup of game.pickups) {
    pickup.x -= game.speed;
    if (overlaps(box, pickup)) {
      pickup.x = -200;
      game.corn += 1;
      game.score += 40;
      game.farmer.x = Math.max(8, game.farmer.x - 12);
      game.events.push({ type: 'corn' });
    }
  }
  game.pickups = game.pickups.filter((pickup) => pickup.x > -240);
  for (const hay of game.haystacks) hay.x -= game.speed;
  game.haystacks = game.haystacks.filter((hay) => hay.x > -260);

  if (game.distance >= ESCAPE_DISTANCE && game.mode === 'playing') {
    game.mode = 'escaped';
    game.score += 250;
    game.events.push({ type: 'escaped' });
  }
  return game;
}

export function setupShot(game, kind) {
  if (kind === 'title') {
    game.mode = 'title';
    return game;
  }
  const run = startRun(game);
  if (kind === 'farmyard') {
    run.distance = 210;
    run.score = 320;
    run.corn = 2;
    run.hazards.push({ kind: 'oven', x: 560, y: VIEW.ground - 54, w: 62, h: 54, passed: false });
    run.hazards.push({ kind: 'knife', x: 760, y: VIEW.ground - 66, w: 58, h: 30, passed: false });
    run.pickups.push({ kind: 'corn', x: 430, y: VIEW.ground - 58, w: 22, h: 30 });
    run.haystacks.push({ x: 660, y: VIEW.ground - 58, w: 92, h: 58 });
    run.farmer.x = 74;
    run.banner = 'The farmer is right behind you!';
    run.bannerTime = 90;
    return run;
  }
  if (kind === 'kitchen') {
    run.distance = 640;
    run.stage = 'Kitchen';
    run.score = 780;
    run.corn = 5;
    run.lives = 2;
    run.turkey.ducking = true;
    run.hazards.push({ kind: 'knife', x: 500, y: VIEW.ground - 66, w: 58, h: 30, passed: false });
    run.hazards.push({ kind: 'oven', x: 720, y: VIEW.ground - 54, w: 62, h: 54, passed: false });
    run.pickups.push({ kind: 'corn', x: 610, y: VIEW.ground - 66, w: 22, h: 30 });
    run.farmer.x = 92;
    run.banner = 'Duck under the carving knife!';
    run.bannerTime = 90;
    return run;
  }
  if (kind === 'caught') {
    run.distance = 430;
    run.score = 540;
    run.corn = 3;
    run.lives = 0;
    run.mode = 'caught';
    run.farmer.x = 118;
    run.hazards.push({ kind: 'oven', x: 520, y: VIEW.ground - 54, w: 62, h: 54, passed: false });
    return run;
  }
  return run;
}

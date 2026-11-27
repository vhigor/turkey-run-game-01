// Turkey Trot entrypoint: wires input, logic, rendering, sound, and screenshots.

import { createGame, startRun, stepGame } from './world.js';
import { renderGame } from './render.js';
import { createInput, pointInRect } from './input.js';
import { createAudio } from './audio.js';
import { shotFromUrl } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = createInput(canvas);
const audio = createAudio();
const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || 7);

let game = createGame(seed);
const shotGame = shotFromUrl(game);
if (shotGame) game = shotGame;

const START_BUTTON = { x: 390, y: 316, w: 180, h: 46 };
const RESTART_BUTTON = { x: 390, y: 292, w: 180, h: 42 };

function beginRun() {
  game = startRun(game);
}

function handleMenuInput() {
  const clicked = input.consumeClick();
  if (game.mode === 'title') {
    if (input.state.startPressed || (clicked && pointInRect(input.state.clickX, input.state.clickY, START_BUTTON))) {
      beginRun();
    }
    return;
  }
  if (game.mode === 'caught' || game.mode === 'escaped') {
    if (input.state.restartPressed || input.state.startPressed || (clicked && pointInRect(input.state.clickX, input.state.clickY, RESTART_BUTTON))) {
      beginRun();
    }
    return;
  }
  if (input.state.pausePressed) {
    game.mode = game.mode === 'paused' ? 'playing' : 'paused';
    input.state.pausePressed = false;
  }
  if (input.state.restartPressed) beginRun();
}

function frame() {
  handleMenuInput();
  if (game.mode === 'playing') {
    stepGame(game, { jump: input.state.jump, duck: input.state.duck });
    for (const event of game.events) audio.play(event);
  }
  renderGame(ctx, game);
  requestAnimationFrame(frame);
}

renderGame(ctx, game);
if (!params.has('shot')) requestAnimationFrame(frame);

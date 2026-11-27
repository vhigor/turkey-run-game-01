// Screenshot scenes: ?shot=title|farmyard|kitchen|caught renders a real game state.

import { setupShot } from './world.js';

export function shotFromUrl(game) {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot) return null;
  return setupShot(game, shot);
}

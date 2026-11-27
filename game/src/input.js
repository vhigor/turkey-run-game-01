// Keyboard and mouse input for Turkey Trot.

export function createInput(canvas) {
  const state = {
    jump: false,
    duck: false,
    startPressed: false,
    restartPressed: false,
    pausePressed: false,
    clicked: false,
    clickX: 0,
    clickY: 0,
  };

  function press(code) {
    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') state.jump = true;
    if (code === 'ArrowDown' || code === 'KeyS') state.duck = true;
    if (code === 'Enter') state.startPressed = true;
    if (code === 'KeyR') state.restartPressed = true;
    if (code === 'KeyP') state.pausePressed = true;
  }

  function release(code) {
    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') state.jump = false;
    if (code === 'ArrowDown' || code === 'KeyS') state.duck = false;
    if (code === 'Enter') state.startPressed = false;
    if (code === 'KeyR') state.restartPressed = false;
    if (code === 'KeyP') state.pausePressed = false;
  }

  window.addEventListener('keydown', (event) => {
    if (['Space', 'ArrowUp', 'ArrowDown'].includes(event.code)) event.preventDefault();
    press(event.code);
  });
  window.addEventListener('keyup', (event) => release(event.code));
  canvas.addEventListener('pointerdown', (event) => {
    const bounds = canvas.getBoundingClientRect();
    state.clickX = ((event.clientX - bounds.left) / bounds.width) * canvas.width;
    state.clickY = ((event.clientY - bounds.top) / bounds.height) * canvas.height;
    state.clicked = true;
    state.jump = true;
  });
  canvas.addEventListener('pointerup', () => {
    state.jump = false;
  });

  return {
    state,
    consumeClick() {
      const wasClicked = state.clicked;
      state.clicked = false;
      return wasClicked;
    },
  };
}

export function pointInRect(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

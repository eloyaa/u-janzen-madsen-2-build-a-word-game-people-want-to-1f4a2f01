// Blend Lab's input: mouse clicks and key presses, translated into canvas
// coordinates and handed to the game.
export function attachInput(canvas, lab) {
  const toCanvas = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  };
  canvas.addEventListener('pointerdown', (event) => {
    const { x, y } = toCanvas(event);
    lab.click(x, y);
  });
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') return;
    lab.key(event.key);
    if (event.key === ' ') event.preventDefault();
  });
}

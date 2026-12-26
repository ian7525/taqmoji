interface Flake {
  x: number;
  y: number;
  r: number; // radius in px
  speed: number; // px per frame
  drift: number; // horizontal sway amplitude
  phase: number;
}

const FLAKE_COUNT = 45;

/**
 * Draws gently falling snow on a full-window canvas.
 * The color comes from the --snow CSS variable so it follows the light/dark theme.
 * With "reduce motion" turned on in the OS, a single still frame is drawn instead.
 * Returns a function that stops the animation.
 */
export function startSnow(canvas: HTMLCanvasElement): () => void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  let stopped = false;

  const dpr = window.devicePixelRatio || 1;
  // Size to the canvas itself (it fills the popup body), not the browser window.
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  ctx.scale(dpr, dpr);

  const newFlake = (y: number): Flake => ({
    x: Math.random() * width,
    y,
    r: 0.8 + Math.random() * 2,
    speed: 0.25 + Math.random() * 0.6,
    drift: 0.2 + Math.random() * 0.5,
    phase: Math.random() * Math.PI * 2,
  });
  const flakes = Array.from({ length: FLAKE_COUNT }, () => newFlake(Math.random() * height));
  const rootStyle = getComputedStyle(document.documentElement);

  const draw = () => {
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = rootStyle.getPropertyValue('--snow').trim() || '#fff';
    for (const f of flakes) {
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const step = () => {
    if (stopped) return;
    for (const f of flakes) {
      f.phase += 0.02;
      f.y += f.speed;
      f.x += Math.sin(f.phase) * f.drift;
      if (f.y - f.r > height) Object.assign(f, newFlake(-f.r));
      if (f.x < -5) f.x = width + 5;
      if (f.x > width + 5) f.x = -5;
    }
    draw();
    requestAnimationFrame(step);
  };

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) draw();
  else requestAnimationFrame(step);
  return () => {
    stopped = true;
  };
}

/** Builds the string of twinkling Christmas lights along the top edge. */
export function buildLights(container: HTMLElement, count = 15): void {
  const colors = ['#e53935', '#43a047', '#fdd835', '#1e88e5'];
  container.replaceChildren(
    ...Array.from({ length: count }, (_, i) => {
      const bulb = document.createElement('span');
      bulb.className = 'bulb';
      bulb.style.setProperty('--bulb', colors[i % colors.length]!);
      bulb.style.animationDelay = `${(i % 3) * 0.5}s`;
      return bulb;
    }),
  );
}

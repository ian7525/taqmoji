interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
}

/** One dot of the burst message. It flies into place, twinkles, then falls away. */
interface TextDot {
  /** Where the dot sits inside the text, relative to the burst center. */
  tx: number;
  ty: number;
  /** Where it starts flying from (near the burst center). */
  sx: number;
  sy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  delay: number; // frames before this dot starts moving, so the text "sparkles in"
  phase: number; // for twinkling
  color: string;
}

/** Where fireworks launch and burst, in CSS px relative to the canvas. */
export interface FireworksLayout {
  /** Every rocket starts here. */
  launchX: number;
  launchY: number;
  /** The highest burst point; each burst lands somewhere at or below it. */
  burstX: number;
  burstY: number;
  /** How far a burst may move left/right of burstX, and down from burstY (never up). */
  spreadX: number;
  spreadDown: number;
  /** Roughly how far the sparks fly out. */
  radius: number;
  /** Text shown in the middle of each burst, one entry per line (e.g. ['Happy New Year', '2027']). */
  message?: string[];
}

// Saturated colors that read well on both the light and the dark background.
const COLORS = ['#ff3b5c', '#ffb300', '#00b8d4', '#7c4dff', '#00c853', '#ff6d00', '#f50057'];
const GRAVITY = 0.014;
const DRAG = 0.978;
/** Frames between launches (randomized); about 2.7–3.5 s at 60 fps. */
const LAUNCH_MIN = 160;
const LAUNCH_MAX = 210;
/** Rocket flight time to the highest burst point, in frames (about 1 s). */
const FLIGHT_FRAMES = 60;
/** Sky glow after a burst: stays at full brightness this many frames (1 s), then fades. */
const GLOW_HOLD = 60;
const GLOW_DECAY = 0.95;
/** Spark streak length, in frames of movement. */
const TRAIL = 6;
/** Message timing in frames: dots fly into place, hold (twinkling), then fall away. */
const TEXT_ASSEMBLE = 40;
const TEXT_HOLD = 55;
const TEXT_FADE = 70;
const TEXT_LIFE = TEXT_ASSEMBLE + TEXT_HOLD + TEXT_FADE;
/** Max random start delay per dot, in frames. */
const TEXT_STAGGER = 12;

const pick = <T>(list: T[]): T => list[Math.floor(Math.random() * list.length)]!;
const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;

/**
 * Draws large fireworks: every rocket launches from the same point and bursts around
 * `burstX/burstY`, with sparks reaching about `radius` px.
 *
 * If `message` is given, each burst also writes it in sparks: the dots fly out from the
 * burst center into the letters, twinkle, then fall and fade like spent fireworks.
 * The text takes the burst's colors, blending from one ring color to the other.
 *
 * In dark mode (CSS variable --firework-glow > 0) each burst also lights up the whole
 * background, holds for a second, then fades, like fireworks in a night sky.
 *
 * Everything, message included, is drawn behind the emoji so it never covers them;
 * the canvas ignores clicks. With "reduce motion" turned on in the OS, one still burst
 * is drawn instead. Returns a function that stops the animation.
 */
export function startFireworks(canvas: HTMLCanvasElement, layout: FireworksLayout): () => void {
  const ctx = setUpCanvas(canvas);
  if (!ctx) return () => {};
  let stopped = false;
  const stop = () => {
    stopped = true;
  };
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;

  const rootStyle = getComputedStyle(document.documentElement);
  const textShape = layout.message?.length ? sampleText(layout.message, layout.radius) : null;
  const rockets: Rocket[] = [];
  const sparks: Spark[] = [];
  let textDots: TextDot[] = [];
  let textAge = TEXT_LIFE;
  let glow = { x: 0, y: 0, color: COLORS[0]!, strength: 0, hold: 0 };

  const glowLevel = () => Number(rootStyle.getPropertyValue('--firework-glow')) || 0;

  // Rockets fly at a constant speed: the trip to the highest burst point takes FLIGHT_FRAMES,
  // so lower bursts arrive a little sooner.
  const rocketSpeed = Math.hypot(layout.burstX - layout.launchX, layout.burstY - layout.launchY) / FLIGHT_FRAMES;
  // Keep the burst far enough from the sides that the whole message stays inside the popup.
  const edge = (textShape?.halfWidth ?? 0) + 6;

  const launch = () => {
    // Same launch point every time; the burst point is random: left/right, and down from the top.
    const targetX = clamp(layout.burstX + (Math.random() * 2 - 1) * layout.spreadX, edge, width - edge);
    const targetY = layout.burstY + Math.random() * layout.spreadDown;
    const dx = targetX - layout.launchX;
    const dy = targetY - layout.launchY;
    const frames = Math.max(1, Math.hypot(dx, dy) / rocketSpeed);
    rockets.push({
      x: layout.launchX,
      y: layout.launchY,
      vx: dx / frames,
      vy: dy / frames,
      targetY,
      color: pick(COLORS),
    });
  };

  const burst = (x: number, y: number, color: string) => {
    let second = pick(COLORS); // inner ring color; also the text's second color
    if (second === color) second = COLORS[(COLORS.indexOf(color) + 3) % COLORS.length]!;
    // Total travel is about speed / (1 - DRAG), so this makes sparks reach ~radius.
    const maxSpeed = layout.radius * (1 - DRAG);
    // Outer ring plus a smaller inner ring for a fuller, layered look.
    for (const [count, scale, ringColor] of [
      [64, 1, color],
      [32, 0.55, second],
    ] as const) {
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + Math.random() * 0.1;
        const speed = maxSpeed * scale * (0.85 + Math.random() * 0.15);
        const maxLife = 85 + Math.random() * 30;
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: maxLife,
          maxLife,
          color: ringColor,
        });
      }
    }
    glow = { x, y, color, strength: 1, hold: GLOW_HOLD };
    if (textShape) spawnText(x, y, color, second);
  };

  const spawnText = (x: number, y: number, colorA: string, colorB: string) => {
    const { points, halfWidth } = textShape!;
    textAge = 0;
    textDots = points.map(([px, py]) => {
      // Color blends left to right from the outer-ring color to the inner-ring color.
      const t = (px + halfWidth) / (2 * halfWidth);
      const sx = x + (Math.random() - 0.5) * 8;
      const sy = y + (Math.random() - 0.5) * 8;
      return {
        tx: x + px,
        ty: y + py,
        sx,
        sy,
        x: sx,
        y: sy,
        vx: 0,
        vy: 0,
        delay: Math.random() * TEXT_STAGGER,
        phase: Math.random() * Math.PI * 2,
        color: mixColors(colorA, colorB, t),
      };
    });
  };

  const drawGlow = () => {
    const alpha = glow.strength * glowLevel();
    if (alpha < 0.01) return;
    const g = ctx.createRadialGradient(glow.x, glow.y, 0, glow.x, glow.y, Math.hypot(width, height));
    g.addColorStop(0, hexToRgba(glow.color, 0.42 * alpha));
    g.addColorStop(0.3, hexToRgba(glow.color, 0.2 * alpha));
    g.addColorStop(1, hexToRgba(glow.color, 0.04 * alpha));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
  };

  const drawSparks = () => {
    ctx.lineCap = 'round';
    for (const r of rockets) {
      ctx.globalAlpha = 0.9;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(r.x, r.y);
      ctx.lineTo(r.x - r.vx * 4, r.y - r.vy * 4); // tail behind the rocket
      ctx.stroke();
    }
    ctx.lineWidth = 2.2;
    for (const s of sparks) {
      ctx.globalAlpha = Math.max(0, s.life / s.maxLife);
      ctx.strokeStyle = s.color;
      ctx.beginPath();
      // Streak pointing back along the spark's path; long while fast, shrinking as it slows.
      ctx.moveTo(s.x - s.vx * TRAIL, s.y - s.vy * TRAIL);
      ctx.lineTo(s.x, s.y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  };

  /** Moves the message dots for the current phase: fly in → twinkle → fall away. */
  const updateText = () => {
    if (textAge >= TEXT_LIFE) return;
    textAge++;
    for (const d of textDots) {
      if (textAge <= TEXT_ASSEMBLE + TEXT_STAGGER && textAge < TEXT_ASSEMBLE + TEXT_HOLD) {
        const t = Math.min(1, Math.max(0, (textAge - d.delay) / (TEXT_ASSEMBLE - TEXT_STAGGER)));
        const e = easeOutCubic(t);
        d.x = d.sx + (d.tx - d.sx) * e;
        d.y = d.sy + (d.ty - d.sy) * e;
      } else if (textAge === TEXT_ASSEMBLE + TEXT_HOLD) {
        // Start falling apart: a small random push, slightly outward from the text center.
        d.vx = (Math.random() - 0.5) * 0.7 + (d.tx - d.sx) * 0.004;
        d.vy = -Math.random() * 0.5;
      } else if (textAge > TEXT_ASSEMBLE + TEXT_HOLD) {
        d.vx *= 0.98;
        d.vy = d.vy * 0.98 + 0.03;
        d.x += d.vx;
        d.y += d.vy;
      }
    }
  };

  const drawText = () => {
    if (textAge >= TEXT_LIFE || !textDots.length) return;
    const fadeStart = TEXT_ASSEMBLE + TEXT_HOLD;
    const fade = textAge < fadeStart ? 1 : 1 - (textAge - fadeStart) / TEXT_FADE;
    const halo = glowLevel() > 0 ? 0.35 : 0.18; // soft glow around each dot
    for (const d of textDots) {
      if (textAge < d.delay) continue;
      const appear = Math.min(1, (textAge - d.delay) / 10);
      const twinkle = 0.75 + 0.25 * Math.sin(d.phase + textAge * 0.35);
      const a = appear * fade * twinkle;
      if (a <= 0.01) continue;
      ctx.fillStyle = d.color;
      ctx.globalAlpha = a * halo;
      ctx.fillRect(d.x - 1.6, d.y - 1.6, 3.2, 3.2);
      ctx.globalAlpha = a;
      ctx.fillRect(d.x - 0.85, d.y - 0.85, 1.7, 1.7);
    }
    ctx.globalAlpha = 1;
  };

  const draw = () => {
    ctx.clearRect(0, 0, width, height);
    drawGlow();
    drawSparks();
    drawText();
  };

  let untilLaunch = 0;
  const step = () => {
    if (stopped) return;
    if (--untilLaunch <= 0) {
      launch();
      untilLaunch = LAUNCH_MIN + Math.random() * (LAUNCH_MAX - LAUNCH_MIN);
    }

    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i]!;
      r.x += r.vx;
      r.y += r.vy;
      if (r.y <= r.targetY) {
        burst(r.x, r.y, r.color);
        rockets.splice(i, 1);
      }
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i]!;
      s.vx *= DRAG;
      s.vy = s.vy * DRAG + GRAVITY;
      s.x += s.vx;
      s.y += s.vy;
      if (--s.life <= 0) sparks.splice(i, 1);
    }

    if (glow.hold > 0) glow.hold--;
    else glow.strength *= GLOW_DECAY;
    updateText();
    draw();
    requestAnimationFrame(step);
  };

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    // Still picture: one burst frozen a moment after exploding, with the message in place.
    burst(layout.burstX, layout.burstY, pick(COLORS));
    for (const s of sparks) {
      s.x += s.vx * 25;
      s.y += s.vy * 25;
      s.life = s.maxLife * 0.8;
    }
    for (const d of textDots) {
      d.x = d.tx;
      d.y = d.ty;
      d.delay = 0;
    }
    textAge = TEXT_ASSEMBLE;
    glow.strength = 0.6;
    draw();
    return stop;
  }

  // The first rocket goes up right away.
  requestAnimationFrame(step);
  return stop;
}

/**
 * Renders the message off-screen and returns dot positions that trace the letters,
 * relative to the text's center. Last line is large (the year), the others smaller.
 */
function sampleText(lines: string[], radius: number): { points: [number, number][]; halfWidth: number } {
  const SCALE = 2; // render at 2x, then sample every STEP px → a dot every 1 CSS px
  const STEP = 2;
  const big = Math.round(radius * 0.32) * SCALE;
  const small = Math.round(radius * 0.21) * SCALE;
  const font = "'Segoe UI', system-ui, sans-serif";
  const fontFor = (i: number) => (i === lines.length - 1 ? `900 ${big}px ${font}` : `800 ${small}px ${font}`);

  const canvas = document.createElement('canvas');
  const c = canvas.getContext('2d', { willReadFrequently: true })!;
  let maxWidth = 0;
  for (const [i, line] of lines.entries()) {
    c.font = fontFor(i);
    maxWidth = Math.max(maxWidth, c.measureText(line).width);
  }
  const lineGap = small * 0.3;
  const heights = lines.map((_, i) => (i === lines.length - 1 ? big : small));
  const totalHeight = heights.reduce((a, b) => a + b, 0) + lineGap * (lines.length - 1);
  canvas.width = Math.ceil(maxWidth) + 4;
  canvas.height = Math.ceil(totalHeight) + 4;

  c.fillStyle = '#000';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  let y = 2;
  for (const [i, line] of lines.entries()) {
    c.font = fontFor(i);
    c.fillText(line, canvas.width / 2, y + heights[i]! / 2);
    y += heights[i]! + lineGap;
  }

  const { data } = c.getImageData(0, 0, canvas.width, canvas.height);
  const points: [number, number][] = [];
  for (let py = 0; py < canvas.height; py += STEP) {
    for (let px = 0; px < canvas.width; px += STEP) {
      if (data[(py * canvas.width + px) * 4 + 3]! > 128) {
        points.push([(px - canvas.width / 2) / SCALE, (py - canvas.height / 2) / SCALE]);
      }
    }
  }
  return { points, halfWidth: canvas.width / 2 / SCALE };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/** Matches the canvas resolution to its on-screen size (sharp on high-DPI screens). */
function setUpCanvas(canvas: HTMLCanvasElement): CanvasRenderingContext2D | null {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const dpr = window.devicePixelRatio || 1;
  // Size to the canvas itself (it fills the popup body), not the browser window.
  canvas.width = canvas.clientWidth * dpr;
  canvas.height = canvas.clientHeight * dpr;
  ctx.scale(dpr, dpr);
  return ctx;
}

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function hexToRgba(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/** Blends two hex colors; t = 0 gives `a`, t = 1 gives `b`. */
function mixColors(a: string, b: string, t: number): string {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  const m = ca.map((v, i) => Math.round(v + (cb[i]! - v) * t));
  return `rgb(${m[0]}, ${m[1]}, ${m[2]})`;
}

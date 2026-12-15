import { createPainter, foxX } from "./paint";

export type Mode = "idle" | "running" | "paused" | "over";
export type Gate = { x: number; collected: boolean };
export type Spark = { x: number; y: number; vx: number; vy: number; life: number };
const recordKey = "pixelplay.trail.best";
const step = 1 / 120;

export function createGame(
  canvas: HTMLCanvasElement,
  onMode: (mode: Mode) => void,
  onScore: (score: number) => void,
  onBest: (score: number) => void,
) {
  const paint = createPainter(canvas);
  let mode: Mode = "idle";
  let best = 0;
  let score = 0;
  let frame = 0;
  let last = 0;
  let remainder = 0;
  let distance = 0;
  let height = 0;
  let velocity = 0;
  let jumpBuffer = 0;
  let gates: Gate[] = [{ x: 222, collected: false }];
  let sparks: Spark[] = [];
  try {
    best = Number(localStorage.getItem(recordKey)) || 0;
  } catch {
    /* Private browsing */
  }
  onBest(best);

  function change(next: Mode) {
    mode = next;
    onMode(next);
  }

  function burst(x: number, y: number) {
    for (let i = 0; i < 12; i++) {
      sparks.push({ x, y, vx: Math.random() * 116 - 58, vy: 32 + Math.random() * 55, life: 0.38 });
    }
  }

  function update() {
    const speed = Math.min(190, 110 + distance / 60);
    distance += speed * step;
    if (jumpBuffer > 0 && height === 0) {
      velocity = 248;
      jumpBuffer = 0;
    }
    jumpBuffer -= step;
    velocity -= 680 * step;
    height = Math.max(0, height + velocity * step);
    if (!height) velocity = 0;
    for (const p of sparks) {
      p.x += p.vx * step;
      p.y += p.vy * step;
      p.vy -= 330 * step;
      p.life -= step;
    }
    sparks = sparks.filter((p) => p.life > 0);
    for (const gate of gates) {
      gate.x -= speed * step;
      const dx = Math.abs(gate.x - foxX);
      if (dx < 13 && height < 12) {
        change("over");
        return;
      }
      if (!gate.collected && dx < 12 && height >= 32) {
        gate.collected = true;
        burst(gate.x, 51);
        score += 101;
        onScore(score);
        if (score > best) {
          best = score;
          onBest(best);
          try {
            localStorage.setItem(recordKey, String(best));
          } catch {
            /* Session only */
          }
        }
      }
    }
    if (gates[0].x < -15) gates.shift();
    const tail = gates[gates.length - 1];
    if (tail.x < 340) {
      // Each obstacle leaves time for a complete jump and a short rest.
      gates.push({ x: tail.x + speed * (1.1 + Math.random() * 0.48), collected: false });
    }
  }

  function render() {
    paint(distance, height, gates, sparks, mode, score >= 404);
  }

  function tick(now: number) {
    remainder += Math.min(0.06, (now - last) / 1000);
    last = now;
    while (remainder >= step && mode === "running") {
      update();
      remainder -= step;
    }
    render();
    if (mode === "running") frame = requestAnimationFrame(tick);
  }

  function action() {
    if (mode === "running") {
      jumpBuffer = 0.1;
      return;
    }
    if (mode !== "paused") {
      distance = height = velocity = jumpBuffer = remainder = score = 0;
      onScore(0);
      gates = [{ x: 222, collected: false }];
      sparks = [];
    }
    change("running");
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function pause() {
    if (mode !== "running") return;
    cancelAnimationFrame(frame);
    change("paused");
  }

  render();
  return { action, pause, destroy: () => cancelAnimationFrame(frame) };
}

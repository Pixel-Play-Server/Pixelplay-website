import type { Gate, Mode, Spark } from "./game";

export const foxX = 53;
const floor = 130;
const width = 320;
const height = 156;

// The world is drawn at its native pixel resolution, then scaled by CSS.
function drawing(c: CanvasRenderingContext2D) {
  const rect = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  };
  function sprite(x: number, y: number, rows: string[], colors: Record<string, string>) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (colors[row[i]]) rect(x + i, y + j, 1, 1, colors[row[i]]);
      }
    });
  }
  function star(x: number, y: number, color: string) {
    rect(x - 1, y, 3, 1, color);
    rect(x, y - 2, 1, 5, color);
    rect(x, y, 1, 1, "#fff");
  }
  return { rect, sprite, star };
}

function layer(draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext("2d")!);
  return canvas;
}

function randomSequence(seed: number) {
  return (limit: number) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.floor((seed / 4294967296) * limit);
  };
}

function sky(gold: boolean) {
  return layer((c) => {
    const { rect, star } = drawing(c);
    const rand = randomSequence(19);
    const gradient = c.createLinearGradient(0, 0, 0, 115);
    gradient.addColorStop(0, gold ? "#431854" : "#141636");
    gradient.addColorStop(0.43, gold ? "#bc447c" : "#463583");
    gradient.addColorStop(0.75, gold ? "#ff925d" : "#ab5eae");
    gradient.addColorStop(1, gold ? "#fff6af" : "#ffa787");
    c.fillStyle = gradient;
    c.fillRect(0, 0, width, height);
    for (let i = 0; i < 145; i++)
      rect(rand(width), rand(82), 1, 1, ["#adaafa", "#ffffff80", "#ffebce"][rand(3)]);
    for (const [x, y] of [
      [33, 33],
      [88, 58],
      [76, 14],
      [221, 17],
      [244, 57],
      [297, 47],
    ])
      star(x, y, "#fff5ca");

    const glow = c.createRadialGradient(266, 32, 7, 266, 32, 32);
    glow.addColorStop(0, "#ffdd9570");
    glow.addColorStop(1, "#ffe28000");
    c.fillStyle = glow;
    c.fillRect(230, 0, 80, 66);
    for (let y = -12; y <= 12; y++) {
      for (let x = -12; x <= 12; x++) {
        if (x * x + y * y > 155 || (!gold && (x - 5) ** 2 + (y + 4) ** 2 < 126)) continue;
        rect(266 + x, 32 + y, 1, 1, x * x + y * y > 126 ? "#ffd597" : "#fff7cb");
      }
    }
    for (const [x, y] of [
      [-13, 49],
      [36, 65],
      [206, 72],
      [282, 59],
      [125, 86],
    ]) {
      for (let j = 0; j < 7; j++) rect(x + rand(36), y - rand(6) * 2, 10 + rand(22), 2, "#f6a1d432");
      rect(x, y, 51, 1, "#ffb4ce69");
      rect(x + 26, y + 4, 34, 1, "#ffb4ce55");
    }

    // Snow-capped ridges with a lit western face.
    for (const [peak, top] of [
      [6, 76],
      [78, 64],
      [110, 86],
      [177, 79],
      [233, 69],
      [289, 58],
      [332, 79],
    ]) {
      for (let x = -66; x <= 66; x++) {
        const y = Math.floor(top + Math.abs(x) * 0.78 + Math.sin(x * 0.3) * 2 + rand(3));
        const light = x < Math.sin(y * 0.3) * 4 + (y - top) * 0.22;
        const snow = y - top < 9 + rand(6) + Math.cos(x) * 2;
        rect(peak + x, y, 1, floor - y, light ? "#755393" : "#513f7d");
        if (snow) rect(peak + x, y, 1, 2 + rand(7), light ? "#ffbabc" : "#b88ed1");
      }
    }
  });
}

function forest(near: boolean) {
  return layer((c) => {
    const { rect } = drawing(c);
    const rand = randomSequence(near ? 55 : 91);
    const shade = near ? "#122135" : "#302d5b";
    for (let x = 0; x < width; x++) {
      const ridge = Math.round(9 * Math.cos((x * Math.PI) / 80));
      const y = (near ? 121 : 109) - ridge;
      rect(x, y, 1, 140 - y, shade);
      if (rand(6)) continue;
      const h = (near ? 11 : 8) + rand(near ? 30 : 17);
      for (const offset of [-width, 0, width]) {
        const pos = x + offset;
        rect(pos, y - h, 1, h + 2, shade);
        for (let j = 1; j < h - 3; j++) {
          const half = Math.floor(j * 0.18 + (j % 6) * 0.42);
          rect(pos - half, y - h + j, half * 2 + 1, 1, shade);
        }
      }
    }
    if (near) {
      for (let i = 0; i < 36; i++) rect(rand(320), 110 + rand(19), 1, 1, "#ffdb71");
    }
  });
}

function ground() {
  return layer((c) => {
    const { rect } = drawing(c);
    const rand = randomSequence(44);
    rect(0, floor, width, 26, "#372239");
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < width; x += 8) {
        rect(x, floor + 6 * y, 7, 5, ["#663452", "#4e2d46", "#502d4a", "#452844"][rand(4)]);
        rect(x + rand(5), floor + 6 * y + 1, 3, 1, "#a25a604d");
      }
    }
    for (let x = 0; x < width; x += 3) {
      const d = rand(5);
      rect(x, floor, 3, 7 + d, "#1c2934");
      rect(x, floor, 3, 5 + d, "#146255");
      rect(x, floor, 3, 3 + rand(3), rand(2) ? "#27a96c" : "#208369");
      if (d === 4) rect(x, floor - 1 - rand(3), 1, 4, "#40c984");
      if (rand(21) === 1) {
        rect(x, floor - 5, 1, 5, "#2c995c");
        rect(x - 1, floor - 5, 3, 2, "#ffba57");
      }
    }
    rect(0, floor, width, 2, "#79ec91");
    rect(0, floor, width, 1, "#ceff99");
  });
}

function logo() {
  return layer((c) => {
    const { rect, star } = drawing(c);
    const four = ["10011", "10011", "10011", "11111", "01111", "00011", "00011"];
    const zero = ["01110", "11011", "11011", "11011", "11011", "11011", "01110"];
    const rows = four.map((row, i) => row + "0" + zero[i] + "0" + row);
    for (const [offset, pad, color] of [
      [5, 3, "#1a163b"],
      [0, 3, "#1a163b"],
      [4, 0, "#9161b2"],
      [2, 0, "#c291db"],
      [0, 0, "#fff6db"],
    ] as const) {
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          if (row[i] === "1")
            rect(109 + i * 6 - pad, 24 + j * 6 + offset - pad, 6 + pad * 2, 6 + pad * 2, color);
        }
      });
    }
    star(102, 20, "#ffdb76");
    star(218, 64, "#ffdb76");
  });
}

const fur = { k: "#29182e", r: "#c34726", o: "#ff842c", f: "#ffba51", w: "#fff5d4", b: "#36e8d3" };
const head = [
  "kk......kk.",
  "kok....kok.",
  "krokffkoork",
  "kroooffoork",
  "kooooooookk",
  "koooookook.",
  "kwoooowwwkk",
  ".kwwwwwwwk.",
  ".kbbbbbbk..",
];
const tail = [
  "kkkk.......",
  "kwwwkk.....",
  "kwwoook....",
  ".kwooookk..",
  ".kroooorokk",
  "..krrroooor",
  "...kkkkkrrk",
];

export function createPainter(canvas: HTMLCanvasElement) {
  const c = canvas.getContext("2d")!;
  const { rect, star, sprite } = drawing(c);
  const skies = [sky(false), sky(true)];
  const ridges = forest(false),
    trees = forest(true),
    soil = ground(),
    title = logo();
  function scroll(image: HTMLCanvasElement, offset: number) {
    const x = Math.floor(offset) % width;
    c.drawImage(image, -x, 0);
    c.drawImage(image, width - x, 0);
  }
  return function paint(
    distance: number,
    jump: number,
    gates: Gate[],
    sparks: Spark[],
    mode: Mode,
    royal: boolean,
  ) {
    c.drawImage(skies[royal ? 1 : 0], 0, 0);
    scroll(ridges, distance * 0.16);
    scroll(trees, distance * 0.41);
    scroll(soil, distance);
    if (mode === "idle") c.drawImage(title, 0, 0);
    for (const gate of gates) {
      const x = Math.round(gate.x);
      if (x > width + 14) continue;
      for (const [offset, h] of [
        [-6, 9],
        [6, 11],
        [0, 16],
      ]) {
        for (let i = 0; i < h; i++) {
          const radius = Math.floor(i * 0.3);
          rect(x + offset - radius - 1, floor - h + i, radius * 2 + 3, 1, "#391f49");
          rect(x + offset - radius, floor - h + i, radius + 1, 1, i < 5 ? "#ffe7fa" : "#ff95c5");
          rect(x + offset + 1, floor - h + i, radius, 1, "#da317a");
        }
      }
      if (!gate.collected) {
        const y = floor - 57 + Math.round(1.5 * Math.sin(distance * 0.07));
        sprite(
          x - 5,
          y,
          [
            "...kkkkk...",
            "..kwwwwak..",
            ".kwaaaabck.",
            "kwabbbaabck",
            "kwabbbbabck",
            "kaabbbbcbck",
            "kabbbbccbck",
            "kabbbcccbck",
            "kbaccccbbck",
            ".kbbbbbbck.",
            "..kccccck..",
            "...kkkkk...",
          ],
          { k: "#102f39", w: "#fff", a: "#bdffcf", b: "#30ff95", c: "#069a66" },
        );
        star(x + 7, y - 1, "#98ffcc");
      }
    }
    for (const p of sparks) rect(p.x, floor - p.y, 2, 2, p.life > 0.2 ? "#fbffcd" : "#50ffac");

    const x = foxX,
      y = Math.round(floor - jump);
    const stride = mode === "running" && Math.floor(distance / 7) % 2 ? 1 : 0;
    rect(x - 10, floor, 19, 1, "#122435aa");
    sprite(x - 17, y - 11 + stride, tail, fur);
    rect(x - 8, y - 8, 14, 6, fur.k);
    rect(x - 7, y - 8, 12, 5, fur.o);
    rect(x - 5, y - 5, 10, 2, fur.w);
    rect(x - 7 + 3 * stride, y - 3, 3, 3, fur.k);
    rect(x + 3 - 2 * stride, y - 3, 3, 3, fur.k);
    sprite(x - 2, y - 15 + stride, head, fur);
    if (royal)
      sprite(
        x - 2,
        y - 20 + stride,
        ["g....g....g", "gg..ggg..gg", "ggggggggggg", "ggggwbwgggg", "ooooooooooo"],
        { g: "#ffe16b", o: "#f48a28", w: "#fff", b: "#1ea7df" },
      );
    if (mode === "over") {
      rect(x + 4, y - 10, 1, 1, fur.o);
      sprite(x + 3, y - 11, ["k.k", ".k.", "k.k"], fur);
    }
  };
}

import { Hahmlet } from "next/font/google";
import { EXTRA, TICKET_H, TICKET_SCALE, TICKET_W, type Theme } from "./shared";

// 큰 돌 글자에만 쓰는 명조. 한글 조각은 쓰는 글자만 그때 받는다.
const serif = Hahmlet({ weight: "900", preload: false });

/** 점들을 잇는 선을 잘게 나눠 흔든, 돌처럼 거친 다각형 */
function rough(
  ctx: CanvasRenderingContext2D,
  rand: () => number,
  points: number[][],
  jitter: number,
) {
  ctx.beginPath();
  points.forEach(([x, y], i) => {
    const [nextX, nextY] = points[(i + 1) % points.length];
    const n = Math.max(1, Math.floor(Math.hypot(nextX - x, nextY - y) / 5));
    for (let k = 0; k < n; k++)
      ctx.lineTo(
        x + ((nextX - x) * k) / n + (rand() - 0.5) * jitter,
        y + ((nextY - y) * k) / n + (rand() - 0.5) * jitter,
      );
  });
  ctx.closePath();
}

/** 남색 지층: 옅은 금색 물결선 */
function strata(ctx: CanvasRenderingContext2D, rand: () => number) {
  ctx.strokeStyle = "rgba(201,165,124,0.2)";
  ctx.lineWidth = 1;
  for (let y = 40; y < TICKET_H + 40; y += 46) {
    const phase = rand() * 9;
    ctx.beginPath();
    for (let x = 0; x <= TICKET_W; x += 6)
      ctx.lineTo(x, y + Math.sin(x / 52 + phase) * 9 + (rand() - 0.5) * 3);
    ctx.stroke();
  }
}

/** 돌 알갱이 */
function speckle(
  ctx: CanvasRenderingContext2D,
  rand: () => number,
  count: number,
  color: string,
) {
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) {
    ctx.beginPath();
    ctx.arc(
      rand() * TICKET_W,
      rand() * TICKET_H,
      rand() ** 3 * 1.5 + 0.2,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
}

/** 곡선(베지어 네 점)을 따라 놓인 척추. 가운데에는 갈비뼈가 붙고 꼬리로 갈수록 작아진다. */
function spine(
  ctx: CanvasRenderingContext2D,
  rand: () => number,
  curve: number[][],
  count: number,
  size: number,
) {
  const at = (t: number) =>
    [0, 1].map(
      (i) =>
        (1 - t) ** 3 * curve[0][i] +
        3 * (1 - t) ** 2 * t * curve[1][i] +
        3 * (1 - t) * t * t * curve[2][i] +
        t ** 3 * curve[3][i],
    );
  for (let n = 0; n < count; n++) {
    const t = n / (count - 1);
    const k = size * (t < 0.45 ? 0.55 + t : 1 - (t - 0.45) * 1.5);
    if (k <= 0.5) continue;
    const [x, y] = at(t);
    const [nextX, nextY] = at(Math.min(1, t + 0.01));
    const [prevX, prevY] = at(Math.max(0, t - 0.01));
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.atan2(nextY - prevY, nextX - prevX));
    if (t > 0.14 && t < 0.62) {
      const reach =
        k * 7 * Math.sin(((t - 0.14) / 0.48) * Math.PI * 0.8 + 0.35);
      ctx.beginPath();
      ctx.moveTo(-k * 0.35, k * 0.4);
      ctx.bezierCurveTo(
        k * 0.5,
        reach * 0.45,
        -k * 0.2,
        reach * 0.85,
        -k * 1.5,
        reach,
      );
      ctx.bezierCurveTo(
        -k * 0.3,
        reach * 0.72,
        -k * 0.2,
        reach * 0.4,
        -k * 0.75,
        k * 0.4,
      );
      ctx.fill();
    }
    rough(
      ctx,
      rand,
      [
        [-k * 0.55, -k * 0.62],
        [0, -k * 0.45],
        [k * 0.55, -k * 0.62],
        [k * 0.45, k * 0.5],
        [-k * 0.45, k * 0.5],
      ],
      1.2,
    );
    ctx.fill();
    // 등 위로 솟은 돌기
    ctx.beginPath();
    ctx.moveTo(-k * 0.3, -k * 0.5);
    ctx.lineTo(-k * 0.75, -k * 1.6);
    ctx.lineTo(-k * 0.35, -k * 1.68);
    ctx.lineTo(k * 0.2, -k * 0.5);
    ctx.fill();
    ctx.restore();
  }
}

/**
 * 돌에 새긴 것처럼: 같은 모양을 어두운 그늘, 금빛 모서리, 바탕색 면 순서로 겹친다.
 * shape는 지금 fillStyle로 그리고, 부를 때마다 같은 모양이어야 한다.
 */
function carve(
  ctx: CanvasRenderingContext2D,
  shape: (c: CanvasRenderingContext2D) => void,
) {
  for (const [dx, dy, color] of [
    [-1.4, -1.6, "rgba(1,6,20,0.85)"],
    [1.2, 1.4, "rgba(232,204,156,0.6)"],
    [0, 0, "#1a335f"],
  ] as const) {
    const layer = document.createElement("canvas");
    layer.width = TICKET_W * TICKET_SCALE;
    layer.height = TICKET_H * TICKET_SCALE;
    const c = layer.getContext("2d")!;
    c.scale(TICKET_SCALE, TICKET_SCALE);
    c.translate(dx, dy);
    c.fillStyle = color;
    shape(c);
    ctx.drawImage(layer, 0, 0, TICKET_W, TICKET_H);
  }
}

/* 돌 글자: 글자 모양(mask)을 만든 뒤 면과 두께를 따로 그려 쌓는다. */
const LETTERS_H = 140;
const BASELINE = 88; // 글자 그림 안에서 글자 밑선

function letterCanvas() {
  const canvas = document.createElement("canvas");
  canvas.width = TICKET_W * TICKET_SCALE;
  canvas.height = LETTERS_H * TICKET_SCALE;
  return [canvas, canvas.getContext("2d")!] as const;
}

/** mask 모양을 한 색으로 */
function tint(mask: HTMLCanvasElement, color: string) {
  const [layer, ctx] = letterCanvas();
  ctx.drawImage(mask, 0, 0);
  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, layer.width, layer.height);
  return layer;
}

/** mask에서 (dx, dy)만큼 민 mask를 뺀 가장자리. 깎은 모서리의 빛과 그늘이 된다. */
function rim(mask: HTMLCanvasElement, dx: number, dy: number, color: string) {
  const [layer, ctx] = letterCanvas();
  ctx.drawImage(tint(mask, color), 0, 0);
  ctx.globalCompositeOperation = "destination-out";
  ctx.drawImage(mask, dx * TICKET_SCALE, dy * TICKET_SCALE);
  return layer;
}

/** 가장자리를 군데군데 떼어낸다. 좌표는 캔버스 픽셀이다. */
function chip(ctx: CanvasRenderingContext2D, rand: () => number) {
  const { width, height } = ctx.canvas;
  const { data } = ctx.getImageData(0, 0, width, height);
  const alpha = (x: number, y: number) => data[(y * width + x) * 4 + 3];
  const edge: [number, number][] = [];
  for (let y = 4; y < height - 4; y += 2)
    for (let x = 4; x < width - 4; x += 2)
      if (
        alpha(x, y) > 128 &&
        Math.min(
          alpha(x - 3, y),
          alpha(x + 3, y),
          alpha(x, y - 3),
          alpha(x, y + 3),
        ) < 128
      )
        edge.push([x, y]);
  if (!edge.length) return;

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = "destination-out";
  for (let i = 0; i < 26; i++) {
    const [x, y] = edge[Math.floor(rand() * edge.length)];
    const size = 2.5 + rand() ** 2 * 7;
    const corners = 3 + Math.floor(rand() * 3);
    ctx.beginPath();
    for (let j = 0; j < corners; j++) {
      const angle = (j / corners) * 7 + rand();
      ctx.lineTo(
        x + Math.cos(angle) * size * (0.6 + rand() * 0.7),
        y + Math.sin(angle) * size * (0.6 + rand() * 0.7),
      );
    }
    ctx.fill();
  }
  ctx.restore();
}

/** 끝으로 갈수록 가늘어지며 갈라지는 금. 밝은 선을 곁들여 파인 것처럼 보이게 한다. */
function crack(
  ctx: CanvasRenderingContext2D,
  rand: () => number,
  x: number,
  y: number,
  angle: number,
  length: number,
  width: number,
) {
  const points = [[x, y]];
  for (let d = 0; d < length; d += 7) {
    angle += (rand() - 0.5) * 1.1;
    x += Math.cos(angle) * 7;
    y += Math.sin(angle) * 7;
    points.push([x, y]);
  }
  for (const [shift, color] of [
    [2, "rgba(255,250,232,0.9)"],
    [0, "#5a432a"],
  ] as const) {
    ctx.strokeStyle = color;
    for (let i = 1; i < points.length; i++) {
      ctx.lineWidth = Math.max(0.6, width * (1 - i / points.length));
      ctx.beginPath();
      ctx.moveTo(points[i - 1][0] + shift, points[i - 1][1] + shift);
      ctx.lineTo(points[i][0] + shift, points[i][1] + shift);
      ctx.stroke();
    }
  }
  if (width > 3) {
    const [midX, midY] = points[points.length >> 1];
    const turn = rand() < 0.5 ? 1 : -1;
    crack(ctx, rand, midX, midY, angle + turn, length * 0.4, width * 0.45);
  }
}

/** 깎아낸 돌 글자를 밑선 y에 그린다. 길면 글자를 줄인다. */
function stoneLetters(
  ctx: CanvasRenderingContext2D,
  value: string,
  family: string,
  rand: () => number,
  y: number,
) {
  const [mask, m] = letterCanvas();
  m.scale(TICKET_SCALE, TICKET_SCALE);
  m.font = `900 100px ${family}`;
  const size = Math.min(52, (100 * 256) / m.measureText(value).width);
  m.font = `900 ${size}px ${family}`;
  m.textAlign = "center";
  m.fillText(value, TICKET_W / 2, BASELINE);
  chip(m, rand);

  // 앞면: 뼈색, 얼룩, 알갱이, 금, 깎인 모서리
  const [face, f] = letterCanvas();
  f.drawImage(mask, 0, 0);
  f.globalCompositeOperation = "source-atop";
  const top = (BASELINE - size * 0.8) * TICKET_SCALE;
  const bottom = (BASELINE + size * 0.1) * TICKET_SCALE;
  const bone = f.createLinearGradient(0, top, 0, bottom);
  bone.addColorStop(0, "#fdf6e3");
  bone.addColorStop(0.55, "#ead9b4");
  bone.addColorStop(1, "#bd9d6e");
  f.fillStyle = bone;
  f.fillRect(0, 0, face.width, face.height);
  for (let i = 0; i < 45; i++) {
    const x = rand() * face.width;
    const py = top + rand() * (bottom - top);
    const r = 10 + rand() * 34;
    const stain = f.createRadialGradient(x, py, 0, x, py, r);
    stain.addColorStop(
      0,
      rand() < 0.55 ? "rgba(150,115,70,0.2)" : "rgba(255,252,240,0.3)",
    );
    stain.addColorStop(1, "rgba(0,0,0,0)");
    f.fillStyle = stain;
    f.fillRect(x - r, py - r, r * 2, r * 2);
  }
  for (let i = 0; i < 420; i++) {
    f.fillStyle =
      rand() < 0.7 ? "rgba(105,78,45,0.35)" : "rgba(255,255,250,0.5)";
    f.beginPath();
    f.arc(
      rand() * face.width,
      top + rand() * (bottom - top),
      rand() ** 3 * 2 + 0.5,
      0,
      Math.PI * 2,
    );
    f.fill();
  }
  const count = Math.max(3, Math.round(value.length / 2.6));
  for (let i = 0; i < count; i++) {
    const x =
      face.width / 2 + ((i + 0.5) / count - 0.5) * 740 + (rand() - 0.5) * 70;
    const fromTop = i % 2 === 0;
    crack(
      f,
      rand,
      x,
      fromTop ? top + 14 : bottom - 6,
      (fromTop ? 1.57 : -1.57) + (rand() - 0.5),
      60 + rand() * 55,
      5.5,
    );
  }
  f.drawImage(rim(mask, 1, 1.2, "rgba(255,255,255,0.85)"), 0, 0);
  f.drawImage(rim(mask, -1.5, -1.8, "rgba(112,82,46,0.85)"), 0, 0);

  // 쌓기: 남색 테두리, 옆면 두께, 앞면
  const [letters, l] = letterCanvas();
  const navy = tint(mask, "#06122e");
  for (const depth of [15, 7.5, 0])
    for (let a = 0; a < 16; a++) {
      const angle = (a / 16) * Math.PI * 2;
      l.drawImage(
        navy,
        Math.cos(angle) * 9 + depth * 0.45,
        Math.sin(angle) * 9 + depth,
      );
    }
  for (let d = 15; d > 0; d--) {
    const side = `rgb(${150 - d * 5},${116 - d * 4},${76 - d * 3})`;
    l.drawImage(tint(mask, side), d * 0.45, d);
  }
  l.drawImage(face, 0, 0);

  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.65)";
  ctx.shadowBlur = 7 * TICKET_SCALE;
  ctx.shadowOffsetY = 3 * TICKET_SCALE;
  ctx.drawImage(letters, 0, y - BASELINE, TICKET_W, LETTERS_H);
  ctx.restore();
}

/** 사진: 위쪽을 꽉 채우고 아래 끝만 바탕에 스며들게 한다. */
function fadedLayer(photo: HTMLImageElement) {
  const height = 372 + EXTRA;
  const layer = document.createElement("canvas");
  layer.width = TICKET_W * TICKET_SCALE;
  layer.height = height * TICKET_SCALE;
  const ctx = layer.getContext("2d")!;
  ctx.scale(TICKET_SCALE, TICKET_SCALE);
  const s = Math.max(TICKET_W / photo.width, height / photo.height);
  const sw = TICKET_W / s;
  const sh = height / s;
  ctx.drawImage(
    photo,
    (photo.width - sw) / 2,
    (photo.height - sh) / 2,
    sw,
    sh,
    0,
    0,
    TICKET_W,
    height,
  );
  ctx.globalCompositeOperation = "destination-in";
  const fade = ctx.createLinearGradient(0, 0, 0, height);
  fade.addColorStop(0.66, "#000");
  fade.addColorStop(0.94, "rgba(0,0,0,0)");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, TICKET_W, height);
  return layer;
}

/** 창원(NC): 남색 지층에 새긴 화석 */
export const nc: Theme = {
  nickname: "다이노스",
  headline: "CHANGWON",
  ink: "#0a1c40",
  paper: "rgba(255,255,255,0.68)",
  accent: "#315288",
  line: "rgba(232,204,156,0.85)",
  dots: "rgba(232,204,156,0.65)",
  pale: false,
  headlineFont: () => `900 52px ${serif.style.fontFamily}`,
  draw(ctx, { ticket, picture, headline, random }) {
    const at = (name: string) => random(ticket.gameId + name);
    const base = ctx.createLinearGradient(0, 0, TICKET_W, TICKET_H);
    base.addColorStop(0, "#14294f");
    base.addColorStop(0.45, "#1d3b6b");
    base.addColorStop(1, "#050e24");
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, TICKET_W, TICKET_H);
    strata(ctx, at("strata"));
    speckle(ctx, at("dust"), 1400, "rgba(3,10,28,0.45)");

    // 뜯는 부분의 꼬리뼈
    carve(ctx, (c) =>
      spine(
        c,
        at("tail"),
        [
          [330, 480],
          [200, 500],
          [260, 690],
          [60, 700],
        ],
        26,
        9,
      ),
    );
    if (ticket.image) {
      // 사진 위에는 화석을 올리지 않는다.
      ctx.drawImage(fadedLayer(picture), 0, 0, TICKET_W, 372 + EXTRA);
    } else {
      carve(ctx, (c) =>
        spine(
          c,
          at("top"),
          [
            [320, 6],
            [60, 0],
            [-10, 230],
            [150, 350],
          ],
          28,
          17,
        ),
      );
      ctx.drawImage(picture, 8, 66 + EXTRA / 2, 284, (284 * 245) / 406);
    }

    stoneLetters(ctx, headline, serif.style.fontFamily, at("letters"), 368);
  },
};

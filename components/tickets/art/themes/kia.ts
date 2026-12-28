import { EXTRA, TICKET_H, TICKET_SCALE, TICKET_W, type Theme } from "./shared";

/** 큰 흔들림과 잔 거칠기를 겹친 부드러운 잡음 (-0.9 ~ 0.9) */
function noise(rand: () => number) {
  const table = Array.from({ length: 256 }, rand);
  const value = (x: number) => {
    const i = Math.floor(x);
    const f = x - i;
    const s = f * f * (3 - 2 * f);
    return table[i & 255] * (1 - s) + table[(i + 1) & 255] * s;
  };
  return (x: number) =>
    value(x) -
    0.5 +
    (value(x * 3.1 + 17) - 0.5) * 0.5 +
    (value(x * 9.7 + 41) - 0.5) * 0.3;
}

/**
 * 할퀸 홈 한 줄의 윤곽. 처음에 깊게 박히고 끝으로 갈수록 가늘어진다.
 * head는 가장 굵은 자리(0~1).
 */
function outline(
  rand: () => number,
  [x1, y1, x2, y2]: number[],
  width: number,
  bend: number,
  offset: number,
  head: number,
) {
  const length = Math.hypot(x2 - x1, y2 - y1);
  const [nx, ny] = [-(y2 - y1) / length, (x2 - x1) / length];
  const [wobble, left, right] = [noise(rand), noise(rand), noise(rand)];
  const steps = Math.ceil(length / 2);
  const middle: { x: number; y: number; half: number }[] = [];
  const sides: [number, number][][] = [[], []];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const profile =
      t < head
        ? Math.sin(((t / head) * Math.PI) / 2) ** 0.8
        : (1 - (t - head) / (1 - head)) ** 1.15;
    const off = offset + bend * 4 * t * (1 - t) + wobble(t * 5) * 2.2;
    const x = x1 + (x2 - x1) * t + nx * off;
    const y = y1 + (y2 - y1) * t + ny * off;
    const half = (width / 2) * profile;
    middle.push({ x, y, half });
    [left, right].forEach((rough, side) => {
      const sign = side ? -1 : 1;
      const edge =
        half * Math.max(0.1, 1 + rough((t * length) / 14) * 0.56) * sign;
      sides[side].push([x + nx * edge, y + ny * edge]);
    });
  }

  return { sides, middle, nx, ny };
}

function fillOutline(
  ctx: CanvasRenderingContext2D,
  [left, right]: [number, number][][],
) {
  ctx.beginPath();
  for (const [x, y] of [...left, ...[...right].reverse()]) ctx.lineTo(x, y);
  ctx.fill();
}

/** 할퀸 홈 한 줄을 마른 붓처럼 긋는다. 결이 갈라지고 잉크가 튄다. */
function groove(
  ctx: CanvasRenderingContext2D,
  rand: () => number,
  points: number[],
  width: number,
  bend: number,
  offset: number,
) {
  const { sides, middle, nx, ny } = outline(
    rand,
    points,
    width,
    bend,
    offset,
    0.14,
  );

  const ink = "#14090b";
  ctx.fillStyle = ink;
  fillOutline(ctx, sides);

  // 갈라진 붓 결. 몇 가닥은 빨간색으로 홈 안을 파낸다.
  const sway = noise(rand);
  const count = middle.length;
  for (let k = 0; k < 22; k++) {
    const side = (rand() - 0.5) * 2.6;
    const from = Math.floor(rand() * count * 0.5);
    const to = Math.min(
      count + 14,
      from + 20 + Math.floor(rand() * count * 0.8),
    );
    ctx.strokeStyle = k % 5 === 0 ? "rgba(234,0,41,0.9)" : ink;
    ctx.lineWidth = 0.4 + rand() * 1.4;
    ctx.beginPath();
    for (let i = from; i < to; i++) {
      // 끝을 넘어간 가닥은 같은 방향으로 더 뻗는다.
      const { x, y, half } = middle[Math.min(i, count - 1)];
      const over = Math.max(0, i - (count - 1)) * 2;
      const off = side * (half + 1.5) + sway(i / 9 + k) * 3;
      ctx.lineTo(x + nx * off + ny * over, y + ny * off - nx * over);
    }
    ctx.stroke();
  }

  // 박히는 쪽에 몰리는 잉크 방울
  for (let i = 0; i < 34; i++) {
    const { x, y, half } = middle[Math.floor(rand() * count * 0.6)];
    const off = (rand() - 0.5) * (half * 6 + 8);
    ctx.beginPath();
    ctx.arc(
      x + nx * off,
      y + ny * off,
      rand() ** 3 * 2.4 + 0.3,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
}

/**
 * 나란한 네 줄. 가운데 두 줄이 더 길고 굵다.
 * [시작 x, y, 끝 x, y, 굵기, 휜 정도, 줄 간격]
 */
function claw(
  ctx: CanvasRenderingContext2D,
  rand: () => number,
  [x1, y1, x2, y2, width, bend, gap]: number[],
) {
  const [dx, dy] = [x2 - x1, y2 - y1];
  [
    [0, 0.11, 0.66],
    [0, 0, 1.12],
    [0.04, 0.02, 1],
    [0.13, 0.14, 0.66],
  ].forEach(([late, short, scale], n) => {
    groove(
      ctx,
      rand,
      [x1 + dx * late, y1 + dy * late, x2 - dx * short, y2 - dy * short],
      width * scale,
      bend,
      (n - 1.5) * gap,
    );
  });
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

/**
 * 아래 가운데에 기울인 흰 글자. 길면 글자를 줄이고,
 * 따로 그린 글자에서 할퀸 틈 세 줄을 파내 바탕이 비치게 한다.
 */
function roar(
  ctx: CanvasRenderingContext2D,
  value: string,
  font: string,
  rand: () => number,
) {
  const height = 160;
  const layer = document.createElement("canvas");
  layer.width = TICKET_W * TICKET_SCALE;
  layer.height = height * TICKET_SCALE;
  const c = layer.getContext("2d")!;
  c.scale(TICKET_SCALE, TICKET_SCALE);
  c.font = `100px ${font}`;
  const size = Math.min(72, (100 * 252) / c.measureText(value).width);
  c.font = `${size}px ${font}`;
  const width = c.measureText(value).width;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.save();
  c.translate(TICKET_W / 2, height / 2);
  c.transform(1, -0.07, -0.14, 1, 0, 0);
  c.lineJoin = "round";
  c.lineWidth = 8;
  c.strokeStyle = "#14090b";
  c.strokeText(value, 0, 0);
  c.fillStyle = "#fff";
  c.fillText(value, 0, 0);
  c.restore();

  // 글자 오른쪽을 비스듬히 지나간다. 글자 크기에 맞춰 길이와 굵기를 정한다.
  c.globalCompositeOperation = "destination-out";
  const center = TICKET_W / 2 + width * 0.2;
  const middle = height / 2 - width * 0.014;
  for (const [n, scale] of [0.75, 1, 0.8].entries()) {
    const x = center + (n - 1) * size * 0.2;
    const reach = size * 0.68 * scale;
    const points = [x + reach, middle - reach, x - reach, middle + reach];
    const { sides } = outline(rand, points, size * 0.075 * scale, 4, 0, 0.3);
    fillOutline(c, sides);
  }

  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.55)";
  ctx.shadowBlur = 7 * TICKET_SCALE;
  ctx.shadowOffsetY = 4 * TICKET_SCALE;
  ctx.drawImage(layer, 0, 370 - 24 - height / 2, TICKET_W, height);
  ctx.restore();
}

/** 광주(KIA): 빨간 바탕에 호랑이가 할퀸 자국 */
export const kia: Theme = {
  nickname: "타이거즈",
  headline: "GWANGJU",
  ink: "#14090b",
  paper: "rgba(255,255,255,0.68)",
  accent: "#ea0029",
  line: "rgba(255,255,255,0.8)",
  dots: "rgba(255,255,255,0.6)",
  pale: false,
  headlineFont: (title) => `72px ${title}`,
  draw(ctx, { ticket, picture, headline, title, random }) {
    const base = ctx.createLinearGradient(0, 0, 0, TICKET_H);
    base.addColorStop(0, "#c40022");
    base.addColorStop(0.5, "#ea0029");
    base.addColorStop(1, "#7c0016");
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, TICKET_W, TICKET_H);

    const at = (name: string) => random(ticket.gameId + name);

    if (ticket.image) {
      ctx.drawImage(fadedLayer(picture), 0, 0, TICKET_W, 372 + EXTRA);
      // 얼굴을 피해 오른쪽 아래와 왼쪽 아래를 할퀸다.
      claw(ctx, at("a"), [322, 150, 200, 396, 14, 20, 21]);
      claw(ctx, at("b"), [52, 270, -20, 420, 10, -10, 15]);
    } else {
      claw(ctx, at("a"), [292, 20, 48, 350, 22, 30, 36]);
      ctx.drawImage(picture, 8, 66 + EXTRA / 2, 284, (284 * 245) / 406);
    }
    // 뜯는 부분까지 이어지는 자국
    claw(ctx, at("c"), [318, 462, 168, 706, 16, -18, 26]);

    roar(ctx, headline, title, at("letters"));
  },
};

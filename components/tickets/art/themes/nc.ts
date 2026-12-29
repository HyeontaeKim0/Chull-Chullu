import {
  EXTRA,
  TICKET_H,
  TICKET_SCALE,
  TICKET_W,
  PHOTO_LIFT,
  type Theme,
} from "./shared";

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

/** 빛 받는 자리가 번갈아 밝아지는 금박 색 */
function foil(ctx: CanvasRenderingContext2D) {
  const gold = ctx.createLinearGradient(20, 340, 280, 390);
  for (const [stop, color] of [
    [0, "#b8945f"],
    [0.3, "#f6e2bb"],
    [0.55, "#c39f6e"],
    [0.78, "#efd6a6"],
    [1, "#a9855a"],
  ] as const)
    gold.addColorStop(stop, color);
  return gold;
}

/**
 * 질주하는 글자: 기울여 올려 쓴 흰 글자에 금색 테두리를 두르고,
 * 가로로 베어 위쪽을 앞으로 민 뒤 뒤에 속도선을 붙인다. 길면 글자를 줄인다.
 */
function dashLetters(
  ctx: CanvasRenderingContext2D,
  value: string,
  family: string,
  y: number,
) {
  const height = 140;
  const base = 88; // 글자 그림 안에서 글자 밑선
  const canvas = () => {
    const layer = document.createElement("canvas");
    layer.width = TICKET_W * TICKET_SCALE;
    layer.height = height * TICKET_SCALE;
    const c = layer.getContext("2d")!;
    c.scale(TICKET_SCALE, TICKET_SCALE);
    return [layer, c] as const;
  };
  const lean = (c: CanvasRenderingContext2D) => {
    c.translate(TICKET_W / 2 + 6, base);
    c.rotate(-0.075);
    c.transform(1, 0, -0.3, 1, 0, 0);
  };

  const [whole, w] = canvas();
  lean(w);
  w.font = `100px ${family}`;
  const size = Math.min(56, (100 * 252) / w.measureText(value).width);
  w.font = `${size}px ${family}`;
  const width = w.measureText(value).width;
  w.textAlign = "center";
  w.lineJoin = "round";
  w.lineWidth = 6;
  w.strokeStyle = foil(w);
  w.strokeText(value, 0, 0);
  w.fillStyle = "#fff";
  w.fillText(value, 0, 0);

  // 글자 기울기를 따라 틈만큼 비우고, 위쪽 조각을 앞으로 민다.
  const [layer, c] = canvas();
  const cut = -size * 0.36; // 밑선에서 잰 높이
  const gap = 1.3;
  for (const [from, to, push] of [
    [-height, cut - gap / 2, 4.5],
    [cut + gap / 2, height, 0],
  ]) {
    c.save();
    c.translate(TICKET_W / 2 + 6, base);
    c.rotate(-0.075);
    c.beginPath();
    c.rect(-TICKET_W, from, TICKET_W * 2, to - from);
    c.clip();
    // 자르는 선을 정한 뒤 좌표를 되돌리고, 기울기 방향으로 민다.
    c.setTransform(
      1,
      0,
      0,
      1,
      Math.cos(0.075) * push * TICKET_SCALE,
      -Math.sin(0.075) * push * TICKET_SCALE,
    );
    c.drawImage(whole, 0, 0);
    c.restore();
  }

  c.setTransform(TICKET_SCALE, 0, 0, TICKET_SCALE, 0, 0);
  lean(c);
  c.fillStyle = "#c9a57c";
  for (const [back, dy, long, thick] of [
    [6, -0.62, 13, 2.6],
    [8, -0.36, 16, 3.2],
    [4, -0.1, 10, 2.2],
  ])
    c.fillRect(-width / 2 - back - long, dy * size, long, thick);

  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.65)";
  ctx.shadowBlur = 5 * TICKET_SCALE;
  ctx.shadowOffsetY = 3 * TICKET_SCALE;
  ctx.drawImage(layer, 0, y - base, TICKET_W, height);
  ctx.restore();
}

/** 사진: 위로 올려 채운다. 아래 끝은 그릴 때 물결 모양으로 자른다. */
function photoLayer(photo: HTMLImageElement) {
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
    -PHOTO_LIFT,
    TICKET_W,
    height,
  );
  return layer;
}

/** 지층처럼 물결치는 사진 끝. down만큼 내려 그린다. */
function wave(ctx: CanvasRenderingContext2D, down: number) {
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(TICKET_W, 0);
  for (let x = TICKET_W; x >= 0; x -= 4)
    ctx.lineTo(x, 320 - (x - 150) * 0.09 + Math.sin(x / 44) * 7 + down);
  ctx.closePath();
}

/** 창원(NC): 남색 지층에 새긴 화석 */
export const nc: Theme = {
  nickname: "다이노스",
  headline: "CHANGWON",
  ink: "#0a1c40",
  paper: "rgba(255,255,255,0.92)",
  accent: "#315288",
  line: "rgba(232,204,156,0.85)",
  dots: "rgba(232,204,156,0.65)",
  pale: false,
  headlineFont: (title) => `56px ${title}`,
  draw(ctx, { ticket, picture, headline, title, random }) {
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
    // 상자 둘레에서 지층이 보이도록 아래만 한 번 더 진하게 긋는다.
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 388, TICKET_W, TICKET_H);
    ctx.clip();
    strata(ctx, at("strata"));
    strata(ctx, at("strata"));
    ctx.restore();

    if (ticket.image) {
      // 모래빛 지층 두 겹을 깔고 그 위에 사진을 물결 모양으로 올린다.
      for (const [down, color] of [
        [20, "rgba(201,165,124,0.45)"],
        [15, "#14294f"],
        [11, "#c9a57c"],
        [4, "#fff"],
      ] as const) {
        ctx.fillStyle = color;
        wave(ctx, down);
        ctx.fill();
      }
      // 사진 위에는 화석을 올리지 않는다.
      ctx.save();
      wave(ctx, 0);
      ctx.clip();
      ctx.drawImage(photoLayer(picture), 0, 0, TICKET_W, 372 + EXTRA);
      ctx.restore();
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

    dashLetters(ctx, headline, title, 368);
  },
};

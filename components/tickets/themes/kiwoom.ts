import { Gasoek_One } from "next/font/google";
import { EXTRA, TICKET_H, TICKET_SCALE, TICKET_W, type Theme } from "./shared";

// 큰 글자에만 쓰는 굵은 제목 글꼴. 한글 조각은 쓰는 글자만 그때 받는다.
const posterFont = Gasoek_One({ weight: "400", preload: false });

/** 거친 붓 터치 한 번: 가는 획을 겹치고 끝에 물감을 튀긴다. */
function stroke(
  ctx: CanvasRenderingContext2D,
  rand: () => number,
  [x, y, length, width, angle]: number[],
  color: string,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.strokeStyle = ctx.fillStyle = color;
  ctx.lineCap = "butt";
  for (let i = -width / 2; i < width / 2; i += 1.4) {
    // 가운데일수록 길고 진하다.
    const middle = 1 - Math.abs(i) / (width / 2);
    const from = rand() * length * 0.25 * (1.2 - middle);
    const to = length * (0.55 + 0.45 * middle) - rand() * length * 0.2;
    ctx.globalAlpha = 0.25 + middle * 0.6 * rand() + 0.15;
    ctx.lineWidth = 0.8 + rand() * 2.6;
    ctx.beginPath();
    ctx.moveTo(from, i + rand() * 2);
    ctx.lineTo(to, i + rand() * 5 - 2);
    ctx.stroke();
  }
  for (let i = 0; i < 70; i++) {
    ctx.globalAlpha = 0.3 + rand() * 0.6;
    ctx.beginPath();
    ctx.arc(
      length * (0.5 + rand() * 0.65),
      (rand() - 0.5) * width * 1.8,
      rand() * rand() * 2.6,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
  ctx.restore();
}

/** 마스크용 획: 속은 꽉 차고 양 끝과 위아래만 갈라진다. */
function solid(
  ctx: CanvasRenderingContext2D,
  rand: () => number,
  [x, y, length, width, angle]: number[],
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.strokeStyle = "#000";
  for (let i = -width / 2; i < width / 2; i += 1.3) {
    const edge = Math.abs(i) / (width / 2); // 0 가운데, 1 가장자리
    const from = rand() * rand() * 46 + edge * edge * 26;
    const to = length - rand() * rand() * 80 - edge * edge * 30;
    ctx.globalAlpha = edge > 0.75 ? 0.35 + rand() * 0.5 : 1;
    ctx.lineWidth = edge > 0.75 ? 0.6 + rand() * 1.4 : 2.2;
    ctx.beginPath();
    ctx.moveTo(from, i);
    ctx.lineTo(to, i + rand() * 2 - 1);
    ctx.stroke();
  }
  ctx.restore();
}

/** 사진: 붓으로 칠한 자리에만 드러난다. */
function brushedLayer(photo: HTMLImageElement, rand: () => number) {
  const height = 372 + EXTRA;
  const canvas = () => {
    const layer = document.createElement("canvas");
    layer.width = TICKET_W * TICKET_SCALE;
    layer.height = height * TICKET_SCALE;
    const ctx = layer.getContext("2d")!;
    ctx.scale(TICKET_SCALE, TICKET_SCALE);
    return [layer, ctx] as const;
  };

  // 붓 모양: 비스듬한 획을 겹겹이 칠한다.
  const [mask, brush] = canvas();
  for (let i = 0; i < 9; i++) {
    const y = 74 + i * 33;
    const tilt = -0.2 + rand() * 0.08;
    const long = 236 + rand() * 40;
    // 왼쪽과 오른쪽에서 번갈아 긋는다.
    const line =
      i % 2
        ? [TICKET_W - 18 - rand() * 30, y - 14, long, 62, Math.PI + tilt]
        : [18 + rand() * 30, y + 14, long, 62, tilt];
    solid(brush, rand, line);
  }

  // 머리가 위쪽 붓 끝에 잘리지 않게 사진을 내려 그린다.
  const drop = 34;
  const blend = 30;
  const s = Math.max(TICKET_W / photo.width, (height - drop) / photo.height);
  const sw = TICKET_W / s;
  const sh = (height - drop) / s;
  const sx = (photo.width - sw) / 2;
  const sy = (photo.height - sh) / 2;

  // 내려서 빈 위쪽은 사진 맨 위 줄의 색으로 잇는다. 16칸으로 줄였다 늘려 뭉갠다.
  const strip = document.createElement("canvas");
  strip.width = 16;
  strip.height = 1;
  strip.getContext("2d")!.drawImage(photo, sx, sy, sw, sh * 0.04, 0, 0, 16, 1);

  // 사진의 위 끝은 그 색 속으로 서서히 스며들게 한다.
  const [sharp, top] = canvas();
  top.drawImage(photo, sx, sy, sw, sh, 0, drop, TICKET_W, height - drop);
  top.globalCompositeOperation = "destination-out";
  const fade = top.createLinearGradient(0, drop, 0, drop + blend);
  fade.addColorStop(0, "#000");
  fade.addColorStop(1, "rgba(0,0,0,0)");
  top.fillStyle = fade;
  top.fillRect(0, drop, TICKET_W, blend);

  const [layer, ctx] = canvas();
  ctx.drawImage(strip, 0, 0, TICKET_W, drop + blend);
  ctx.drawImage(sharp, 0, 0, TICKET_W, height);
  ctx.globalCompositeOperation = "destination-in";
  ctx.drawImage(mask, 0, 0, TICKET_W, height);
  return layer;
}

/**
 * 포스터 제목처럼 쌓은 글자: 기울여 쓰고 획을 비스듬히 벤 뒤 속도선을 붙인다.
 * 띄어쓰기가 있으면 마지막 낱말을 아랫줄에 크게 쓴다.
 */
function lettering(ctx: CanvasRenderingContext2D, value: string) {
  const height = 190;
  const base = 164; // 아랫줄 글자의 바닥
  const layer = document.createElement("canvas");
  layer.width = TICKET_W * TICKET_SCALE;
  layer.height = height * TICKET_SCALE;
  const g = layer.getContext("2d")!;
  g.scale(TICKET_SCALE, TICKET_SCALE);
  g.fillStyle = "#f6e7c8";
  g.textAlign = "center";

  const line = (text: string, size: number, y: number, max: number) => {
    g.save();
    g.font = `${size}px ${posterFont.style.fontFamily}`;
    const wide = g.measureText(text).width;
    const fit = Math.min(1, max / wide);
    g.translate(TICKET_W / 2, y);
    g.transform(1, -0.05, -0.14, 1, 0, 0);
    g.scale(fit, fit);
    g.fillText(text, 0, 0);
    g.restore();
    return { width: wide * fit, size: size * fit };
  };

  const space = value.lastIndexOf(" ");
  const main = line(value.slice(space + 1), 74, base, 248);
  if (space > 0) {
    line(value.slice(0, space), 40, base - main.size - 8, 210);
  }

  // 아랫줄을 비스듬히 벤다.
  const left = TICKET_W / 2 - main.width / 2;
  const unit = main.size / 74;
  g.globalCompositeOperation = "destination-out";
  g.lineWidth = 2.2;
  for (const [from, y1, to, y2] of [
    [0, -8, 0.34, -34],
    [0.48, 5, 0.66, -15],
    [0.74, -16, 1.02, -34],
  ]) {
    g.beginPath();
    g.moveTo(left + main.width * from, base + y1 * unit);
    g.lineTo(left + main.width * to, base + y2 * unit);
    g.stroke();
  }

  // 속도선
  g.globalCompositeOperation = "source-over";
  for (const [x, y, long] of [
    [left - 22, -34, 24],
    [left - 16, -22, 18],
    [left + main.width - 26, 10, 36],
  ]) {
    g.beginPath();
    g.moveTo(x, base + y * unit);
    g.lineTo(x + long, base + y * unit - 5);
    g.lineTo(x + long - 3, base + y * unit - 1);
    g.fill();
  }

  ctx.save();
  ctx.shadowColor = "rgba(20,0,6,0.85)";
  ctx.shadowBlur = 8 * TICKET_SCALE;
  ctx.shadowOffsetY = 4 * TICKET_SCALE;
  ctx.drawImage(layer, 0, 368 - base, TICKET_W, height);
  ctx.restore();
}

/** 고척(키움): 자줏빛 바탕의 거친 붓 터치와 포스터 제목 글자 */
export const kiwoom: Theme = {
  nickname: "히어로즈",
  headline: "영웅",
  ink: "#3a0616",
  paper: "rgba(255,249,238,0.88)",
  accent: "#b38a3a",
  line: "rgba(243,220,158,0.85)",
  dots: "rgba(243,220,158,0.7)",
  pale: false,
  headlineFont: () => `74px ${posterFont.style.fontFamily}`,
  draw(ctx, { ticket, picture, headline, rand }) {
    const base = ctx.createLinearGradient(0, 0, 0, TICKET_H);
    base.addColorStop(0, "#4a0417");
    base.addColorStop(0.35, "#920b30");
    base.addColorStop(1, "#33030f");
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, TICKET_W, TICKET_H);

    // 사진 뒤를 가로지르는 붓 터치
    stroke(ctx, rand, [-50, 190, 270, 70, -0.22], "#c01440");
    stroke(ctx, rand, [350, 150, 260, 58, Math.PI - 0.3], "#1c0208");
    stroke(ctx, rand, [-40, 300, 250, 46, 0.12], "#1c0208");
    stroke(ctx, rand, [345, 300, 280, 80, Math.PI + 0.2], "#c01440");
    stroke(ctx, rand, [-30, 700, 260, 60, -0.3], "#c01440");

    if (ticket.image) {
      ctx.drawImage(brushedLayer(picture, rand), 0, 0, TICKET_W, 372 + EXTRA);
    } else {
      ctx.drawImage(picture, 8, 76 + EXTRA / 2, 284, (284 * 245) / 406);
    }

    // 큰 글자 밑을 받치는 어두운 터치
    stroke(ctx, rand, [-30, 336, 330, 62, -0.07], "#1c0208");
    stroke(ctx, rand, [60, 381, 250, 14, -0.1], "#e0b866");
    lettering(ctx, headline);
  },
};

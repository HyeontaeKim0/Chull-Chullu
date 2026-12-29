import { East_Sea_Dokdo } from "next/font/google";
import {
  EXTRA,
  TICKET_H,
  TICKET_SCALE,
  TICKET_W,
  PHOTO_LIFT,
  type Theme,
} from "./shared";

// 큰 글자에만 쓰는 붓글씨. 한글 조각은 쓰는 글자만 그때 받는다.
const brushFont = East_Sea_Dokdo({ weight: "400", preload: false });

/** 마른 붓 자국: 굵기가 다른 가는 선을 여러 번 긋는다. */
function brush(
  ctx: CanvasRenderingContext2D,
  rand: () => number,
  [x, y, length, width]: number[],
  color: string,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.42);
  ctx.strokeStyle = color;
  ctx.lineCap = "round";
  for (let i = 0; i < width; i += 1.6) {
    const from = rand() * length * 0.18;
    const to = length - rand() * length * 0.3;
    ctx.globalAlpha = 0.35 + rand() * 0.65;
    ctx.lineWidth = 0.6 + rand() * 2.2;
    ctx.beginPath();
    ctx.moveTo(from, i);
    ctx.quadraticCurveTo(length / 2, i - 8 + rand() * 6, to, i + rand() * 4);
    ctx.stroke();
  }
  ctx.restore();
}

/** 사진: 위쪽을 꽉 채우고 아래 끝은 붓으로 찢은 것처럼 자른다. */
function photoLayer(photo: HTMLImageElement, rand: () => number) {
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

  ctx.globalCompositeOperation = "destination-in";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(TICKET_W, 0);
  for (let x = TICKET_W; x >= 0; x -= 6) {
    ctx.lineTo(
      x,
      332 + EXTRA - PHOTO_LIFT + (TICKET_W - x) * 0.09 + rand() * 13,
    );
  }
  ctx.closePath();
  ctx.fill();
  return layer;
}

/**
 * 큰 글자: 붓글씨를 기울여 쓰고, 마른 붓처럼 비스듬한 결을 긁어낸다.
 * 긁은 자리는 뒤의 그림이 비친다.
 */
function headlineLayer(value: string, rand: () => number) {
  const height = 160;
  const layer = document.createElement("canvas");
  layer.width = TICKET_W * TICKET_SCALE;
  layer.height = height * TICKET_SCALE;
  const ctx = layer.getContext("2d")!;
  ctx.scale(TICKET_SCALE, TICKET_SCALE);

  const base = 118;
  ctx.font = `150px ${brushFont.style.fontFamily}`;
  ctx.fillStyle = "#fff";
  const box = ctx.measureText(value);
  const width = Math.min(box.width, 244);
  const top = base - box.actualBoundingBoxAscent;
  const tall = box.actualBoundingBoxAscent + box.actualBoundingBoxDescent;
  ctx.setTransform(
    TICKET_SCALE,
    0,
    -0.18 * TICKET_SCALE,
    TICKET_SCALE,
    34 * TICKET_SCALE,
    0,
  );
  ctx.fillText(value, 16, base, 244);

  ctx.setTransform(TICKET_SCALE, 0, 0, TICKET_SCALE, 0, 0);
  ctx.globalCompositeOperation = "destination-out";
  const scratch = (x: number, y: number, length: number, size: number) => {
    ctx.lineWidth = size;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + length, y - length * 0.3);
    ctx.stroke();
  };
  // 긴 결 몇 가닥
  for (let i = 0; i < 30; i++) {
    scratch(
      rand() * width - 20,
      top + tall * (0.2 + rand() * 0.8),
      30 + rand() * 70,
      0.4 + rand() * 0.8,
    );
  }
  // 글자 위아래 끝에 몰린 짧은 결
  for (let i = 0; i < 110; i++) {
    const y =
      rand() < 0.6
        ? top + tall * (0.76 + rand() * 0.3)
        : top + tall * rand() * 0.18;
    scratch(rand() * (width + 30), y, 6 + rand() * 20, 0.5 + rand() * 1.3);
  }
  return layer;
}

/** 대구: 파란 바탕의 붓 자국과 붓글씨 */
export const samsung: Theme = {
  nickname: "라이온즈",
  headline: "DAEGU",
  ink: "#0b1f3f",
  paper: "rgba(252,251,247,0.68)",
  accent: "#074ca1",
  line: "rgba(255,255,255,0.9)",
  dots: "rgba(255,255,255,0.75)",
  pale: false,
  headlineFont: () => `150px ${brushFont.style.fontFamily}`,
  draw(ctx, { ticket, picture, headline, color, rand, random }) {
    // 바탕: 파랑 그라데이션 위의 붓 자국
    const sky = ctx.createLinearGradient(0, 0, TICKET_W, TICKET_H);
    sky.addColorStop(0, "#1668c4");
    sky.addColorStop(0.45, color);
    sky.addColorStop(1, "#052457");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, TICKET_W, TICKET_H);
    brush(ctx, rand, [-40, 150, 300, 46], "rgba(255,255,255,0.55)");
    brush(ctx, rand, [70, 300, 320, 60], "rgba(150,205,255,0.5)");
    brush(ctx, rand, [-60, 470 + EXTRA, 300, 40], "rgba(255,255,255,0.4)");
    brush(ctx, rand, [120, 680 + EXTRA, 280, 52], "rgba(150,205,255,0.4)");

    if (ticket.image) {
      ctx.drawImage(photoLayer(picture, rand), 0, 0, TICKET_W, 372 + EXTRA);
      brush(
        ctx,
        rand,
        [-30, 392 + EXTRA - PHOTO_LIFT, 250, 26],
        "rgba(255,255,255,0.8)",
      );
      brush(ctx, rand, [110, 372 + EXTRA - PHOTO_LIFT, 240, 22], color);
    } else {
      ctx.drawImage(picture, 8, 76 + EXTRA / 2, 284, (284 * 245) / 406);
    }

    // 크게 기울여 쓴 글자: 직접 적은 것이 없으면 도시 이름
    ctx.save();
    ctx.translate(4, 303 + EXTRA);
    ctx.rotate(-0.1);
    // 밝은 사진 위에서도 읽히게 옅은 그림자를 깐다.
    ctx.shadowColor = "rgba(11,31,63,0.65)";
    ctx.shadowBlur = 8 * TICKET_SCALE;
    ctx.shadowOffsetY = 3 * TICKET_SCALE;
    ctx.drawImage(
      headlineLayer(headline, random(ticket.gameId + headline)),
      0,
      -118,
      TICKET_W,
      160,
    );
    ctx.restore();
  },
};

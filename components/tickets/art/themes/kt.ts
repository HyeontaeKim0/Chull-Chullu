import { Do_Hyeon } from "next/font/google";
import { EXTRA, TICKET_H, TICKET_W, PHOTO_LIFT, type Theme } from "./shared";

// 큰 글자에만 쓰는 글꼴. 한글 조각은 쓰는 글자만 그때 받는다.
const posterFont = Do_Hyeon({ weight: "400", preload: false });

/** 사진 아래 끝: 번개처럼 한 번 꺾이는 사선 */
const EDGE = [
  [0, 342],
  [182, 300],
  [164, 326],
  [TICKET_W, 288],
];

/** 사진: 위로 올려 채우고 아래 끝을 번개 모양으로 자른다. */
function cutPhoto(ctx: CanvasRenderingContext2D, photo: HTMLImageElement) {
  const height = 372 + EXTRA;
  const s = Math.max(TICKET_W / photo.width, height / photo.height);
  const sw = TICKET_W / s;
  const sh = height / s;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(TICKET_W, 0);
  for (const [x, y] of [...EDGE].reverse()) ctx.lineTo(x, y);
  ctx.clip();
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
  ctx.restore();

  // 잘린 자리를 따라가는 흰 선과 빨간 선
  for (const [down, thick, color] of [
    [1, 3, "#fff"],
    [8, 9, "#e60012"],
  ] as const) {
    ctx.strokeStyle = color;
    ctx.lineWidth = thick;
    ctx.beginPath();
    for (const [x, y] of EDGE) ctx.lineTo(x, y + down);
    ctx.stroke();
  }
}

/** 아래 가운데에 속이 빈 흰 글자, 어긋난 빨간 그림자. 길면 글자를 줄인다. */
function outlined(ctx: CanvasRenderingContext2D, value: string) {
  ctx.save();
  const family = posterFont.style.fontFamily;
  let size = 96;
  ctx.font = `${size}px ${family}`;
  size = Math.min(size, (size * 206) / ctx.measureText(value).width);
  ctx.font = `${size}px ${family}`;
  ctx.textAlign = "center";
  ctx.lineJoin = "round";
  ctx.fillStyle = "#e60012";
  ctx.fillText(value, TICKET_W / 2 + 5, 377);
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#fff";
  ctx.strokeText(value, TICKET_W / 2, 372);
  ctx.restore();
}

/** 수원(KT): 검정에서 빨강으로 번지는 바탕 */
export const kt: Theme = {
  nickname: "위즈",
  headline: "SUWON",
  ink: "#111113",
  paper: "rgba(255,255,255,0.92)",
  accent: "#e60012",
  line: "rgba(255,255,255,0.7)",
  dots: "rgba(255,255,255,0.55)",
  pale: false,
  headlineFont: () => `96px ${posterFont.style.fontFamily}`,
  draw(ctx, { ticket, picture, headline }) {
    // 검정이 더 많고, 오른쪽 아래로 갈수록 빨강이 번진다.
    const base = ctx.createLinearGradient(0, 0, TICKET_W, TICKET_H);
    base.addColorStop(0, "#050506");
    base.addColorStop(0.5, "#0d0a0c");
    base.addColorStop(0.72, "#4a0a10");
    base.addColorStop(1, "#c20f1e");
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, TICKET_W, TICKET_H);

    if (ticket.image) {
      cutPhoto(ctx, picture);
    } else {
      ctx.drawImage(picture, 8, 76 + EXTRA / 2, 284, (284 * 245) / 406);
    }
    outlined(ctx, headline);
  },
};

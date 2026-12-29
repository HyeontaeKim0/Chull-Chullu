import { Do_Hyeon } from "next/font/google";
import {
  EXTRA,
  TICKET_H,
  TICKET_SCALE,
  TICKET_W,
  PHOTO_LIFT,
  type Theme,
} from "./shared";

// 큰 글자에만 쓰는 글꼴. 한글 조각은 쓰는 글자만 그때 받는다.
const posterFont = Do_Hyeon({ weight: "400", preload: false });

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
    -PHOTO_LIFT,
    TICKET_W,
    height,
  );

  // 아래만 흐려 정보 상자 뒤에서 직선으로 끊기지 않게 한다.
  ctx.globalCompositeOperation = "destination-in";
  const fade = ctx.createLinearGradient(0, 0, 0, height);
  fade.addColorStop(0.58, "#000");
  fade.addColorStop((height - PHOTO_LIFT) / height, "rgba(0,0,0,0)");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, TICKET_W, height);
  return layer;
}

/** 아래 가운데에 속이 빈 흰 글자, 어긋난 빨간 그림자. 길면 글자를 줄인다. */
function outlined(ctx: CanvasRenderingContext2D, value: string) {
  ctx.save();
  const family = posterFont.style.fontFamily;
  let size = 96;
  ctx.font = `${size}px ${family}`;
  size = Math.min(size, (size * 262) / ctx.measureText(value).width);
  ctx.font = `${size}px ${family}`;
  ctx.textAlign = "center";
  ctx.lineJoin = "round";
  ctx.fillStyle = "#e60012";
  ctx.fillText(value, TICKET_W / 2 + 5, 373);
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#fff";
  ctx.strokeText(value, TICKET_W / 2, 368);
  ctx.restore();
}

/** 수원(KT): 검정에서 빨강으로 번지는 바탕 */
export const kt: Theme = {
  nickname: "위즈",
  headline: "SUWON",
  ink: "#111113",
  paper: "rgba(255,255,255,0.68)",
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
      ctx.drawImage(fadedLayer(picture), 0, 0, TICKET_W, 372 + EXTRA);
    } else {
      ctx.drawImage(picture, 8, 76 + EXTRA / 2, 284, (284 * 245) / 406);
    }
    outlined(ctx, headline);
  },
};

import { Graduate } from "next/font/google";
import {
  EXTRA,
  TICKET_H,
  TICKET_SCALE,
  TICKET_W,
  PHOTO_LIFT,
  type Theme,
} from "./shared";

// 큰 영문 글자에 쓰는 유니폼풍 각진 글꼴. 한글은 제목 글꼴로 나온다.
const jerseyFont = Graduate({
  weight: "400",
  preload: false,
  adjustFontFallback: false,
});
const jersey = (title: string) => `${jerseyFont.style.fontFamily}, ${title}`;

/** 왼쪽 아래에서 오른쪽 위로 올라가는 평행 띠. y는 왼쪽 끝 기준 높이 */
function band(
  ctx: CanvasRenderingContext2D,
  y: number,
  thick: number,
  color: string,
) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-10, y + 150);
  ctx.lineTo(TICKET_W + 10, y - 30);
  ctx.lineTo(TICKET_W + 10, y - 30 + thick);
  ctx.lineTo(-10, y + 150 + thick);
  ctx.fill();
}

/** 사진: 위로 올려 채우고 아래 끝은 바탕에 스며들게 한다. */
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
  ctx.globalCompositeOperation = "destination-in";
  const fade = ctx.createLinearGradient(0, 0, 0, height);
  fade.addColorStop(0.68, "#000");
  fade.addColorStop((height - PHOTO_LIFT) / height, "rgba(0,0,0,0)");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, TICKET_W, height);
  return layer;
}

/** 아래 가운데에 기울인 흰 글자. 길면 글자를 줄인다. */
function roar(ctx: CanvasRenderingContext2D, value: string, font: string) {
  ctx.save();
  ctx.font = `100px ${font}`;
  const size = Math.min(72, (100 * 252) / ctx.measureText(value).width);
  ctx.font = `${size}px ${font}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.translate(TICKET_W / 2, 346);
  ctx.transform(1, -0.07, -0.14, 1, 0, 0);
  ctx.lineJoin = "round";
  ctx.lineWidth = 8;
  ctx.strokeStyle = "#14090b";
  ctx.shadowColor = "rgba(0,0,0,0.55)";
  ctx.shadowBlur = 7 * TICKET_SCALE;
  ctx.shadowOffsetY = 4 * TICKET_SCALE;
  ctx.strokeText(value, 0, 0);
  ctx.shadowColor = "transparent";
  ctx.fillStyle = "#fff";
  ctx.fillText(value, 0, 0);
  ctx.restore();
}

/** 광주(KIA): 빨간 바탕에 검정·흰색 사선 띠 */
export const kia: Theme = {
  nickname: "타이거즈",
  headline: "GWANGJU",
  ink: "#14090b",
  paper: "rgba(255,255,255,0.92)",
  accent: "#ea0029",
  line: "rgba(255,255,255,0.8)",
  dots: "rgba(255,255,255,0.6)",
  pale: false,
  headlineFont: (title) => `72px ${jersey(title)}`,
  draw(ctx, { ticket, picture, headline, title }) {
    const base = ctx.createLinearGradient(0, 0, 0, TICKET_H);
    base.addColorStop(0, "#c40022");
    base.addColorStop(0.5, "#ea0029");
    base.addColorStop(1, "#7c0016");
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, TICKET_W, TICKET_H);

    band(ctx, 300, 74, "#14090b");
    band(ctx, 386, 5, "#fff");
    band(ctx, 402, 20, "#14090b");
    band(ctx, 590, 110, "#14090b");
    band(ctx, 712, 6, "#fff");

    if (ticket.image) {
      ctx.drawImage(fadedLayer(picture), 0, 0, TICKET_W, 372 + EXTRA);
    } else {
      ctx.drawImage(picture, 8, 66 + EXTRA / 2, 284, (284 * 245) / 406);
    }

    roar(ctx, headline, jersey(title));
  },
};

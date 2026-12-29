import { Noto_Sans_KR } from "next/font/google";
import {
  EXTRA,
  TICKET_H,
  TICKET_SCALE,
  TICKET_W,
  PHOTO_LIFT,
  type Theme,
} from "./shared";

// 큰 글자에만 쓰는 아주 굵은 고딕. 한글 조각은 쓰는 글자만 그때 받는다.
const speedFont = Noto_Sans_KR({ weight: "900", preload: false });

/** 여러 방향으로 겹친 각진 면. 한 점으로 모이지 않게 엇갈려 놓는다. */
function facets(ctx: CanvasRenderingContext2D) {
  const base = ctx.createLinearGradient(0, 0, TICKET_W, TICKET_H);
  base.addColorStop(0, "#8e0014");
  base.addColorStop(0.45, "#d70a1e");
  base.addColorStop(1, "#b80018");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, TICKET_W, TICKET_H);

  for (const [color, points] of [
    ["rgba(45,0,6,0.7)", [0, 0, 190, 0, 60, 250, 0, 290]],
    ["rgba(255,110,105,0.6)", [300, 20, 300, 170, 40, 330, 0, 250]],
    ["rgba(45,0,6,0.6)", [300, 150, 300, 330, 130, 250]],
    ["rgba(255,145,130,0.45)", [120, 0, 250, 0, 180, 190]],
    ["rgba(45,0,6,0.7)", [0, 420, 300, 540, 300, 600, 0, 560]],
    ["rgba(255,110,105,0.6)", [0, 640, 230, 500, 300, 720, 80, 720]],
  ] as const) {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < points.length; i += 2) {
      ctx.lineTo(points[i], points[i + 1]);
    }
    ctx.fill();
  }
}

/** 사진: 위쪽을 꽉 채우고 아래는 비스듬히 각지게 자른다. */
function cutPhoto(ctx: CanvasRenderingContext2D, photo: HTMLImageElement) {
  const height = 372 + EXTRA;
  const s = Math.max(TICKET_W / photo.width, height / photo.height);
  const sw = TICKET_W / s;
  const sh = height / s;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(TICKET_W, 0);
  ctx.lineTo(TICKET_W, 322);
  ctx.lineTo(176, height - PHOTO_LIFT);
  ctx.lineTo(0, 352);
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

  // 잘린 자리를 따라가는 흰 선
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, 352);
  ctx.lineTo(176, height - PHOTO_LIFT);
  ctx.lineTo(TICKET_W, 322);
  ctx.stroke();
}

/** 오른쪽 위 하늘을 가로지르는 별똥별. 끝으로 갈수록 가늘고 옅어지는 꼬리. */
function meteor(ctx: CanvasRenderingContext2D) {
  const [x, y, tailX, tailY] = [214, 84, 296, 20];
  ctx.save();
  const tail = ctx.createLinearGradient(x, y, tailX, tailY);
  tail.addColorStop(0, "#fff");
  tail.addColorStop(0.35, "rgba(255,214,120,0.8)");
  tail.addColorStop(1, "rgba(255,214,120,0)");
  ctx.fillStyle = tail;
  ctx.beginPath();
  ctx.moveTo(x - 2, y - 2.5);
  ctx.lineTo(tailX, tailY);
  ctx.lineTo(x + 2.5, y + 2);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.shadowColor = "#ffd678";
  ctx.shadowBlur = 8 * TICKET_SCALE;
  ctx.beginPath();
  ctx.arc(x, y, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * 앞으로 달리는 듯한 글자: 좁게 기울여 쓰고 옆면을 회색으로 두껍게 한다.
 * 띄어쓰기가 있으면 첫 낱말을 크게, 나머지를 아랫줄에 작게 쓴다.
 */
function speed(ctx: CanvasRenderingContext2D, value: string) {
  const family = speedFont.style.fontFamily;
  const line = (text: string, size: number, y: number) => {
    ctx.save();
    ctx.font = `900 ${size}px ${family}`;
    const fit = Math.min(1, 268 / (ctx.measureText(text).width * 0.86));
    ctx.translate(TICKET_W / 2, y);
    ctx.rotate(-0.07);
    ctx.transform(1, 0, -0.22, 1, 0, 0);
    ctx.scale(0.86 * fit, fit);
    ctx.textAlign = "center";
    ctx.shadowColor = "rgba(60,0,8,0.7)";
    ctx.shadowBlur = 9 * TICKET_SCALE;
    ctx.shadowOffsetY = 4 * TICKET_SCALE;
    ctx.fillStyle = "#c9c9cf";
    ctx.fillText(text, 2.5, 3);
    ctx.shadowColor = "transparent";
    ctx.fillStyle = "#fff";
    ctx.fillText(text, 0, 0);
    ctx.restore();
  };

  const space = value.indexOf(" ");
  const two = space > 0;
  line(two ? value.slice(0, space) : value, two ? 62 : 66, two ? 338 : 362);

  // 글자 밑을 긋는 끝이 뾰족한 선
  const y = two ? 350 : 376;
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.moveTo(20, y + 9);
  ctx.lineTo(280, y - 11);
  ctx.lineTo(272, y - 6);
  ctx.fill();

  if (two) line(value.slice(space + 1), 32, 380);
}

/** 인천(SSG): 빨간 각진 면과 달리는 듯한 흰 글자 */
export const ssg: Theme = {
  nickname: "랜더스",
  headline: "INCHEON",
  ink: "#161616",
  paper: "rgba(255,255,255,0.68)",
  accent: "#ce0e2d",
  line: "rgba(255,255,255,0.85)",
  dots: "rgba(255,255,255,0.65)",
  pale: false,
  headlineFont: () => `900 66px ${speedFont.style.fontFamily}`,
  draw(ctx, { ticket, picture, headline }) {
    facets(ctx);
    if (ticket.image) cutPhoto(ctx, picture);
    else ctx.drawImage(picture, 8, 66 + EXTRA / 2, 284, (284 * 245) / 406);
    meteor(ctx);
    speed(ctx, headline);
  },
};

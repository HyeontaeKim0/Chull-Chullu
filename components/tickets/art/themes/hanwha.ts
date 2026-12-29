import {
  EXTRA,
  PHOTO_LIFT,
  TICKET_H,
  TICKET_SCALE,
  TICKET_W,
  type Theme,
} from "./shared";

const ORANGE = "#fc4e00";
const BLACK = "#120d0b";

/**
 * 깃털 하나: 위아래 끝이 뾰족하고 오른쪽 가장자리가 결을 따라 갈라진다.
 * (0, 0)이 위 끝이고 아래로 length만큼 내려간다.
 */
function feather(
  ctx: CanvasRenderingContext2D,
  rand: () => number,
  length: number,
  width: number,
) {
  ctx.beginPath();
  ctx.moveTo(0, 0);
  // 오른쪽: 갈라진 자리마다 안으로 파였다가 다시 벌어진다.
  let t = 0.1 + rand() * 0.12;
  while (t < 0.85) {
    const half = width * Math.sin(Math.PI * t) ** 0.6;
    ctx.lineTo(half, length * t);
    ctx.lineTo(half * (0.15 + rand() * 0.35), length * (t - 0.035));
    t += 0.14 + rand() * 0.16;
  }
  ctx.lineTo(-width * 0.2, length);
  // 왼쪽은 매끈하게 휘어 올라온다.
  ctx.quadraticCurveTo(-width * 1.25, length * 0.5, 0, 0);
  ctx.fill();
}

/** 같은 각도로 나란히 흐르는 깃털. 한 점에서 퍼지지 않게 평행으로만 놓는다. */
function plumage(ctx: CanvasRenderingContext2D, rand: () => number) {
  ctx.save();
  ctx.translate(TICKET_W / 2, TICKET_H / 2);
  ctx.rotate(0.66);
  for (let lane = -460; lane < 460; lane += 34) {
    let y = -520 - rand() * 200;
    while (y < 520) {
      const length = 130 + rand() * 230;
      const pick = rand();
      ctx.fillStyle =
        pick < 0.72 ? ORANGE : pick < 0.92 ? "#b83400" : "#f4efe9";
      ctx.save();
      ctx.translate(lane + (rand() - 0.5) * 12, y);
      feather(ctx, rand, length, pick < 0.92 ? 9 + rand() * 13 : 3);
      ctx.restore();
      y += length * (0.8 + rand() * 0.5);
    }
  }
  ctx.restore();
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

/** 위아래로 길쭉한 흰 글자에 검은 테두리와 주황 그림자. 길면 폭을 줄인다. */
function tall(
  ctx: CanvasRenderingContext2D,
  value: string,
  font: string,
  y: number,
) {
  ctx.save();
  ctx.font = `100px ${font}`;
  const size = Math.min(56, (100 * 262) / ctx.measureText(value).width);
  ctx.font = `${size}px ${font}`;
  ctx.textAlign = "center";
  ctx.lineJoin = "round";
  ctx.translate(TICKET_W / 2, y);
  ctx.scale(1, Math.min(1.45, 68 / size));
  for (const [dx, color] of [
    [4, ORANGE],
    [0, BLACK],
  ] as const) {
    ctx.lineWidth = 7;
    ctx.strokeStyle = color;
    ctx.strokeText(value, dx, dx * 0.7);
    ctx.fillStyle = color;
    ctx.fillText(value, dx, dx * 0.7);
  }
  ctx.fillStyle = "#fff";
  ctx.fillText(value, 0, 0);
  ctx.restore();
}

/** 대전(한화): 검정 바탕을 가로지르는 주황 깃털 */
export const hanwha: Theme = {
  nickname: "이글스",
  headline: "DAEJEON",
  ink: BLACK,
  paper: "rgba(255,255,255,0.92)",
  accent: ORANGE,
  line: "rgba(255,255,255,0.8)",
  dots: "rgba(255,255,255,0.6)",
  pale: false,
  headlineFont: (title) => `56px ${title}`,
  draw(ctx, { ticket, picture, headline, title, random }) {
    ctx.fillStyle = BLACK;
    ctx.fillRect(0, 0, TICKET_W, TICKET_H);
    ctx.save();
    // 사진이 있으면 무늬는 정보 상자 둘레에만 남겨 큰 글자 뒤를 비운다.
    if (ticket.image) {
      ctx.beginPath();
      ctx.rect(0, 392, TICKET_W, TICKET_H);
      ctx.clip();
    }
    plumage(ctx, random(ticket.gameId + "feather"));
    ctx.restore();

    if (ticket.image) {
      ctx.drawImage(fadedLayer(picture), 0, 0, TICKET_W, 372 + EXTRA);
    } else {
      ctx.drawImage(picture, 8, 66 + EXTRA / 2, 284, (284 * 245) / 406);
    }

    tall(ctx, headline, title, 374);
  },
};

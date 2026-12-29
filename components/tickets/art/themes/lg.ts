import { EXTRA, PHOTO_LIFT, TICKET_H, TICKET_W, type Theme } from "./shared";

const RED = "#c30a38";
const BLACK = "#151114";
const GRAY = "#c9c8cb";

// 사진과 유니폼 몸판이 만나는 사선: 왼쪽이 낮고 오른쪽이 높다.
const CUT_LEFT = 372;
const CUT_RIGHT = 312;

/** 왼쪽 높이와 오른쪽 높이를 잇는 선 아래를 칠한다. */
function below(
  ctx: CanvasRenderingContext2D,
  left: number,
  right: number,
  color: string,
) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, left);
  ctx.lineTo(TICKET_W, right);
  ctx.lineTo(TICKET_W, TICKET_H);
  ctx.lineTo(0, TICKET_H);
  ctx.fill();
}

/** 사진: 위로 올려 채우고 아래를 비스듬히 자른다. */
function cutPhoto(ctx: CanvasRenderingContext2D, photo: HTMLImageElement) {
  const height = 372 + EXTRA;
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
}

/** 아치형 유니폼 글자: 검은 글자에 흰 테두리, 바깥에 빨간 테두리. 길면 줄인다. */
function arched(
  ctx: CanvasRenderingContext2D,
  value: string,
  font: string,
  y: number,
) {
  ctx.save();
  ctx.font = `100px ${font}`;
  const size = Math.min(62, (100 * 250) / ctx.measureText(value).width);
  ctx.font = `${size}px ${font}`;
  const total = ctx.measureText(value).width;
  const half = total / 2;
  const rise = 16; // 가운데가 양 끝보다 올라간 높이
  let x = -half;
  const letters = [...value].map((letter) => {
    const width = ctx.measureText(letter).width;
    const center = x + width / 2;
    x += width;
    return {
      letter,
      x: center,
      y: rise * (center / half) ** 2 - rise / 2,
      angle: Math.atan((2 * rise * center) / half ** 2),
    };
  });

  ctx.textAlign = "center";
  ctx.lineJoin = "round";
  // 테두리가 옆 글자를 덮지 않게 한 겹씩 전체를 그린다.
  for (const [line, color] of [
    [11, RED],
    [7, "#fff"],
    [0, BLACK],
  ] as const)
    for (const at of letters) {
      ctx.save();
      ctx.translate(TICKET_W / 2 + at.x, y + at.y);
      ctx.rotate(at.angle);
      if (line) {
        ctx.lineWidth = line;
        ctx.strokeStyle = color;
        ctx.strokeText(at.letter, 0, 0);
      } else {
        ctx.fillStyle = color;
        ctx.fillText(at.letter, 0, 0);
      }
      ctx.restore();
    }
  ctx.restore();
}

/** 잠실(LG): 흰 세로줄 유니폼과 빨강, 회색 사선 */
export const lg: Theme = {
  nickname: "트윈스",
  headline: "SEOUL",
  ink: BLACK,
  paper: "rgba(218,217,222,0.68)",
  accent: RED,
  line: "rgba(21,17,20,0.35)",
  dots: "rgba(255,255,255,0.7)",
  pale: false,
  headlineFont: (title) => `62px ${title}`,
  draw(ctx, { ticket, picture, headline, title }) {
    ctx.fillStyle = RED;
    ctx.fillRect(0, 0, TICKET_W, TICKET_H);

    if (ticket.image) {
      cutPhoto(ctx, picture);
    } else {
      // 오른쪽 위 모서리를 가로지르는 회색 띠
      for (const [from, thick, color] of [
        [120, 56, GRAY],
        [186, 7, "#fff"],
      ] as const) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(from, 0);
        ctx.lineTo(from + thick, 0);
        ctx.lineTo(TICKET_W + thick, TICKET_W - from);
        ctx.lineTo(TICKET_W, TICKET_W - from);
        ctx.fill();
      }
      ctx.drawImage(picture, 8, 66 + EXTRA / 2, 284, (284 * 245) / 406);
    }

    // 사선으로 겹친 띠: 흰 선, 회색, 빨강 다음에 유니폼 몸판
    below(ctx, CUT_LEFT - 24, CUT_RIGHT - 24, "#fff");
    below(ctx, CUT_LEFT - 19, CUT_RIGHT - 19, GRAY);
    below(ctx, CUT_LEFT - 3, CUT_RIGHT - 3, RED);
    below(ctx, CUT_LEFT + 22, CUT_RIGHT + 22, BLACK);
    below(ctx, CUT_LEFT + 26, CUT_RIGHT + 26, "#fbfaf8");

    // 유니폼 세로줄
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, CUT_LEFT + 26);
    ctx.lineTo(TICKET_W, CUT_RIGHT + 26);
    ctx.lineTo(TICKET_W, TICKET_H);
    ctx.lineTo(0, TICKET_H);
    ctx.clip();
    ctx.fillStyle = "rgba(21,17,20,0.28)";
    for (let x = 7; x < TICKET_W; x += 16) ctx.fillRect(x, 0, 1.6, TICKET_H);
    ctx.restore();

    arched(ctx, headline, title, 366);
  },
};

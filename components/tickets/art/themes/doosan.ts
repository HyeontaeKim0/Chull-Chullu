import {
  EXTRA,
  TICKET_H,
  TICKET_SCALE,
  TICKET_W,
  PHOTO_LIFT,
  type Theme,
} from "./shared";

/** 은색 바탕의 무늬: 모두 같은 방향으로 비스듬히 흐르는 빗살 */
function silver(ctx: CanvasRenderingContext2D, rand: () => number) {
  const base = ctx.createLinearGradient(0, 0, TICKET_W, TICKET_H);
  base.addColorStop(0, "#d4d6da");
  base.addColorStop(0.45, "#bfc1c7");
  base.addColorStop(1, "#a4a7ae");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, TICKET_W, TICKET_H);

  ctx.save();
  ctx.translate(TICKET_W / 2, TICKET_H / 2);
  ctx.rotate(0.75); // 왼쪽 아래에서 오른쪽 위로
  const reach = Math.hypot(TICKET_W, TICKET_H) / 2;

  // 폭이 제각각인 넓은 빛 띠: 한쪽 가장자리는 또렷하고 반대쪽은 스며든다.
  for (let x = -reach; x < reach;) {
    const wide = 14 + rand() * 42;
    const light = ctx.createLinearGradient(x, 0, x + wide, 0);
    light.addColorStop(0, `rgba(255,255,255,${0.3 + rand() * 0.45})`);
    light.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = light;
    ctx.fillRect(x, -reach, wide, reach * 2);
    x += wide + rand() * 26;
  }

  // 촘촘한 빗살
  ctx.lineWidth = 0.7;
  for (let x = -reach; x < reach; x += 4) {
    ctx.strokeStyle =
      rand() > 0.5 ? "rgba(255,255,255,0.35)" : "rgba(19,18,48,0.08)";
    ctx.beginPath();
    ctx.moveTo(x, -reach);
    ctx.lineTo(x, reach);
    ctx.stroke();
  }
  ctx.restore();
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
    -PHOTO_LIFT,
    TICKET_W,
    height,
  );

  // 아래만 흐려 정보 상자 뒤에서 직선으로 끊기지 않게 한다.
  ctx.globalCompositeOperation = "destination-in";
  const fade = ctx.createLinearGradient(0, 0, 0, height);
  fade.addColorStop(0.66, "#000");
  fade.addColorStop((height - PHOTO_LIFT) / height, "rgba(0,0,0,0)");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, TICKET_W, height);
  return layer;
}

/** 왼쪽 아래에 세워 쓰는 큰 글자. 길면 글자를 줄인다. */
function corner(ctx: CanvasRenderingContext2D, value: string, font: string) {
  ctx.save();
  let size = 40;
  ctx.font = `${size}px ${font}`;
  size = Math.min(size, (size * 190) / ctx.measureText(value).width);
  ctx.font = `${size}px ${font}`;
  ctx.lineJoin = "round";
  ctx.lineWidth = 6;
  ctx.strokeStyle = "#fff";
  ctx.strokeText(value, 20, 360);
  ctx.fillStyle = "#8f1430";
  ctx.fillText(value, 20, 360);
  ctx.fillRect(21, 371, 34, 4);
  ctx.restore();
}

/** 잠실(두산): 은색 빗살 무늬와 왼쪽 아래 큰 글자 */
export const doosan: Theme = {
  nickname: "베어스",
  headline: "SEOUL",
  ink: "#131230",
  paper: "rgba(255,255,255,0.68)",
  accent: "#ed1c24",
  line: "rgba(19,18,48,0.55)",
  dots: "rgba(19,18,48,0.4)",
  pale: true,
  headlineFont: (title) => `46px ${title}`,
  draw(ctx, { ticket, picture, headline, title, rand }) {
    silver(ctx, rand);
    if (ticket.image) {
      ctx.drawImage(fadedLayer(picture), 0, 0, TICKET_W, 372 + EXTRA);
    } else {
      ctx.drawImage(picture, 8, 76 + EXTRA / 2, 284, (284 * 245) / 406);
    }
    corner(ctx, headline, title);
  },
};

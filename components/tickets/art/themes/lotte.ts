import { Gugi } from "next/font/google";
import {
  EXTRA,
  TICKET_H,
  TICKET_SCALE,
  TICKET_W,
  PHOTO_LIFT,
  type Theme,
} from "./shared";

// 큰 글자에만 쓰는 글꼴. 한글 조각은 쓰는 글자만 그때 받는다.
const signFont = Gugi({ weight: "400", preload: false });

/** 빛나는 점. 번짐 효과는 점이 많으면 그림이 멈춰서, 옅은 큰 점을 겹친다. */
function glow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  alpha: number,
) {
  for (const [size, strength] of [
    [r * 3, 0.18],
    [r, 1],
  ]) {
    ctx.globalAlpha = alpha * strength;
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** 광안대교: 주탑 둘, 늘어진 케이블, 불 켜진 상판과 바다에 비친 불빛 */
function bridge(ctx: CanvasRenderingContext2D, rand: () => number) {
  const deck = 370;
  const top = 320;
  const towers = [82, 218];

  const sea = ctx.createLinearGradient(0, deck, 0, deck + 40);
  sea.addColorStop(0, "#0a1f46");
  sea.addColorStop(1, "#12336e"); // 바탕색과 이어지게 한다.
  ctx.fillStyle = sea;
  ctx.fillRect(0, deck + 6, TICKET_W, 34);

  // 케이블 위의 점: 양옆 구간과 가운데 구간
  const cable = (x: number) => {
    const [a, b] = towers;
    if (x < a) return deck - 4 - (deck - 4 - top) * (x / a) ** 2;
    if (x > b) {
      return (
        deck - 4 - (deck - 4 - top) * ((TICKET_W - x) / (TICKET_W - b)) ** 2
      );
    }
    const t = (x - a) / (b - a);
    return top + (deck - 10 - top) * 4 * t * (1 - t);
  };

  ctx.save();
  ctx.strokeStyle = "rgba(170,205,255,0.65)";
  ctx.lineWidth = 0.6;
  for (let x = 6; x < TICKET_W; x += 7) {
    ctx.beginPath();
    ctx.moveTo(x, cable(x));
    ctx.lineTo(x, deck);
    ctx.stroke();
  }
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let x = 0; x <= TICKET_W; x += 2) ctx.lineTo(x, cable(x));
  ctx.stroke();

  // 주탑과 상판
  ctx.fillStyle = "#cfe0ff";
  for (const x of towers) {
    ctx.fillRect(x - 5, top - 4, 2.5, deck - top + 16);
    ctx.fillRect(x + 2.5, top - 4, 2.5, deck - top + 16);
    ctx.fillRect(x - 5, top + 6, 10, 2);
  }
  ctx.fillRect(0, deck, TICKET_W, 2.5);
  ctx.fillRect(0, deck + 6, TICKET_W, 1);

  // 케이블과 상판의 조명
  for (let x = 3; x < TICKET_W; x += 6) {
    const color = ["#7fe3ff", "#ffd66b", "#ff8fc7"][Math.floor(x / 42) % 3];
    ctx.fillStyle = color;
    for (const y of [cable(x), deck + 3.5]) glow(ctx, x, y, 1.2, 1);
    // 물에 길게 흔들리는 불빛
    ctx.globalAlpha = 0.5;
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(x - 2 + rand() * 3, deck + 10 + i * 4, 1 + rand() * 4, 0.9);
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

/** 사진: 위쪽을 꽉 채우고 아래는 밤하늘에 스며들게 한다. */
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

  // 가운데(인물)는 그대로 두고 둘레만 남색으로 곱해 밤처럼 어둡게 한다.
  ctx.globalCompositeOperation = "multiply";
  const night = ctx.createRadialGradient(150, 190, 70, 150, 190, 250);
  night.addColorStop(0, "#ffffff");
  night.addColorStop(0.45, "#8c9ad0");
  night.addColorStop(1, "#0b1740");
  ctx.fillStyle = night;
  ctx.fillRect(0, 0, TICKET_W, height);

  // 위는 하늘에 살짝, 아래는 다리 뒤로 완전히 스며든다.
  ctx.globalCompositeOperation = "destination-in";
  const fade = ctx.createLinearGradient(0, 0, 0, height);
  fade.addColorStop(0, "rgba(0,0,0,0.35)");
  fade.addColorStop(0.2, "#000");
  fade.addColorStop(0.62, "#000");
  fade.addColorStop(0.86, "rgba(0,0,0,0)");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, TICKET_W, height);
  return layer;
}

/** 다리 뒤에 세운 큰 글자. 나중에 그리는 다리가 앞을 지나간다. */
function sign(ctx: CanvasRenderingContext2D, value: string) {
  ctx.save();
  const family = signFont.style.fontFamily;
  let size = 80;
  ctx.font = `${size}px ${family}`;
  size = Math.min(size, (size * 264) / ctx.measureText(value).width);
  ctx.font = `${size}px ${family}`;
  ctx.textAlign = "center";
  const shine = ctx.createLinearGradient(0, 350 - size * 0.8, 0, 350);
  shine.addColorStop(0, "#fff");
  shine.addColorStop(1, "#ffe3a8");
  ctx.fillStyle = shine;
  ctx.shadowColor = "rgba(2,6,22,0.85)";
  ctx.shadowBlur = 12 * TICKET_SCALE;
  ctx.fillText(value, TICKET_W / 2, 348);
  ctx.restore();
}

/** 사직(롯데): 광안대교가 보이는 밤바다 */
export const lotte: Theme = {
  nickname: "자이언츠",
  headline: "BUSAN",
  ink: "#041e42",
  paper: "rgba(255,255,255,0.68)",
  accent: "#d00f31",
  line: "rgba(255,255,255,0.65)",
  dots: "rgba(255,255,255,0.55)",
  pale: false,
  night: true,
  headlineFont: () => `80px ${signFont.style.fontFamily}`,
  draw(ctx, { ticket, picture, headline, rand }) {
    const sky = ctx.createLinearGradient(0, 0, 0, TICKET_H);
    sky.addColorStop(0, "#020616");
    sky.addColorStop(0.45, "#0b2050");
    // 아래는 티켓 밖의 검은 배경과 구분되게 밝힌다.
    sky.addColorStop(0.58, "#12336e");
    sky.addColorStop(1, "#2a5fb0");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, TICKET_W, TICKET_H);
    ctx.fillStyle = "rgba(255,255,255,0.6)";
    for (let i = 0; i < 70; i++) {
      ctx.fillRect(rand() * TICKET_W, rand() * 300, rand() * 1.4, 1);
    }

    if (ticket.image) {
      ctx.drawImage(fadedLayer(picture), 0, 0, TICKET_W, 372 + EXTRA);
    } else {
      ctx.drawImage(picture, 8, 66 + EXTRA / 2, 284, (284 * 245) / 406);
    }

    sign(ctx, headline);
    bridge(ctx, rand);
  },
};

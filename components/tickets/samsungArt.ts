import { East_Sea_Dokdo } from "next/font/google";
import {
  ticketResult,
  WEATHERS,
  type TicketData,
  type Weather,
} from "@/lib/tickets/ticket";
import { getStadiumLabel } from "@/lib/utils/stadiums";
import { findTeam } from "@/lib/utils/teams";
import { longDate, shortName } from "./format";
import { stadiumArt, ticketPhoto } from "./StadiumArt";

/**
 * 대구 홈 티켓 그림. 화면과 저장 이미지가 이 코드 하나를 함께 쓴다.
 * 인쇄된 티켓 느낌을 내되 로고·구단 글꼴·구단 그래픽은 쓰지 않는다.
 */
export const TICKET_W = 300;
/** 다른 구장 티켓보다 위쪽이 이만큼 길다. 늘어난 자리는 사진이 쓴다. */
const EXTRA = 60;
export const TICKET_H = 660 + EXTRA;
export const TICKET_SPLIT = 520 + EXTRA; // 뜯는 선
export const TICKET_SCALE = 3;

// 큰 글자에만 쓰는 붓글씨. 한글 조각은 쓰는 글자만 그때 받는다.
const brushFont = East_Sea_Dokdo({ weight: "400", preload: false });

const INK = "#0b1f3f";
const PAPER = "rgba(252,251,247,0.68)";

const load = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new window.Image();
    img.crossOrigin = "anonymous"; // 없으면 저장할 때 보안 오류가 난다.
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

/** 같은 티켓은 언제 그려도 같은 무늬가 나오게 하는 난수 */
function random(seed: string) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822519);
    h = Math.imul(h ^ (h >>> 13), 3266489917);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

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
    0,
    TICKET_W,
    height,
  );

  ctx.globalCompositeOperation = "destination-in";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(TICKET_W, 0);
  for (let x = TICKET_W; x >= 0; x -= 6) {
    ctx.lineTo(x, 332 + EXTRA + (TICKET_W - x) * 0.09 + rand() * 13);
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

function paper(ctx: CanvasRenderingContext2D, y: number, height: number) {
  ctx.fillStyle = PAPER;
  ctx.beginPath();
  ctx.roundRect(12, y, TICKET_W - 24, height, 4);
  ctx.fill();
}

function barcode(
  ctx: CanvasRenderingContext2D,
  rand: () => number,
  y: number,
  height: number,
) {
  ctx.fillStyle = INK;
  for (let x = 24; x < TICKET_W - 24;) {
    const bar = 1 + Math.floor(rand() * 3);
    ctx.fillRect(x, y, Math.min(bar, TICKET_W - 24 - x), height);
    x += bar + 1 + Math.floor(rand() * 2);
  }
}

export async function drawSamsung(
  canvas: HTMLCanvasElement,
  ticket: TicketData,
  { stamp }: { stamp: boolean },
) {
  const color = findTeam(ticket.home)!.color;
  const title = getComputedStyle(
    document.querySelector(".font-title")!,
  ).fontFamily;
  const sans = getComputedStyle(document.body).fontFamily;
  const result = ticketResult(ticket);
  const rand = random(ticket.gameId);

  const home = shortName(ticket.home);
  const away = shortName(ticket.away);
  const score = `${ticket.homeScore} : ${ticket.awayScore}`;
  const date = `${longDate(ticket.date)} ${ticket.time ?? ""}`;
  const seat = ticket.seat || "좌석 -";
  const headline = ticket.headline || "DAEGU";
  const number = `NO. ${ticket.date.replaceAll("-", "")}`;

  // 그림과 글꼴(쓰는 글자만 그때 받는다)을 모두 받은 뒤에 한 번에 그린다.
  const [picture, seal] = await Promise.all([
    // ?canvas: 다른 곳에서 받아 둔 캐시와 섞이지 않게 한다.
    load(
      ticket.image
        ? `${ticketPhoto(ticket.image)}?canvas`
        : stadiumArt(ticket.home),
    ),
    stamp && result !== "무"
      ? load(`/stamps/${ticket.team}-${result === "승" ? "win" : "lose"}.webp`)
      : null,
    document.fonts.load(
      `20px ${title}`,
      `${home}${away}${score}라이온즈KBO 리그무`,
    ),
    document.fonts.load(`150px ${brushFont.style.fontFamily}`, headline),
    document.fonts.load(
      `12px ${sans}`,
      `${date}${seat}${ticket.pitcher}선발대구라이온즈파크맑음흐림비`,
    ),
    document.fonts.load(`bold 12px ${sans}`, seat),
  ]);

  canvas.width = TICKET_W * TICKET_SCALE;
  canvas.height = TICKET_H * TICKET_SCALE;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(TICKET_SCALE, TICKET_SCALE);
  ctx.textBaseline = "alphabetic";

  const text = (
    value: string,
    x: number,
    y: number,
    font: string,
    fill = INK,
    max?: number,
  ) => {
    ctx.font = font;
    ctx.fillStyle = fill;
    ctx.fillText(value, x, y, max);
  };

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
    brush(ctx, rand, [-30, 392 + EXTRA, 250, 26], "rgba(255,255,255,0.8)");
    brush(ctx, rand, [110, 372 + EXTRA, 240, 22], color);
  } else {
    ctx.drawImage(picture, 8, 76 + EXTRA / 2, 284, (284 * 245) / 406);
  }

  // 여기부터 아래 좌표는 늘어난 만큼 함께 내려간다.
  ctx.save();
  ctx.translate(0, EXTRA);

  // 크게 기울여 쓴 글자: 직접 적은 것이 없으면 도시 이름
  ctx.save();
  ctx.translate(4, 303);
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

  // 정보 상자
  paper(ctx, 328, 150);
  text(`${home} 라이온즈`, 24, 351, `17px ${title}`, color);
  ctx.font = `17px ${title}`;
  const nameEnd = 24 + ctx.measureText(`${home} 라이온즈`).width;
  text("vs", nameEnd + 8, 351, `11px ${sans}`, "#6b7480");
  text(away, nameEnd + 24, 351, `17px ${title}`);
  text(score, 24, 388, `32px ${title}`);
  ctx.fillStyle = color;
  ctx.fillRect(24, 398, 252, 1.5);
  text(
    `${date} · ${WEATHERS[ticket.weather as Weather]}`,
    24,
    415,
    `12px ${sans}`,
    INK,
    176,
  );
  text(
    getStadiumLabel("samsung", ticket.date),
    24,
    432,
    `12px ${sans}`,
    INK,
    176,
  );
  text(seat, 24, 449, `bold 12px ${sans}`, INK, 176);
  text(
    `선발 ${ticket.pitcher || "-"}`,
    24,
    466,
    `12px ${sans}`,
    "#4b5563",
    176,
  );

  // 리그 띠
  paper(ctx, 484, 27);
  ctx.textAlign = "center";
  text(
    `KBO 리그 ${ticket.date.slice(0, 4)}`,
    TICKET_W / 2,
    503,
    `13px ${title}`,
  );
  ctx.textAlign = "left";

  // 뜯는 선
  ctx.strokeStyle = "rgba(255,255,255,0.9)";
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.moveTo(14, TICKET_SPLIT - EXTRA + 1);
  ctx.lineTo(TICKET_W - 14, TICKET_SPLIT - EXTRA + 1);
  ctx.stroke();
  ctx.setLineDash([]);

  // 뜯는 부분
  paper(ctx, 532, 116);
  ctx.font = `16px ${title}`;
  let x = 24;
  for (const [value, fill] of [
    [home, color],
    ["vs", "#6b7480"],
    [away, INK],
    [score, INK],
  ]) {
    text(value, x, 555, `16px ${title}`, fill);
    x += ctx.measureText(value).width + 7;
  }
  text(date, 24, 573, `11px ${sans}`);
  text(seat, 24, 589, `11px ${sans}`, INK, 252);
  text(number, 24, 605, `10px ${sans}`, "#6b7480");
  barcode(ctx, rand, 614, 24);

  ctx.restore();

  // 위쪽의 절취 구멍
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  for (let dot = 16; dot < TICKET_W - 10; dot += 9) {
    ctx.beginPath();
    ctx.arc(dot, 7, 1.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // 종이 결
  for (let i = 0; i < 5200; i++) {
    ctx.fillStyle =
      rand() > 0.5 ? "rgba(255,255,255,0.09)" : "rgba(0,0,0,0.07)";
    ctx.fillRect(rand() * TICKET_W, rand() * TICKET_H, 1, 1);
  }

  // 도장 (화면에서는 찍히는 움직임이 있어 따로 얹고, 저장할 때만 함께 그린다)
  if (stamp) {
    ctx.save();
    ctx.translate(243, 431 + EXTRA);
    ctx.rotate((-8 * Math.PI) / 180);
    if (seal) {
      ctx.globalCompositeOperation = "multiply";
      ctx.drawImage(seal, -35, -35, 70, 70);
    } else {
      ctx.strokeStyle = findTeam(ticket.team)!.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 33, 0, Math.PI * 2);
      ctx.stroke();
      ctx.textAlign = "center";
      text("무", 0, 8, `24px ${title}`, findTeam(ticket.team)!.color);
    }
    ctx.restore();
  }
}

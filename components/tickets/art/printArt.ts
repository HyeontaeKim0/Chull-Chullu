import {
  ticketResult,
  WEATHERS,
  type TicketData,
  type Weather,
} from "@/lib/tickets/ticket";
import { getStadiumLabel } from "@/lib/utils/stadiums";
import { findTeam, type TeamCode } from "@/lib/utils/teams";
import { longDate, shortName } from "../shared/format";
import { stadiumArt, ticketPhoto } from "../shared/StadiumArt";
import { doosan } from "./themes/doosan";
import { hanwha } from "./themes/hanwha";
import { kia } from "./themes/kia";
import { kiwoom } from "./themes/kiwoom";
import { kt } from "./themes/kt";
import { lg } from "./themes/lg";
import { lotte } from "./themes/lotte";
import { nc } from "./themes/nc";
import { samsung } from "./themes/samsung";
import { ssg } from "./themes/ssg";
import {
  EXTRA,
  TICKET_H,
  TICKET_SCALE,
  TICKET_SPLIT,
  TICKET_W,
} from "./themes/shared";

export { TICKET_H, TICKET_SCALE, TICKET_SPLIT, TICKET_W };

/**
 * 전용 티켓(대구·두산 홈) 그림. 화면과 저장 이미지가 이 코드 하나를 함께 쓴다.
 * 인쇄된 티켓 느낌을 내되 로고·구단 글꼴·구단 그래픽은 쓰지 않는다.
 */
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

function paper(
  ctx: CanvasRenderingContext2D,
  y: number,
  height: number,
  color: string,
) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(12, y, TICKET_W - 24, height, 4);
  ctx.fill();
}

function barcode(
  ctx: CanvasRenderingContext2D,
  rand: () => number,
  y: number,
  height: number,
  color: string,
) {
  ctx.fillStyle = color;
  for (let x = 24; x < TICKET_W - 24;) {
    const bar = 1 + Math.floor(rand() * 3);
    ctx.fillRect(x, y, Math.min(bar, TICKET_W - 24 - x), height);
    x += bar + 1 + Math.floor(rand() * 2);
  }
}

/** 전용 티켓이 있는 홈구장. 구장을 늘릴 때 themes에 파일을 만들고 여기에 더한다. */
const THEMES = { samsung, doosan, kiwoom, kt, lotte, ssg, kia, nc, lg, hanwha };

export const printTheme = (home: string) =>
  Object.hasOwn(THEMES, home) ? THEMES[home as keyof typeof THEMES] : undefined;

export async function drawPrint(
  canvas: HTMLCanvasElement,
  ticket: TicketData,
  { stamp }: { stamp: boolean },
) {
  const theme = printTheme(ticket.home)!;
  const { ink, paper: sheet } = theme;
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
  const headline = ticket.headline || theme.headline;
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
      `${home}${away}${score}${theme.nickname}KBO 리그무`,
    ),
    document.fonts.load(theme.headlineFont(title), headline),
    document.fonts.load(
      `12px ${sans}`,
      `${date}${seat}${ticket.pitcher}선발${getStadiumLabel(ticket.home as TeamCode, ticket.date)}맑음흐림비`,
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
    fill = ink,
    max?: number,
  ) => {
    ctx.font = font;
    ctx.fillStyle = fill;
    ctx.fillText(value, x, y, max);
  };

  theme.draw(ctx, {
    ticket,
    picture,
    headline,
    color,
    title,
    rand,
    random,
  });

  // 여기부터 아래 좌표는 늘어난 만큼 함께 내려간다.
  ctx.save();
  ctx.translate(0, EXTRA);

  // 정보 상자
  paper(ctx, 328, 150, sheet);
  text(`${home} ${theme.nickname}`, 24, 351, `17px ${title}`, color);
  ctx.font = `17px ${title}`;
  const nameEnd = 24 + ctx.measureText(`${home} ${theme.nickname}`).width;
  text("vs", nameEnd + 8, 351, `11px ${sans}`, "#6b7480");
  text(away, nameEnd + 24, 351, `17px ${title}`);
  text(score, 24, 388, `32px ${title}`);
  ctx.fillStyle = theme.accent;
  ctx.fillRect(24, 398, 252, 1.5);
  text(
    `${date} · ${WEATHERS[ticket.weather as Weather]}`,
    24,
    415,
    `12px ${sans}`,
    ink,
    176,
  );
  text(
    getStadiumLabel(ticket.home as TeamCode, ticket.date),
    24,
    432,
    `12px ${sans}`,
    ink,
    176,
  );
  text(seat, 24, 449, `bold 12px ${sans}`, ink, 176);
  text(
    `선발 ${ticket.pitcher || "-"}`,
    24,
    466,
    `12px ${sans}`,
    "#4b5563",
    176,
  );

  // 리그 띠
  paper(ctx, 484, 27, sheet);
  ctx.textAlign = "center";
  text(
    `KBO 리그 ${ticket.date.slice(0, 4)}`,
    TICKET_W / 2,
    503,
    `13px ${title}`,
  );
  ctx.textAlign = "left";

  // 뜯는 선
  ctx.strokeStyle = theme.line;
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.moveTo(14, TICKET_SPLIT - EXTRA + 1);
  ctx.lineTo(TICKET_W - 14, TICKET_SPLIT - EXTRA + 1);
  ctx.stroke();
  ctx.setLineDash([]);

  // 뜯는 부분
  paper(ctx, 532, 116, sheet);
  ctx.font = `16px ${title}`;
  let x = 24;
  for (const [value, fill] of [
    [home, color],
    ["vs", "#6b7480"],
    [away, ink],
    [score, ink],
  ]) {
    text(value, x, 555, `16px ${title}`, fill);
    x += ctx.measureText(value).width + 7;
  }
  text(date, 24, 573, `11px ${sans}`);
  text(seat, 24, 589, `11px ${sans}`, ink, 252);
  text(number, 24, 605, `10px ${sans}`, "#6b7480");
  barcode(ctx, rand, 614, 24, ink);

  ctx.restore();

  // 위쪽의 절취 구멍
  ctx.fillStyle = theme.dots;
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
    ctx.translate(243, 439 + EXTRA);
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

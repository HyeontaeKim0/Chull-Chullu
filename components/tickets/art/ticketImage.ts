import {
  ticketResult,
  WEATHERS,
  type TicketData,
  type Weather,
} from "@/lib/tickets/ticket";
import { getStadiumLabel } from "@/lib/utils/stadiums";
import { findTeam, type TeamCode } from "@/lib/utils/teams";
import { longDate, shortName } from "../shared/format";
import {
  drawPrint,
  printTheme,
  TICKET_H,
  TICKET_SCALE,
  TICKET_SPLIT,
} from "./printArt";
import { stadiumArt, ticketPhoto } from "../shared/StadiumArt";

const W = 300;
const H = 660;
const SPLIT = 520; // 뜯는 선
const SCALE = 3;
const PAD = 40; // 티켓 둘레 여백

const load = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new window.Image();
    img.crossOrigin = "anonymous"; // 없으면 저장할 때 보안 오류가 난다.
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

/** 폭을 넘으면 줄을 나눈다. */
function wrap(ctx: CanvasRenderingContext2D, text: string, max: number) {
  const lines = [""];
  for (const char of text) {
    const next = lines[lines.length - 1] + char;
    if (ctx.measureText(next).width > max && next.length > 1) lines.push(char);
    else lines[lines.length - 1] = next;
  }
  return lines.slice(0, 2);
}

function panel(ctx: CanvasRenderingContext2D, y: number, height: number) {
  ctx.fillStyle = "rgba(255,255,255,0.78)";
  ctx.beginPath();
  ctx.roundRect(10, y, W - 20, height, 10);
  ctx.fill();
}

export async function drawTicket(ticket: TicketData): Promise<Blob> {
  const color = findTeam(ticket.home)!.color;
  const title = getComputedStyle(
    document.querySelector(".font-title")!,
  ).fontFamily;
  const sans = getComputedStyle(document.body).fontFamily;

  const seat = ticket.seat || "좌석 -";
  const date = `${longDate(ticket.date)} ${ticket.time ?? ""}`;
  const home = shortName(ticket.home);
  const score = `${ticket.homeScore} : ${ticket.awayScore}`;
  const away = shortName(ticket.away);
  const result = ticketResult(ticket);

  // 한글 글꼴은 쓰는 글자만 그때 받는다.
  await document.fonts.load(
    `21px ${title}`,
    `${home}${score}${away}KBO 리그무`,
  );

  const canvas = document.createElement("canvas");
  canvas.width = (W + PAD * 2) * SCALE;
  canvas.height = (H + PAD * 2) * SCALE;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(SCALE, SCALE);
  ctx.translate(PAD, PAD); // 이후 좌표는 그대로 티켓 기준
  ctx.textBaseline = "middle";

  // 바탕
  ctx.beginPath();
  ctx.roundRect(0, 0, W, H, 20);
  ctx.clip();
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, W, H);
  ctx.save(); // 여백을 칠하기 전에 clip을 풀 수 있게 저장
  ctx.beginPath();

  // 사진(꽉 채워 자르기) 또는 구장 그림
  if (ticket.image) {
    // ?save: 화면에서 받아 둔 캐시와 섞이지 않게 한다.
    const photo = await load(`${ticketPhoto(ticket.image)}?save`);
    const box = { w: W, h: 390 };
    const s = Math.max(box.w / photo.width, box.h / photo.height);
    const sw = box.w / s;
    const sh = box.h / s;
    ctx.drawImage(
      photo,
      (photo.width - sw) / 2,
      (photo.height - sh) / 2,
      sw,
      sh,
      0,
      0,
      box.w,
      box.h,
    );
    const fade = ctx.createLinearGradient(0, box.h * 0.55, 0, box.h);
    fade.addColorStop(0, `${color}00`);
    fade.addColorStop(1, color);
    ctx.fillStyle = fade;
    ctx.fillRect(0, box.h * 0.55, W, box.h * 0.45 + 1);
  } else {
    const art = await load(stadiumArt(ticket.home));
    ctx.drawImage(art, (W - 285) / 2, 100, 285, (285 * 245) / 406);
  }

  const matchup = (y: number, size: number) => {
    ctx.font = `${size}px ${title}`;
    let x = 26;
    for (const [text, fill] of [
      [home, color],
      [score, "#111"],
      [away, "#111"],
    ]) {
      ctx.fillStyle = fill;
      ctx.fillText(text, x, y);
      x += ctx.measureText(text).width + 8;
    }
  };

  // 정보 상자 (좌석이 두 줄이면 위로 늘어난다)
  ctx.font = `bold 13px ${sans}`;
  const seats = wrap(ctx, seat, 172);
  const height = 145 + (seats.length - 1) * 21;
  const top = 468 - height;
  panel(ctx, top, height);
  matchup(top + 28, 21);

  let y = top + 60;
  const line = (text: string, font = "", fill = "#222831") => {
    ctx.font = `${font} 13px ${sans}`;
    ctx.fillStyle = fill;
    ctx.fillText(text, 26, y);
    y += 21;
  };
  line(`${date} · ${WEATHERS[ticket.weather as Weather]}`);
  line(getStadiumLabel(ticket.home as TeamCode, ticket.date));
  seats.forEach((text) => line(text, "bold"));
  line(`선발 ${ticket.pitcher || "-"}`, "", "#4b5563");

  // 리그 띠
  panel(ctx, 474, 32);
  ctx.font = `14px ${title}`;
  ctx.fillStyle = "#222831";
  ctx.textAlign = "center";
  ctx.fillText(`KBO 리그 ${ticket.date.slice(0, 4)}`, W / 2, 490);
  ctx.textAlign = "left";

  // 도장
  ctx.save();
  ctx.translate(208 + 37, 372 + 37);
  ctx.rotate((-8 * Math.PI) / 180);
  if (result === "무") {
    ctx.strokeStyle = ctx.fillStyle = findTeam(ticket.team)!.color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 35.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.font = `24px ${title}`;
    ctx.textAlign = "center";
    ctx.fillText(result, 0, 0);
  } else {
    const file = result === "승" ? "win" : "lose";
    const stamp = await load(`/stamps/${ticket.team}-${file}.webp`);
    ctx.globalCompositeOperation = "multiply"; // 흰 바탕이 비친다.
    ctx.drawImage(stamp, -37, -37, 74, 74);
  }
  ctx.restore();

  // 뜯는 부분
  ctx.strokeStyle = "rgba(255,255,255,0.85)";
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.moveTo(0, SPLIT + 1);
  ctx.lineTo(W, SPLIT + 1);
  ctx.stroke();

  panel(ctx, 554, 74);
  matchup(574, 16);
  ctx.font = `11px ${sans}`;
  ctx.fillStyle = "#222831";
  ctx.fillText(date, 26, 594);
  ctx.fillText(seat, 26, 611, W - 52);

  // 양옆 홈 파내기
  ctx.globalCompositeOperation = "destination-out";
  for (const x of [0, W]) {
    ctx.beginPath();
    ctx.arc(x, SPLIT, 13, 0, Math.PI * 2);
    ctx.fill();
  }
  // clip과 합성 방식을 되돌리고, 티켓 뒤를 칠한다.
  ctx.restore();
  ctx.globalCompositeOperation = "destination-over";
  ctx.fillStyle = "#111318";
  ctx.fillRect(-PAD, -PAD, W + PAD * 2, H + PAD * 2);

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject()), "image/png"),
  );
}

/** 전용 티켓: 화면과 같은 그림에 홈을 파내고 둘레 여백을 붙인다. */
async function drawPrintImage(ticket: TicketData): Promise<Blob> {
  const art = document.createElement("canvas");
  await drawPrint(art, ticket, { stamp: true });

  // 모서리를 둥글리고 양옆 홈을 파낸다.
  const cut = art.getContext("2d")!;
  cut.setTransform(TICKET_SCALE, 0, 0, TICKET_SCALE, 0, 0);
  // 그릴 때 남은 색을 물려받지 않게 한다. 반투명한 색이면 그림 전체가 흐려진다.
  cut.fillStyle = "#000";
  cut.globalCompositeOperation = "destination-in";
  cut.beginPath();
  cut.roundRect(0, 0, W, TICKET_H, 20);
  cut.fill();
  cut.globalCompositeOperation = "destination-out";
  for (const x of [0, W]) {
    cut.beginPath();
    cut.arc(x, TICKET_SPLIT, 13, 0, Math.PI * 2);
    cut.fill();
  }

  const canvas = document.createElement("canvas");
  canvas.width = art.width + PAD * 2 * TICKET_SCALE;
  canvas.height = art.height + PAD * 2 * TICKET_SCALE;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#111318";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(art, PAD * TICKET_SCALE, PAD * TICKET_SCALE);

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject()), "image/png"),
  );
}

/**
 * 휴대폰은 공유 창(이미지 저장·카톡), 안 되면 파일로 내려받는다.
 * 공유 창을 그냥 닫으면 false.
 */
export async function saveTicket(ticket: TicketData) {
  const name = `ticket-${ticket.date}.png`;
  const draw = printTheme(ticket.home) ? drawPrintImage : drawTicket;
  const file = new File([await draw(ticket)], name, {
    type: "image/png",
  });

  if (
    matchMedia("(pointer: coarse)").matches &&
    navigator.canShare?.({ files: [file] })
  ) {
    try {
      await navigator.share({ files: [file] });
      return true;
    } catch (error) {
      if ((error as Error).name === "AbortError") return false; // 사용자가 닫음
    }
  }
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}

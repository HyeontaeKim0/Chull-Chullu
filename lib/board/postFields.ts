import type { TicketData } from "@/lib/tickets/ticket";
import { findTeam, type TeamCode } from "@/lib/utils/teams";
import { getStadiumByTeam, STADIUMS } from "@/lib/utils/stadiums";
import { BOARD_POST_TAG_MAX } from "@/lib/validation/boardPost";

/** 구장 꿀팁의 종류 */
export const TIP_TYPES = ["교통", "편의시설"];

const TITLE_FROM_BODY_MAX = 40;

/** 글쓰기에는 제목 칸이 없다. 본문의 첫 줄을 제목으로 쓴다. */
export function titleFromContent(content: string): string {
  const line = content.trim().split("\n")[0].trim();
  return line.length > TITLE_FROM_BODY_MAX
    ? `${line.slice(0, TITLE_FROM_BODY_MAX)}…`
    : line;
}

/** 제목과 똑같은 첫 줄은 본문에서 빼고 보여 준다. 제목이 따로 있는 글은 그대로다. */
export function bodyWithoutTitle(title: string, content: string): string {
  const [first, ...rest] = content.trim().split("\n");
  return first.trim() === title ? rest.join("\n").trim() : content;
}

/** 티켓 경기가 열린 구장의 태그 이름 */
export function ticketStadium(ticket: Pick<TicketData, "home" | "date">) {
  const stadium = getStadiumByTeam(ticket.home as TeamCode);
  if (!stadium) return "";
  // 2026시즌까지의 잠실 경기는 잠실야구장에서 열렸다.
  return stadium.id === "jamsil" && ticket.date < "2027"
    ? "잠실야구장"
    : stadium.name;
}

/** "6.14 KIA 3:5 삼성"처럼 원정 팀을 앞에 둔다. */
export function matchTag(
  ticket: Pick<
    TicketData,
    "date" | "home" | "away" | "homeScore" | "awayScore"
  >,
): string {
  const [, month, day] = ticket.date.split("-").map(Number);
  const short = (code: string) => findTeam(code)?.short ?? code;
  return `${month}.${day} ${short(ticket.away)} ${ticket.awayScore}:${ticket.homeScore} ${short(ticket.home)}`;
}

/** 카테고리별 칸의 값을 태그로 만든다. 빈 값과 겹치는 값은 뺀다. */
export function toPostTags(values: string[]): string[] {
  const tags = values
    .map((value) =>
      value.trim().replace(/^#/, "").slice(0, BOARD_POST_TAG_MAX).trim(),
    )
    .filter(Boolean);
  return [...new Set(tags)];
}

/** 목록에 보이는 짧은 장소 줄. 태그의 구장 이름은 도시 이름으로 줄인다. */
export function placeLine(tags: string[]): string {
  return tags
    .map((tag) => STADIUMS.find((s) => s.name === tag)?.city ?? tag)
    .join(" · ");
}

/** 좌석 후기의 태그 [구장, (경기), 좌석]을 나눈다. 태그가 하나면 좌석이 없는 것으로 본다. */
export function seatParts(tags: string[]) {
  return {
    stadium: tags[0],
    match: tags.slice(1, -1),
    seat: tags.length > 1 ? tags.at(-1) : undefined,
  };
}

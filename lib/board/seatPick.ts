import { SEAT_ZONES } from "@/lib/stadium/seats";
import { getStadiumTags, STADIUMS } from "@/lib/utils/stadiums";

/** 좌석 칸에 고른 값. 배치를 아는 구장은 구역·블록을, 모르는 구장은 manual을 쓴다. */
export type SeatPick = { zoneName: string; block: string; manual: string };

export const EMPTY_SEAT: SeatPick = { zoneName: "", block: "", manual: "" };

/** 태그에 붙은 구장 이름(옛 이름 포함)의 구장. */
export function stadiumByTag(tag: string | undefined) {
  return STADIUMS.find((s) => getStadiumTags(s.name).includes(tag ?? ""));
}

export function zonesOf(stadiumName: string) {
  return SEAT_ZONES[stadiumByTag(stadiumName)?.id ?? ""];
}

/** 글에 남길 좌석 이름. 다 고르지 않았으면 빈 문자열. */
export function seatLabelOf(stadiumName: string, pick: SeatPick) {
  const zones = zonesOf(stadiumName);
  if (!zones) return pick.manual.trim();
  const zone = zones.find((z) => z.name === pick.zoneName);
  if (!zone) return "";
  if (zone.blocks.length === 0) return zone.name;
  return zone.blocks.includes(pick.block) ? `${zone.name} ${pick.block}` : "";
}

/** 저장된 좌석 이름을 좌석 칸의 값으로 되돌린다. 목록에 없는 이름이면 구역은 비워 둔다. */
export function parseSeat(stadiumName: string, label: string): SeatPick {
  for (const zone of zonesOf(stadiumName) ?? []) {
    if (zone.blocks.length === 0 && label === zone.name) {
      return { ...EMPTY_SEAT, zoneName: zone.name };
    }
    const block = zone.blocks.find((b) => label === `${zone.name} ${b}`);
    if (block) return { ...EMPTY_SEAT, zoneName: zone.name, block };
  }
  return { ...EMPTY_SEAT, manual: label };
}

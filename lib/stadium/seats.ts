/** 좌석 구역 하나. blocks가 비어 있으면 번호 없이 구역만 고른다. 이름은 태그가 되므로 번호까지 20자 이내. */
export type SeatZone = { name: string; blocks: string[] };

const range = (from: number, to: number, prefix = "") =>
  Array.from({ length: to - from + 1 }, (_, i) => `${prefix}${from + i}`);

const zone = (name: string, blocks: string[] = []): SeatZone => ({
  name,
  blocks,
});

/**
 * 구장 id → 좌석 구역. 확인한 구장만 넣는다.
 * 대구는 2026-12-31에 받은 좌석 배치도의 구역 이름과 번호를 옮긴 것이고, 구단 안내와 대조하지는 않았다.
 */
export const SEAT_ZONES: Record<string, SeatZone[]> = {
  daegu: [
    zone("VIP석", range(1, 3)),
    zone("중앙테이블석", range(1, 3)),
    zone("1루 테이블석", range(1, 4)),
    zone("3루 테이블석", range(1, 4)),
    zone("1루 익사이팅석", range(1, 3)),
    zone("3루 익사이팅석", range(1, 3)),
    zone("블루존", range(1, 7)),
    zone("원정응원석", range(1, 5)),
    zone("1루 내야지정석", range(6, 12)),
    zone("3루 내야지정석", range(8, 12)),
    zone("SKY 상단", range(1, 31)),
    zone("SKY 하단"),
    zone("SKY 요기보존"),
    zone("외야지정석", [...range(1, 10, "LF"), ...range(1, 10, "RF")]),
    zone("외야미니테이블석", [
      ...range(1, 8, "ML"),
      "ML10",
      ...range(1, 8, "MR"),
      "MR10",
    ]),
    zone("외야테이블석", ["TL0", ...range(0, 10, "TR")]),
    zone("외야패밀리석", range(1, 2, "F")),
    zone("루프탑 테이블석"),
    zone("파티플로어석"),
    zone("잔디석"),
    zone("캠핑존"),
    zone("휠체어석"),
  ],
};

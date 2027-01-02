import { describe, expect, it } from "vitest";
import { EMPTY_SEAT, parseSeat, seatLabelOf } from "@/lib/board/seatPick";
import { SEAT_ZONES } from "@/lib/stadium/seats";
import { STADIUMS } from "@/lib/utils/stadiums";

describe("좌석 칸", () => {
  it("배치를 아는 구장의 모든 좌석 이름은 칸의 값으로 되돌렸다가 같은 이름이 된다", () => {
    for (const stadium of STADIUMS) {
      for (const zone of SEAT_ZONES[stadium.id] ?? []) {
        for (const block of zone.blocks.length ? zone.blocks : [""]) {
          const label = `${zone.name} ${block}`.trim();
          expect(
            seatLabelOf(stadium.name, parseSeat(stadium.name, label)),
          ).toBe(label);
        }
      }
    }
  });

  it("블록을 안 고르면 좌석 이름이 없다", () => {
    expect(
      seatLabelOf("대구삼성라이온즈파크", {
        ...EMPTY_SEAT,
        zoneName: "블루존",
      }),
    ).toBe("");
  });

  it("배치를 모르는 구장은 적은 글자를 쓴다", () => {
    const pick = parseSeat("서울올림픽주경기장", "1루 114블록");
    expect(seatLabelOf("서울올림픽주경기장", pick)).toBe("1루 114블록");
  });
});

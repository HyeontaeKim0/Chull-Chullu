import { describe, expect, it } from "vitest";
import {
  bodyWithoutTitle,
  matchTag,
  placeLine,
  seatParts,
  ticketStadium,
  titleFromContent,
  toPostTags,
} from "@/lib/board/postFields";

const game = {
  date: "2026-06-14",
  home: "samsung",
  away: "kia",
  homeScore: 5,
  awayScore: 3,
};

describe("제목", () => {
  it("본문의 첫 줄을 제목으로 쓰고, 길면 줄인다", () => {
    expect(titleFromContent("  첫 줄  \n둘째 줄")).toBe("첫 줄");
    expect(titleFromContent("가".repeat(50))).toBe(`${"가".repeat(40)}…`);
  });

  it("제목과 같은 첫 줄만 본문에서 뺀다", () => {
    expect(bodyWithoutTitle("첫 줄", "첫 줄\n둘째 줄")).toBe("둘째 줄");
    expect(bodyWithoutTitle("첫 줄", "첫 줄")).toBe("");
    expect(bodyWithoutTitle("다른 제목", "첫 줄\n둘째 줄")).toBe(
      "첫 줄\n둘째 줄",
    );
  });
});

describe("티켓에서 채우는 값", () => {
  it("구장과 경기 결과를 태그로 만든다", () => {
    expect(ticketStadium(game)).toBe("대구삼성라이온즈파크");
    expect(matchTag(game)).toBe("6.14 KIA 3:5 삼성");
  });

  it("2026시즌의 잠실 경기는 잠실야구장이다", () => {
    expect(ticketStadium({ home: "lg", date: "2026-06-14" })).toBe(
      "잠실야구장",
    );
    expect(ticketStadium({ home: "lg", date: "2027-04-01" })).toBe(
      "서울올림픽주경기장",
    );
  });

  it("빈 값과 겹치는 값은 빼고 20자로 자른다", () => {
    expect(toPostTags(["", "#구장", "구장 ", "가".repeat(25)])).toEqual([
      "구장",
      "가".repeat(20),
    ]);
  });
});

describe("장소 줄", () => {
  it("구장 이름만 도시로 줄여 한 줄로 잇는다", () => {
    expect(placeLine(["대구삼성라이온즈파크", "블루존 3"])).toBe(
      "대구 · 블루존 3",
    );
  });
});

describe("좌석 후기 태그", () => {
  it("구장·경기·좌석으로 나눈다", () => {
    expect(seatParts(["구장", "6.14 KIA 3:5 삼성", "블루존 3"])).toEqual({
      stadium: "구장",
      match: ["6.14 KIA 3:5 삼성"],
      seat: "블루존 3",
    });
    expect(seatParts(["구장"]).seat).toBeUndefined();
  });
});

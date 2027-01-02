import { describe, expect, it } from "vitest";
import {
  bodyWithoutTitle,
  placeLine,
  seatParts,
  titleFromContent,
  toPostTags,
} from "@/lib/board/postFields";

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

describe("태그", () => {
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

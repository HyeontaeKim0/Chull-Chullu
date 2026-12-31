import { describe, expect, it } from "vitest";
import { SEAT_ZONES } from "@/lib/stadium/seats";
import { STADIUMS } from "@/lib/utils/stadiums";
import { BOARD_POST_TAG_MAX } from "@/lib/validation/boardPost";

describe("좌석 구역", () => {
  it("있는 구장만 쓰고, 구역과 번호가 겹치지 않으며 태그 길이 안이다", () => {
    for (const [id, zones] of Object.entries(SEAT_ZONES)) {
      expect(STADIUMS.map((s) => s.id)).toContain(id);
      expect(new Set(zones.map((z) => z.name)).size).toBe(zones.length);
      for (const { name, blocks } of zones) {
        expect(new Set(blocks).size).toBe(blocks.length);
        for (const block of [...blocks, ""]) {
          expect(`${name} ${block}`.trim().length).toBeLessThanOrEqual(
            BOARD_POST_TAG_MAX,
          );
        }
      }
    }
  });
});

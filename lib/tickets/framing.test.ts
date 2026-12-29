import { describe, expect, it } from "vitest";
import { PHOTO_LIFT } from "@/components/tickets/art/themes/shared";
import {
  clampFraming,
  FRAME_H,
  FRAME_W,
  initialFraming,
  LIFT,
  MAX_ZOOM,
  outputRect,
  OUTPUT_H,
} from "@/lib/tickets/framing";

const wide = { width: 1600, height: 1200 };
const tall = { width: 900, height: 1600 };

/** 창 전체가 사진으로 덮였는지 */
const covers = (r: ReturnType<typeof outputRect>) =>
  r.left <= 0.001 &&
  r.left + r.width >= FRAME_W - 0.001 &&
  r.top <= LIFT + 0.001 &&
  r.top + r.height >= LIFT + FRAME_H - 0.001;

describe("사진 자리 맞추기", () => {
  it("테마가 사진을 올려 그리는 값과 같다", () => {
    expect(LIFT).toBe(PHOTO_LIFT);
  });

  it.each([wide, tall])("아무리 끌어도 창에 빈 곳이 없다 %o", (photo) => {
    for (const x of [-9999, 9999]) {
      for (const y of [-9999, 9999]) {
        const framing = clampFraming(photo, { zoom: 1.5, x, y });
        expect(covers(outputRect(photo, framing))).toBe(true);
      }
    }
  });

  it("배율은 1~3배를 벗어나지 않는다", () => {
    expect(clampFraming(wide, { zoom: 0.1, x: 0, y: 0 }).zoom).toBe(1);
    expect(clampFraming(wide, { zoom: 10, x: 0, y: 0 }).zoom).toBe(MAX_ZOOM);
  });

  it.each([wide, tall])("처음 모습은 예전 티켓과 같다 %o", (photo) => {
    const scale = Math.max(FRAME_W / photo.width, OUTPUT_H / photo.height);
    const rect = outputRect(photo, initialFraming(photo));
    // 예전: 300x432 칸의 가운데에 꽉 채운 뒤 48 올림. 저장 그림에서는 가운데 그대로다.
    expect(rect.width).toBeCloseTo(photo.width * scale);
    expect(rect.left).toBeCloseTo((FRAME_W - photo.width * scale) / 2);
    expect(rect.top).toBeCloseTo((OUTPUT_H - photo.height * scale) / 2);
  });
});

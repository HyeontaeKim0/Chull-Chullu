import { describe, expect, it } from "vitest";
import { detectPlatform, kakaoExternalUrl } from "./install";

const IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Version/18.0 Safari/604.1";

describe("detectPlatform", () => {
  it("아이폰, 아이패드, 안드로이드, 컴퓨터를 가린다", () => {
    expect(detectPlatform(IPHONE, 5)).toBe("ios");
    expect(detectPlatform("Mozilla/5.0 (Macintosh)", 5)).toBe("ios");
    expect(detectPlatform("Mozilla/5.0 (Macintosh)", 0)).toBe("desktop");
    expect(detectPlatform("Mozilla/5.0 (Linux; Android 15)", 5)).toBe(
      "android",
    );
  });

  it("앱 안의 브라우저는 따로 안내한다", () => {
    expect(detectPlatform(`${IPHONE} Instagram 300.0`, 5)).toBe("inapp");
    expect(detectPlatform(`${IPHONE} KAKAOTALK 11.0`, 5)).toBe("inapp");
  });
});

describe("kakaoExternalUrl", () => {
  const href = "https://example.com/board?sort=hot";

  it("카카오톡 안에서는 보던 주소를 그대로 외부 브라우저에 넘긴다", () => {
    expect(kakaoExternalUrl(`${IPHONE} KAKAOTALK 11.0`, href)).toBe(
      `kakaotalk://web/openExternal?url=${encodeURIComponent(href)}`,
    );
  });

  it("외부 브라우저와 다른 앱에서는 아무것도 하지 않는다", () => {
    expect(kakaoExternalUrl(IPHONE, href)).toBeNull();
    expect(kakaoExternalUrl(`${IPHONE} Instagram 300.0`, href)).toBeNull();
  });
});

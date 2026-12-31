import { describe, expect, it } from "vitest";
import { verifiedKakaoEmail } from "./kakaoEmail";

const profile = (extra: object) => ({
  kakao_account: { email: "fan@example.com", ...extra },
});

describe("verifiedKakaoEmail", () => {
  it("유효하고 인증된 이메일만 돌려준다", () => {
    expect(
      verifiedKakaoEmail(
        profile({ is_email_valid: true, is_email_verified: true }),
      ),
    ).toBe("fan@example.com");
  });

  it("인증되지 않았거나 만료된 이메일은 버린다", () => {
    expect(
      verifiedKakaoEmail(
        profile({ is_email_valid: true, is_email_verified: false }),
      ),
    ).toBeNull();
    expect(
      verifiedKakaoEmail(
        profile({ is_email_valid: false, is_email_verified: true }),
      ),
    ).toBeNull();
  });

  it("이메일 동의가 없으면 null", () => {
    expect(verifiedKakaoEmail({ id: 1 })).toBeNull();
    expect(verifiedKakaoEmail(undefined)).toBeNull();
  });
});

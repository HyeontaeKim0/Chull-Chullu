type KakaoProfile = {
  kakao_account?: {
    email?: string;
    is_email_valid?: boolean;
    is_email_verified?: boolean;
  };
};

/**
 * 카카오가 확인한 이메일만 쓴다. 확인되지 않은 주소를 저장하면
 * 그 주소의 진짜 주인이 구글로 가입하지 못하게 된다.
 */
export function verifiedKakaoEmail(profile: unknown): string | null {
  const account = (profile as KakaoProfile | null | undefined)?.kakao_account;
  if (!account?.email) return null;
  if (!account.is_email_valid || !account.is_email_verified) return null;
  return account.email;
}

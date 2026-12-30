/**
 * 통계에서 뺄 계정. 운영자가 테스트로 쓰는 부계정들이다.
 * 이메일은 저장소에 남기지 않으려고 환경 변수 STATS_EXCLUDE_EMAILS에 쉼표로 나눠 넣는다.
 */
export const excludedEmails = () =>
  (process.env.STATS_EXCLUDE_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);

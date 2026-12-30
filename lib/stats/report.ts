const sent = new Set<string>();

/** 브라우저에서 난 오류를 서버에 알린다. 같은 오류는 화면을 연 동안 한 번만 보낸다. */
export function reportError(error: unknown) {
  if (process.env.NODE_ENV !== "production") return;
  const err = error instanceof Error ? error : new Error(String(error));
  // 다른 출처 스크립트의 오류는 내용이 없고, 취소한 요청은 오류가 아니다.
  if (err.message === "Script error." || err.name === "AbortError") return;
  const key = `${err.name}:${err.message}`;
  if (sent.has(key) || sent.size >= 10) return;
  sent.add(key);
  void fetch("/api/errors", {
    method: "POST",
    keepalive: true,
    body: JSON.stringify({
      name: err.name,
      message: err.message,
      stack: err.stack ?? "",
      path: location.pathname,
    }),
  }).catch(() => {});
}

"use client";

import { useEffect } from "react";
import ErrorScreen from "@/components/common/ErrorScreen";
import { reportError } from "@/lib/stats/report";
import "./globals.css";

/** 최상위 layout까지 깨졌을 때. layout을 대신하므로 html과 body를 직접 그린다. */
export default function GlobalError({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
    // 서버에서 난 오류(digest)는 서버가 이미 기록했다.
    if (!error.digest) reportError(error);
  }, [error]);

  return (
    <html lang="ko">
      <body className="flex min-h-dvh flex-col">
        <title>문제가 생겼어요</title>
        <ErrorScreen
          title="문제가 생겼어요"
          message="잠시 뒤에 다시 시도해 주세요."
          onRetry={unstable_retry}
        />
      </body>
    </html>
  );
}

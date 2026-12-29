"use client";

import { useEffect } from "react";
import ErrorScreen from "@/components/common/ErrorScreen";

export default function Error({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <ErrorScreen
      title="문제가 생겼어요"
      message="잠시 뒤에 다시 시도해 주세요."
      onRetry={unstable_retry}
    />
  );
}

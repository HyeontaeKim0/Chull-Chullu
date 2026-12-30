"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { reportError } from "@/lib/stats/report";

const VISIT_KEY = "visit-date";

/** 화면 조회 수와 브라우저 오류를 모은다. 누구인지 알 수 있는 값은 보내지 않는다. */
export default function Tracker() {
  const pathname = usePathname();
  const { data: session } = useSession();
  // 운영자가 둘러본 것은 방문 통계에 넣지 않는다.
  const isAdmin = session?.user?.role === "ADMIN";

  useEffect(() => {
    const onError = (e: ErrorEvent) => reportError(e.error ?? e.message);
    const onRejection = (e: PromiseRejectionEvent) => reportError(e.reason);
    addEventListener("error", onError);
    addEventListener("unhandledrejection", onRejection);
    return () => {
      removeEventListener("error", onError);
      removeEventListener("unhandledrejection", onRejection);
    };
  }, []);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || isAdmin) return;
    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Seoul",
    }).format(new Date());
    let first = false;
    try {
      first = localStorage.getItem(VISIT_KEY) !== today;
      localStorage.setItem(VISIT_KEY, today);
    } catch {
      // 저장을 막아 둔 브라우저는 방문자 수에서 빠진다.
    }
    void fetch("/api/stats", {
      method: "POST",
      keepalive: true,
      body: JSON.stringify({ path: pathname, first }),
    }).catch(() => {});
  }, [pathname, isAdmin]);

  return null;
}

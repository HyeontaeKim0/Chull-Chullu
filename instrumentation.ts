import type { Instrumentation } from "next";

/** 서버에서 처리하지 못하고 밖으로 나온 오류를 기록한다. */
export const onRequestError: Instrumentation.onRequestError = async (
  error,
  request,
) => {
  // Prisma는 Node 서버에서만 쓸 수 있다.
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { recordError } = await import("@/lib/stats/record");
  const err = error as Error;
  const userAgent = request.headers["user-agent"];
  await recordError({
    source: "server",
    name: err.name || "Error",
    message: err.message || String(error),
    stack: err.stack ?? "",
    path: request.path,
    userAgent: Array.isArray(userAgent) ? userAgent[0] : (userAgent ?? ""),
  });
};

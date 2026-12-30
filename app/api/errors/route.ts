import { isBot } from "@/lib/stats/clean";
import { recordError } from "@/lib/stats/record";

const text = (value: unknown, max: number) =>
  typeof value === "string" ? value.slice(0, max) : "";

/** 브라우저에서 난 오류를 받는다. */
export async function POST(request: Request) {
  const userAgent = request.headers.get("user-agent") ?? "";
  const raw = await request.text();
  if (raw.length > 8000 || isBot(userAgent)) {
    return new Response(null, { status: 204 });
  }

  let body: Record<string, unknown> = {};
  try {
    body = JSON.parse(raw) ?? {};
  } catch {
    // 모양이 다른 요청은 버린다.
  }
  const message = text(body.message, 1000);
  if (message) {
    await recordError({
      source: "client",
      name: text(body.name, 60) || "Error",
      message,
      stack: text(body.stack, 4000),
      path: text(body.path, 200) || "/",
      userAgent,
    });
  }
  return new Response(null, { status: 204 });
}

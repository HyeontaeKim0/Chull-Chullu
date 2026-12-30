import { auth } from "@/auth";
import { isBot, isTrackedPage, normalizePath } from "@/lib/stats/clean";
import { excludedEmails } from "@/lib/stats/exclude";
import { recordView } from "@/lib/stats/record";

/** 화면 조회 한 건. 누구인지는 저장하지 않는다. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const path = typeof body?.path === "string" ? normalizePath(body.path) : "";
  if (isTrackedPage(path) && !isBot(request.headers.get("user-agent") ?? "")) {
    try {
      // 테스트 계정인지 볼 때만 로그인 정보를 확인한다.
      const email = (await auth())?.user?.email?.toLowerCase();
      if (!email || !excludedEmails().includes(email)) {
        await recordView(path, body.first === true);
      }
    } catch (error) {
      console.error("조회 수를 기록하지 못했어요", error);
    }
  }
  return new Response(null, { status: 204 });
}

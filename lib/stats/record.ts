import { createHash } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { getTodayKST } from "@/lib/utils/kstDate";
import { cleanMessage, cleanStack, deviceOf, normalizePath } from "./clean";

/** 서로 다른 오류는 여기까지만 쌓는다. 누가 마구 보내도 표가 끝없이 커지지 않는다. */
const MAX_ERRORS = 500;

export const todayKey = () => getTodayKST().toISOString().slice(0, 10);

/** 기록에 실패해도 원래 요청에는 영향을 주지 않는다. */
export async function recordError(input: {
  source: "server" | "client";
  name: string;
  message: string;
  stack: string;
  path: string;
  userAgent: string;
}) {
  try {
    const message = cleanMessage(input.name, input.message);
    const stack = cleanStack(input.stack);
    const path = normalizePath(input.path);
    const fingerprint = createHash("sha256")
      .update(`${input.source}|${message}|${path}`)
      .digest("hex");
    const data = { stack, device: deviceOf(input.userAgent) };

    const seen = await prisma.errorLog.updateMany({
      where: { fingerprint },
      data: { ...data, count: { increment: 1 }, lastSeen: new Date() },
    });
    if (seen.count > 0) return;
    if ((await prisma.errorLog.count()) >= MAX_ERRORS) return;
    await prisma.errorLog.create({
      data: { ...data, fingerprint, source: input.source, message, path },
    });
  } catch (error) {
    console.error("오류를 기록하지 못했어요", error);
  }
}

export async function recordView(path: string, firstToday: boolean) {
  const date = todayKey();
  await prisma.dailyPageView.upsert({
    where: { date_path: { date, path } },
    create: { date, path, views: 1 },
    update: { views: { increment: 1 } },
  });
  if (!firstToday) return;
  await prisma.dailyVisitor.upsert({
    where: { date },
    create: { date, count: 1 },
    update: { count: { increment: 1 } },
  });
}

/** API 안에서 잡아서 처리한 오류. catch에서 500을 돌려주기 전에 부른다. */
export async function recordCaught(error: unknown, path: string) {
  const err = error instanceof Error ? error : new Error(String(error));
  await recordError({
    source: "server",
    name: err.name,
    message: err.message,
    stack: err.stack ?? "",
    path,
    userAgent: "",
  });
}

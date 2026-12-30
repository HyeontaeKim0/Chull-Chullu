import { prisma } from "@/lib/prisma";
import { excludedEmails } from "@/lib/stats/exclude";
import { todayKey } from "@/lib/stats/record";

export const dynamic = "force-dynamic";

const DAYS = 14;

const kstDay = (at: Date) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(at);

export default async function AdminStatsPage() {
  const today = new Date(`${todayKey()}T00:00:00+09:00`);
  const days = Array.from({ length: DAYS }, (_, i) =>
    kstDay(new Date(today.getTime() - i * 86_400_000)),
  );
  const since = new Date(today.getTime() - (DAYS - 1) * 86_400_000);
  // 운영자와 테스트 계정이 만든 것, 떡밥 글은 세지 않는다.
  const createdAt = { gte: since };
  const select = { createdAt: true };
  const real = {
    role: "USER" as const,
    NOT: { email: { in: excludedEmails() } },
  };
  const byAuthor = { createdAt, author: real };

  const [visitors, views, users, posts, comments, tickets] = await Promise.all([
    prisma.dailyVisitor.findMany({ where: { date: { in: days } } }),
    prisma.dailyPageView.findMany({ where: { date: { in: days } } }),
    prisma.user.findMany({ where: { createdAt, ...real }, select }),
    prisma.boardPost.findMany({ where: byAuthor, select }),
    prisma.boardComment.findMany({ where: byAuthor, select }),
    prisma.ticket.findMany({
      where: { createdAt, user: real },
      select,
    }),
  ]);

  const countOn = (rows: { createdAt: Date | null }[], day: string) =>
    rows.filter((row) => row.createdAt && kstDay(row.createdAt) === day).length;
  const rows = days.map((day) => [
    day.slice(5).replace("-", "."),
    visitors.find((v) => v.date === day)?.count ?? 0,
    views
      .filter((v) => v.date === day)
      .reduce((sum, v) => sum + v.views, 0),
    countOn(users, day),
    countOn(posts, day),
    countOn(comments, day),
    countOn(tickets, day),
  ]);

  const byPage = new Map<string, number>();
  for (const view of views) {
    byPage.set(view.path, (byPage.get(view.path) ?? 0) + view.views);
  }
  const pages = [...byPage].sort((a, b) => b[1] - a[1]);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-bold text-neutral-800">방문·사용 통계</h1>
        <span className="text-sm text-neutral-400">
          최근 {DAYS}일 (한국 시간) · 운영자와 테스트 계정은 빠져요
        </span>
      </div>

      <Table
        head={["날짜", "방문", "조회", "가입", "글", "댓글", "티켓"]}
        rows={rows}
      />

      <h2 className="mt-8 mb-3 text-sm font-semibold text-neutral-600">
        많이 본 화면
      </h2>
      {pages.length === 0 ? (
        <p className="text-sm text-neutral-400">아직 쌓인 조회가 없어요.</p>
      ) : (
        <Table head={["화면", "조회"]} rows={pages} />
      )}
    </div>
  );
}

function Table({
  head,
  rows,
}: {
  head: string[];
  rows: (string | number)[][];
}) {
  return (
    <div className="overflow-x-auto rounded-xl border border-neutral-200 bg-white">
      <table className="w-full text-sm tabular-nums">
        <thead>
          <tr className="border-b border-neutral-200 text-xs text-neutral-400">
            {head.map((label, i) => (
              <th
                key={label}
                className={`px-3 py-2 font-medium ${i ? "text-right" : "text-left"}`}
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[0]} className="border-b border-neutral-100">
              {row.map((cell, i) => (
                <td
                  key={head[i]}
                  className={`px-3 py-2 whitespace-nowrap ${i ? "text-right" : ""}`}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

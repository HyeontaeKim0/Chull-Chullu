import { deleteErrorAction } from "@/lib/admin/errorActions";
import { prisma } from "@/lib/prisma";
import formatRelativeTime from "@/lib/utils/FormatRelativeTime";

export const dynamic = "force-dynamic";

export default async function AdminErrorsPage() {
  const errors = await prisma.errorLog.findMany({
    orderBy: { lastSeen: "desc" },
    take: 100,
  });

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-bold text-neutral-800">오류 기록</h1>
        <span className="text-sm text-neutral-400">
          최근에 난 순서 · {errors.length}종류
        </span>
      </div>

      {errors.length === 0 ? (
        <p className="rounded-xl border border-neutral-200 bg-white p-8 text-center text-sm text-neutral-400">
          쌓인 오류가 없어요.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {errors.map((error) => (
            <li
              key={error.id}
              className="rounded-xl border border-neutral-200 bg-white p-4"
            >
              <div className="flex items-center justify-between gap-2 text-xs text-neutral-400">
                <span>
                  {error.source === "server" ? "서버" : "브라우저"} ·{" "}
                  {error.path}
                  {error.device && ` · ${error.device}`} · {error.count}번 ·{" "}
                  {formatRelativeTime(error.lastSeen)}
                </span>
                <form action={deleteErrorAction}>
                  <input type="hidden" name="id" value={error.id} />
                  <button className="shrink-0 cursor-pointer rounded px-2 py-1 text-neutral-500 hover:bg-neutral-100">
                    지우기
                  </button>
                </form>
              </div>
              <p className="mt-2 text-sm font-semibold break-all text-neutral-800">
                {error.message}
              </p>
              {error.stack && (
                <details className="mt-2">
                  <summary className="cursor-pointer text-xs text-neutral-400">
                    호출 위치
                  </summary>
                  <pre className="mt-1 overflow-x-auto rounded bg-neutral-50 p-2 text-[11px] text-neutral-600">
                    {error.stack}
                  </pre>
                </details>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

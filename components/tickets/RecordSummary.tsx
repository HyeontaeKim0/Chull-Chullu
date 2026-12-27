/** 내가 직관한 경기의 승률과 승·무·패. 승률은 KBO처럼 무승부를 빼고 계산한다. */
export default function RecordSummary({
  count,
  color,
}: {
  count: { 승: number; 무: number; 패: number };
  color: string;
}) {
  const total = count.승 + count.무 + count.패;
  const decided = count.승 + count.패;
  const rate = decided ? Math.round((count.승 / decided) * 100) : null;
  const parts = [
    { label: "승", value: count.승, bar: color },
    { label: "무", value: count.무, bar: "#b8bfc9" },
    { label: "패", value: count.패, bar: "#e3e6ea" },
  ];

  return (
    <section className="rounded-2xl bg-white p-5" aria-label="내 직관 성적">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-xs text-[#8b95a1]">직관 {total}경기 · 승률</p>
          <p
            className="mt-1 font-title text-4xl leading-none"
            style={{ color }}
          >
            {rate === null ? "-" : rate}
            {rate !== null && <span className="ml-0.5 text-xl">%</span>}
          </p>
        </div>
        <dl className="flex gap-5 text-center">
          {parts.map(({ label, value }) => (
            <div key={label} className="flex flex-col-reverse gap-1">
              <dt className="text-xs text-[#8b95a1]">{label}</dt>
              <dd className="font-title text-2xl leading-none">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div
        className="mt-4 flex h-2 gap-0.5 overflow-hidden rounded-full"
        aria-hidden
      >
        {parts.map(
          ({ label, value, bar }) =>
            value > 0 && (
              <span key={label} style={{ flexGrow: value, background: bar }} />
            ),
        )}
      </div>
    </section>
  );
}

/** 직관 연도를 골라 본다. 빈 문자열은 전체. */
export default function YearFilter({
  years,
  value,
  onChange,
}: {
  years: string[];
  value: string;
  onChange: (year: string) => void;
}) {
  return (
    <div
      role="group"
      aria-label="연도별로 보기"
      className="flex shrink-0 gap-1.5 overflow-x-auto [scrollbar-width:none]"
    >
      {["", ...years].map((year) => (
        <button
          key={year}
          type="button"
          aria-pressed={year === value}
          onClick={() => onChange(year)}
          className={`shrink-0 cursor-pointer rounded-full border px-3.5 py-1.5 text-[13px] ${
            year === value
              ? "border-signature bg-signature font-bold text-white"
              : "border-line bg-white text-caption"
          }`}
        >
          {year ? `${year}년` : "전체"}
        </button>
      ))}
    </div>
  );
}

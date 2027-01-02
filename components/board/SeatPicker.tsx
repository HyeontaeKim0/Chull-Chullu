import { zonesOf, type SeatPick } from "@/lib/board/seatPick";
import { STADIUMS } from "@/lib/utils/stadiums";

/** 글쓰기·수정의 입력칸 모양 */
export const FIELD =
  "w-full min-w-0 border border-line rounded-lg px-4 py-3 text-sm text-ink placeholder-hint bg-white focus:outline-none focus:border-signature transition-colors";

export function StadiumSelect({
  value,
  onChange,
}: {
  value: string;
  onChange: (stadium: string) => void;
}) {
  return (
    <label className="flex flex-col gap-2 text-sm font-bold text-body">
      <span>
        구장 <span className="text-red-400">*</span>
      </span>
      <select
        aria-label="구장"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${FIELD} select-arrow font-normal`}
      >
        <option value="">구장을 골라 주세요</option>
        {STADIUMS.map((s) => (
          <option key={s.id} value={s.name}>
            {s.name}
          </option>
        ))}
      </select>
    </label>
  );
}

/** 좌석 칸. 배치를 아는 구장은 구역·블록을 고르고, 모르는 구장은 직접 적는다. */
export function SeatPicker({
  stadium,
  pick,
  onPick,
}: {
  stadium: string;
  pick: SeatPick;
  onPick: (pick: SeatPick) => void;
}) {
  const zones = zonesOf(stadium);

  if (!zones) {
    return (
      <label className="flex flex-col gap-2 text-sm font-bold text-body">
        <span>
          좌석 <span className="text-red-400">*</span>
        </span>
        <input
          value={pick.manual}
          onChange={(e) => onPick({ ...pick, manual: e.target.value })}
          maxLength={20}
          placeholder={
            stadium ? "예: 1루 내야 114블록" : "구장을 먼저 골라 주세요"
          }
          disabled={!stadium}
          className={`${FIELD} font-normal`}
        />
      </label>
    );
  }

  // 구장을 바꾸면 없는 선택은 비어 보인다.
  const zone = zones.find((z) => z.name === pick.zoneName);
  const block = zone?.blocks.includes(pick.block) ? pick.block : "";

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-bold text-body">
        좌석 <span className="text-red-400">*</span>
      </span>
      <div className="grid grid-cols-2 gap-2">
        <select
          aria-label="좌석 구역"
          value={zone?.name ?? ""}
          onChange={(e) =>
            onPick({ ...pick, zoneName: e.target.value, block: "" })
          }
          className={`${FIELD} select-arrow`}
        >
          <option value="">구역</option>
          {zones.map((z) => (
            <option key={z.name} value={z.name}>
              {z.name}
            </option>
          ))}
        </select>
        <select
          aria-label="좌석 블록"
          value={block}
          onChange={(e) => onPick({ ...pick, block: e.target.value })}
          disabled={!zone || zone.blocks.length === 0}
          className={`${FIELD} select-arrow disabled:text-hint`}
        >
          <option value="">
            {zone && zone.blocks.length === 0 ? "번호 없음" : "블록"}
          </option>
          {zone?.blocks.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { X } from "lucide-react";
import type { Game } from "@/lib/games/games";
import { findTeam } from "@/lib/utils/teams";
import { shortName, weekday } from "../shared/format";

const WEEK = ["월", "화", "수", "목", "금", "토", "일"];

/** 그 경기를 우리 팀 쪽에서 본 값 */
function mySide(game: Game, team: string) {
  const home = game.home === team;
  const mine = home ? game.homeScore : game.awayScore;
  const theirs = home ? game.awayScore : game.homeScore;
  const result =
    mine === null || theirs === null
      ? ""
      : mine > theirs
        ? "승"
        : mine < theirs
          ? "패"
          : "무";
  return {
    home,
    mine,
    theirs,
    result,
    opponent: shortName(home ? game.away : game.home),
  };
}

/** 다녀온 경기를 달력에서 고르는 전체 화면 */
export default function GameCalendarSheet({
  games,
  team,
  value,
  onSelect,
  onClose,
}: {
  games: Game[];
  team: string;
  value: string;
  onSelect: (id: string) => void;
  onClose: () => void;
}) {
  const [pickedId, setPickedId] = useState(value);
  const picked = games.find((g) => g.id === pickedId)!;
  const months = [...new Set(games.map((g) => g.date.slice(0, 7)))].sort();
  const [month, setMonth] = useState(picked.date.slice(0, 7));
  // 시즌이 둘 이상이면 월 앞에 연도를 붙인다.
  const manyYears = new Set(months.map((m) => m.slice(0, 4))).size > 1;
  const activeChip = useRef<HTMLButtonElement>(null);

  const [year, monthNumber] = month.split("-").map(Number);
  // 월요일부터 시작하는 달력의 앞쪽 빈칸 수
  const blanks =
    (new Date(Date.UTC(year, monthNumber - 1, 1)).getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  const sameDay = games.filter((g) => g.date === picked.date);
  const side = mySide(picked, team);

  useEffect(() => {
    const close = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", close);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", close);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  // 고른 달의 버튼이 가려지지 않게 가운데로 온다.
  useEffect(() => {
    activeChip.current?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [month]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="다녀온 경기 고르기"
      className="fixed inset-0 z-60 bg-white pt-[env(safe-area-inset-top)]"
      style={{ "--c": findTeam(team)!.color } as CSSProperties}
    >
      <div className="mx-auto flex h-full w-full max-w-md flex-col">
        <div className="flex items-center justify-between py-3 pr-3 pl-5">
          <b className="text-[17px]">다녀온 경기 고르기</b>
          <button
            type="button"
            autoFocus
            aria-label="닫기"
            onClick={onClose}
            className="cursor-pointer p-2 text-caption"
          >
            <X aria-hidden size={22} />
          </button>
        </div>

        <div className="flex shrink-0 gap-1.5 overflow-x-auto px-4 pb-3.5 [scrollbar-width:none]">
          {months.map((m) => (
            <button
              key={m}
              ref={m === month ? activeChip : undefined}
              type="button"
              aria-pressed={m === month}
              onClick={() => setMonth(m)}
              className={`shrink-0 cursor-pointer rounded-full border px-3 py-1.5 text-[13px] ${
                m === month
                  ? "border-signature bg-signature font-bold text-white"
                  : "border-line text-caption"
              }`}
            >
              {manyYears && `${m.slice(2, 4)}년 `}
              {Number(m.slice(5))}월
            </button>
          ))}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-3">
          <div className="grid grid-cols-7 gap-1 pb-3">
            {WEEK.map((day) => (
              <span
                key={day}
                className="pb-1 text-center text-[11px] text-caption"
              >
                {day}
              </span>
            ))}
            {Array.from({ length: blanks }, (_, i) => (
              <span key={`blank-${i}`} />
            ))}
            {Array.from({ length: days }, (_, i) => {
              const date = `${month}-${String(i + 1).padStart(2, "0")}`;
              const onDay = games.filter((g) => g.date === date);
              if (onDay.length === 0) {
                return (
                  <span
                    key={date}
                    className="h-16.5 pt-1.5 text-center text-[11px] text-hint"
                  >
                    {i + 1}
                  </span>
                );
              }
              const { home, opponent, result } = mySide(onDay[0], team);
              const chosen = picked.date === date;
              return (
                <button
                  key={date}
                  type="button"
                  aria-pressed={chosen}
                  aria-label={`${i + 1}일 ${opponent} ${home ? "홈" : "원정"} ${result}`}
                  onClick={() => !chosen && setPickedId(onDay[0].id)}
                  className={`flex h-16.5 cursor-pointer flex-col items-center gap-0.5 rounded-[10px] border-2 pt-1 ${
                    home
                      ? "bg-white"
                      : "bg-[color-mix(in_srgb,var(--c)_10%,white)]"
                  } ${
                    chosen
                      ? "border-[var(--c)]"
                      : home
                        ? "border-line"
                        : "border-transparent"
                  }`}
                >
                  <span className="text-[11px] text-body">{i + 1}</span>
                  <b className="text-xs">{opponent}</b>
                  <span
                    className={`text-[11px] font-bold ${result === "승" ? "text-[var(--c)]" : "text-caption"}`}
                  >
                    {onDay.length > 1 ? `${onDay.length}경기` : result}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="shrink-0 border-t border-line px-4 pt-3.5 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-center">
          <b className="block text-base">
            {Number(picked.date.slice(5, 7))}월 {Number(picked.date.slice(8))}일
            ({weekday(picked.date)}) · {side.opponent}{" "}
            {side.home ? "홈" : "원정"}
          </b>
          <span className="mt-0.5 block text-[13px] text-caption">
            {side.result
              ? `${shortName(team)} ${side.result} ${side.mine} : ${side.theirs}`
              : picked.time}
          </span>
          {sameDay.length > 1 && (
            <div className="mt-2 flex justify-center gap-2">
              {sameDay.map((g, i) => (
                <button
                  key={g.id}
                  type="button"
                  aria-pressed={g.id === pickedId}
                  onClick={() => setPickedId(g.id)}
                  className={`cursor-pointer rounded-full border px-3 py-1.5 text-[13px] ${
                    g.id === pickedId
                      ? "border-signature font-bold"
                      : "border-line text-caption"
                  }`}
                >
                  {i + 1}번째 경기 {g.time}
                </button>
              ))}
            </div>
          )}
          <button
            type="button"
            onClick={() => onSelect(pickedId)}
            className="mt-2.5 h-13 w-full cursor-pointer rounded-2xl bg-signature text-[15px] font-bold text-white transition-transform active:scale-95"
          >
            이 경기로 선택
          </button>
        </div>
      </div>
    </div>
  );
}

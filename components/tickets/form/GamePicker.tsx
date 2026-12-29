"use client";

import { useState } from "react";
import { ChevronRight } from "lucide-react";
import type { Game } from "@/lib/games/games";
import { shortName, weekday } from "../shared/format";
import GameCalendarSheet from "./GameCalendarSheet";

const monthLabel = (month: string) =>
  `${month.slice(0, 4)}년 ${Number(month.slice(5))}월`;

/** 한 줄: 날짜 · 상대 · 홈/원정 · 우리 팀 기준 승패와 점수 */
function Row({ game, team }: { game: Game; team: string }) {
  const home = game.home === team;
  const mine = home ? game.homeScore : game.awayScore;
  const theirs = home ? game.awayScore : game.homeScore;

  return (
    <span className="flex min-w-0 flex-1 items-center gap-3">
      <span className="w-12 shrink-0 text-center">
        <b className="block text-lg leading-6">{Number(game.date.slice(8))}</b>
        <span className="block text-xs text-[#8b95a1]">
          {weekday(game.date)}요일
        </span>
      </span>
      <span className="min-w-0 flex-1">
        <b className="block truncate text-[15px]">
          {shortName(home ? game.away : game.home)}
        </b>
        <span className="block text-xs text-[#8b95a1]">
          {home ? "홈" : "원정"}
        </span>
      </span>
      {mine === null || theirs === null ? (
        <span className="shrink-0 text-sm text-[#8b95a1]">{game.time}</span>
      ) : (
        <span
          className={`shrink-0 text-sm font-bold tabular-nums ${
            mine > theirs ? "text-signature" : "text-[#8b95a1]"
          }`}
        >
          {mine > theirs ? "승" : mine < theirs ? "패" : "무"} {mine}:{theirs}
        </span>
      )}
    </span>
  );
}

export default function GamePicker({
  games,
  team,
  value,
  onChange,
}: {
  games: Game[];
  team: string;
  value: string;
  onChange: (id: string) => void;
}) {
  const selected = games.find((g) => g.id === value)!;
  const [open, setOpen] = useState(false);

  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs text-[#8b95a1]">간 경기</span>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#e1e4e9] py-2 pr-3 pl-1 text-left"
      >
        <span className="w-full min-w-0">
          <span className="block pl-3 text-xs text-[#8b95a1]">
            {monthLabel(selected.date.slice(0, 7))}
          </span>
          <span className="flex">
            <Row game={selected} team={team} />
          </span>
        </span>
        <ChevronRight size={18} className="shrink-0 text-[#8b95a1]" />
      </button>

      {open && (
        <GameCalendarSheet
          games={games}
          team={team}
          value={value}
          onSelect={(id) => {
            onChange(id);
            setOpen(false);
          }}
          onClose={() => setOpen(false)}
        />
      )}
    </div>
  );
}

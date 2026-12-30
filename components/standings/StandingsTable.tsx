import { Crown } from "lucide-react";
import TeamMark from "@/components/team/TeamMark";
import {
  gamesBehind,
  winRate,
  type StandingRow,
} from "@/lib/standings/standings";
import { findTeam } from "@/lib/utils/teams";

export default function StandingsTable({
  rows,
  myTeam,
  champion,
}: {
  rows: StandingRow[];
  myTeam?: string;
  /** 한국시리즈 우승팀. 1위 자리에 올리고 팀 이름 옆에 왕관을 붙인다. */
  champion?: string;
}) {
  // 게임차는 순서를 바꾸기 전의 정규시즌 1위를 기준으로 한다.
  const leader = rows[0];
  const ordered = [...rows].sort(
    (a, b) => Number(b.team === champion) - Number(a.team === champion),
  );

  return (
    <div className="overflow-hidden rounded-2xl bg-white">
      <table className="w-full table-fixed text-sm">
        {/* 숫자 열은 폭을 고정하고 머리글과 값을 모두 가운데 정렬한다. */}
        <colgroup>
          <col className="w-9" />
          <col />
          <col className="w-9 max-[374px]:w-8" />
          <col className="w-9 max-[374px]:w-8" />
          <col className="w-9 max-[374px]:w-8" />
          <col className="w-14 max-[374px]:w-12" />
          <col className="w-14 max-[374px]:w-12" />
        </colgroup>
        <thead>
          <tr className="border-b border-line text-xs text-caption">
            <th className="py-2.5 pl-3 text-left font-medium"></th>
            <th className="py-2.5 pl-1 text-left font-medium"></th>
            <th className="py-2.5 text-center font-medium">승</th>
            <th className="py-2.5 text-center font-medium">패</th>
            <th className="py-2.5 text-center font-medium">무</th>
            <th className="py-2.5 text-center font-medium">승률</th>
            <th className="py-2.5 text-center font-medium">게임차</th>
          </tr>
        </thead>
        <tbody>
          {ordered.map((row, index) => {
            const team = findTeam(row.team);
            if (!team) return null;
            const mine = team.code === myTeam;
            const behind = gamesBehind(leader, row);

            return (
              <tr
                key={row.team}
                style={
                  mine ? { backgroundColor: `${team.color}14` } : undefined
                }
                className="border-b border-line last:border-b-0"
              >
                <td className="py-2.5 pl-3 font-bold tabular-nums">
                  {index + 1}
                </td>
                <td className="py-2.5 pl-1">
                  <span className="flex items-center gap-1.5">
                    <TeamMark team={team.code} size={28} />
                    {/* 아주 좁은 화면에서는 원 안의 팀 이름만 남긴다. */}
                    <span className="whitespace-nowrap font-semibold max-[359px]:sr-only">
                      {team.short}
                    </span>
                    {team.code === champion && (
                      <Crown
                        size={14}
                        aria-label="한국시리즈 우승"
                        className="shrink-0 text-[#d99a00]"
                        fill="currentColor"
                      />
                    )}
                  </span>
                </td>
                <td className="py-2.5 text-center tabular-nums">{row.wins}</td>
                <td className="py-2.5 text-center tabular-nums">
                  {row.losses}
                </td>
                <td className="py-2.5 text-center tabular-nums">{row.draws}</td>
                <td className="py-2.5 text-center font-semibold tabular-nums">
                  {winRate(row).toFixed(3)}
                </td>
                <td className="py-2.5 text-center tabular-nums text-caption">
                  {behind === 0 ? "-" : behind.toFixed(1)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

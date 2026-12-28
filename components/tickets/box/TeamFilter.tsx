import { findTeam } from "@/lib/utils/teams";
import { shortName } from "../shared/format";

/** 응원팀을 바꾼 적이 있으면, 어느 팀 때의 직관을 볼지 체크한다. */
export default function TeamFilter({
  teams,
  checked,
  onToggle,
}: {
  teams: string[];
  checked: string[];
  onToggle: (team: string) => void;
}) {
  return (
    <fieldset className="flex gap-4 overflow-x-auto px-1">
      <legend className="sr-only">응원팀별로 보기</legend>
      {teams.map((team) => (
        <label
          key={team}
          className="flex shrink-0 cursor-pointer items-center gap-1.5 py-1 text-sm"
        >
          <input
            type="checkbox"
            checked={checked.includes(team)}
            onChange={() => onToggle(team)}
            className="h-4 w-4"
            style={{ accentColor: findTeam(team)!.color }}
          />
          {shortName(team)}
        </label>
      ))}
    </fieldset>
  );
}

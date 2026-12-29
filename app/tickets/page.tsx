import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { auth } from "@/auth";
import GuestTickets from "@/components/tickets/box/GuestTickets";
import TicketBox from "@/components/tickets/TicketBox";
import { GAMES } from "@/lib/games/games";
import { mergeResults } from "@/lib/games/merge";
import { getStoredResults } from "@/lib/games/results";
import { prisma } from "@/lib/prisma";
import { getTodayKST } from "@/lib/utils/kstDate";
import { findTeam, TEAM_COOKIE } from "@/lib/utils/teams";

export const metadata: Metadata = {
  title: "티켓 박스",
  robots: { index: false },
};

export default async function TicketsPage({
  searchParams,
}: {
  searchParams: Promise<{ game?: string }>;
}) {
  const session = await auth();
  const userId = session?.user?.id;

  // 로그인 전에는 견본만 보여 준다. 미리 고른 응원팀이 있으면 그 팀부터.
  if (!userId) {
    const chosen = (await cookies()).get(TEAM_COOKIE)?.value;
    return (
      <div className="flex flex-1 font-sans w-full">
        <div className="flex flex-col gap-4 w-full max-w-md mx-auto px-4 py-5 md:py-10">
          <GuestTickets team={findTeam(chosen)?.code ?? ""} />
        </div>
      </div>
    );
  }

  const team = findTeam(session.user.team);
  const { game } = await searchParams;
  const today = getTodayKST().toISOString().slice(0, 10);

  const tickets = await prisma.ticket.findMany({
    where: { userId },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    omit: { userId: true, createdAt: true },
  });
  // 티켓으로 만들 수 있는 경기: 응원팀의 지난 경기(오늘 포함). 최근 것부터.
  const games = team
    ? mergeResults(GAMES, await getStoredResults())
        .filter(
          (g) =>
            (g.home === team.code || g.away === team.code) &&
            g.date <= today &&
            !g.canceled,
        )
        .reverse()
    : [];

  return (
    <div className="flex flex-1 font-sans w-full">
      <div className="flex flex-col gap-4 w-full max-w-md mx-auto px-4 py-5 md:py-10">
        {team ? (
          <TicketBox
            tickets={tickets}
            games={games}
            team={team.code}
            initialGameId={game}
          />
        ) : (
          <p className="text-center text-sm text-[#737373]">
            <Link href="/team" className="font-bold underline">
              응원팀을 고르면
            </Link>{" "}
            직관 티켓을 만들 수 있어요.
          </p>
        )}
      </div>
    </div>
  );
}

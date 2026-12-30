import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { auth } from "@/auth";
import HomeSwitch from "@/components/navBar/HomeSwitch";
import InstallBanner from "@/components/install/InstallBanner";
import GameCalendar from "@/components/calendar/GameCalendar";
import { parseSeason } from "@/components/calendar/Season";
import TeamPicker from "@/components/team/TeamPicker";
import { getStoredResults } from "@/lib/games/results";
import { getTodayKST } from "@/lib/utils/kstDate";
import { findTeam, TEAM_COOKIE } from "@/lib/utils/teams";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "캘린더",
  alternates: {
    canonical: "/home",
  },
};

// 메인 탭. 비로그인도 사용할 수 있으므로 로그인 검사를 하지 않는다.
export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ season?: string }>;
}) {
  const previewSeason = parseSeason((await searchParams).season);
  const today = getTodayKST().toISOString().slice(0, 10);
  const session = await auth();
  const team = findTeam(
    session?.user?.team ?? (await cookies()).get(TEAM_COOKIE)?.value,
  );

  const results = team ? await getStoredResults() : [];

  // 비로그인은 티켓이 없다.
  const tickets = session?.user?.id
    ? await prisma.ticket.findMany({
        where: { userId: session.user.id },
        select: { gameId: true },
      })
    : [];

  return (
    <div className="flex flex-1 font-sans w-full">
      <div className="flex flex-col gap-3 w-full max-w-3xl mx-auto px-4 py-5 md:py-10 md:px-6">
        {team && <HomeSwitch current="/home" className="hidden w-60 md:flex" />}
        {team ? (
          <>
            <div className="flex items-center justify-between gap-2">
              <h1 className="text-xl md:text-2xl text-text-signature font-title font-normal">
                {team.name} 캘린더
              </h1>
              <Link href="/team" className="text-sm text-caption underline">
                팀 변경
              </Link>
            </div>
            {/* <p className="rounded-sm bg-[#f5f5f5] px-3 py-2 text-sm font-semibold">
              2027 일정은 8월 29일까지(팀당 135경기)만 발표됐어요. 나머지와 경기 시간은 발표되면 올릴게요.
            </p> */}
            <InstallBanner />
            <GameCalendar
              key={team.code}
              teamCode={team.code}
              today={today}
              results={results}
              ticketGameIds={tickets.map((ticket) => ticket.gameId)}
              previewSeason={previewSeason}
            />
          </>
        ) : (
          <>
            <h1 className="text-xl md:text-2xl text-text-signature font-title font-normal">
              응원팀을 골라주세요
            </h1>
            <TeamPicker />
          </>
        )}
      </div>
    </div>
  );
}

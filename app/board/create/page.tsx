import { Suspense } from "react";
import { auth } from "@/auth";
import WritePostForm from "@/components/board/WritePostForm";
import { prisma } from "@/lib/prisma";

export default async function CreateBoardPage() {
  // 로그인과 응원팀은 layout에서 확인한다.
  const userId = (await auth())?.user?.id;
  const tickets = userId
    ? await prisma.ticket.findMany({
        where: { userId },
        orderBy: { date: "desc" },
        take: 20,
        select: {
          id: true,
          date: true,
          home: true,
          away: true,
          homeScore: true,
          awayScore: true,
          seat: true,
        },
      })
    : [];

  // useSearchParams는 Suspense 안에서 써야 한다.
  return (
    <Suspense>
      <WritePostForm tickets={tickets} />
    </Suspense>
  );
}

import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { deleteBoardImages } from "@/lib/services/cloudinaryService";
import { isWeather, LIMITS } from "@/lib/tickets/ticket";

type Context = { params: Promise<{ id: string }> };

const unauthorized = () =>
  NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
const notFound = () =>
  NextResponse.json({ error: "티켓이 없어요." }, { status: 404 });

// PATCH /api/tickets/[id] — 날씨나 큰 글자 바꾸기
export async function PATCH(request: Request, { params }: Context) {
  const session = await auth();
  if (!session?.user?.id) return unauthorized();

  const body = await request.json().catch(() => null);
  const data: { weather?: string; headline?: string } = {};
  if (isWeather(body?.weather)) data.weather = body.weather;
  if (typeof body?.headline === "string") {
    const headline = body.headline.trim();
    if (headline.length > LIMITS.headline) {
      return NextResponse.json(
        { error: "글자 수가 너무 많아요." },
        { status: 400 },
      );
    }
    data.headline = headline;
  }
  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: "바꿀 내용이 없어요." }, { status: 400 });
  }
  // 본인 티켓만 바뀌도록 조건에 userId를 함께 건다.
  const { count } = await prisma.ticket.updateMany({
    where: { id: (await params).id, userId: session.user.id },
    data,
  });
  return count ? NextResponse.json({ success: true }) : notFound();
}

// DELETE /api/tickets/[id]
export async function DELETE(_request: Request, { params }: Context) {
  const session = await auth();
  if (!session?.user?.id) return unauthorized();

  const where = { id: (await params).id, userId: session.user.id };
  const ticket = await prisma.ticket.findFirst({
    where,
    select: { image: true },
  });
  const { count } = await prisma.ticket.deleteMany({ where });
  if (!count) return notFound();

  // 티켓은 이미 지워졌다. 사진 삭제가 실패해도 기록만 남긴다.
  try {
    await deleteBoardImages([ticket?.image ?? ""]);
  } catch (error) {
    console.error("티켓 삭제 후 사진 삭제 실패", error);
  }
  return NextResponse.json({ success: true });
}

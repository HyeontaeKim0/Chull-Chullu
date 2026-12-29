import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { deleteBoardImages } from "@/lib/services/cloudinaryService";
import { parseTicketEdit } from "@/lib/tickets/ticket";

type Context = { params: Promise<{ id: string }> };

const unauthorized = () =>
  NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
const notFound = () =>
  NextResponse.json({ error: "티켓이 없어요." }, { status: 404 });

// PATCH /api/tickets/[id] — 날씨, 좌석, 선발, 메모, 큰 글자 바꾸기
export async function PATCH(request: Request, { params }: Context) {
  const session = await auth();
  if (!session?.user?.id) return unauthorized();

  const edit = parseTicketEdit(await request.json().catch(() => null));
  if (!edit.ok) {
    return NextResponse.json({ error: edit.error }, { status: 400 });
  }
  // 본인 티켓만 바뀌도록 조건에 userId를 함께 건다.
  const { count } = await prisma.ticket.updateMany({
    where: { id: (await params).id, userId: session.user.id },
    data: edit.value,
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

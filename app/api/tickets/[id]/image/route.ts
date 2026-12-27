import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import {
  deleteBoardImages,
  ImageValidationError,
  uploadTicketImage,
} from "@/lib/services/cloudinaryService";

type Context = { params: Promise<{ id: string }> };

const fail = (error: string, status: number) =>
  NextResponse.json({ error }, { status });

/** 예전 사진 지우기. 실패해도 요청은 성공으로 두고 기록만 남긴다. */
async function discard(url: string) {
  try {
    await deleteBoardImages([url]);
  } catch (error) {
    console.error("티켓 사진 삭제 실패", error);
  }
}

/** 본인 티켓의 사진을 바꾼다. 티켓이 없으면 null. */
async function replaceImage(id: string, userId: string, image: string) {
  const where = { id, userId };
  const before = await prisma.ticket.findFirst({
    where,
    select: { image: true },
  });
  const { count } = await prisma.ticket.updateMany({ where, data: { image } });
  return count && before ? before.image : null;
}

// PUT /api/tickets/[id]/image — 직관 사진 넣기·바꾸기
export async function PUT(request: Request, { params }: Context) {
  const session = await auth();
  if (!session?.user?.id) return fail("로그인이 필요합니다.", 401);
  const userId = session.user.id;
  const { id } = await params;

  // 남의 티켓이나 없는 티켓에는 올리지 않는다.
  if (!(await prisma.ticket.count({ where: { id, userId } }))) {
    return fail("티켓이 없어요.", 404);
  }

  try {
    // 주소를 받지 않고 파일만 받아 서버가 올린다. 남의 사진 주소를 넣을 수 없다.
    const file = (await request.formData()).get("file");
    if (!(file instanceof File)) return fail("사진을 골라 주세요.", 400);

    const image = await uploadTicketImage(file);
    const old = await replaceImage(id, userId, image);
    if (old === null) {
      await discard(image);
      return fail("티켓이 없어요.", 404);
    }
    await discard(old);
    return NextResponse.json({ image });
  } catch (error) {
    if (error instanceof ImageValidationError) return fail(error.message, 400);
    console.error("티켓 사진 업로드 실패", error);
    return fail("사진을 올리지 못했어요.", 500);
  }
}

// DELETE /api/tickets/[id]/image — 사진 빼고 구장 그림으로
export async function DELETE(_request: Request, { params }: Context) {
  const session = await auth();
  if (!session?.user?.id) return fail("로그인이 필요합니다.", 401);

  const old = await replaceImage((await params).id, session.user.id, "");
  if (old === null) return fail("티켓이 없어요.", 404);
  await discard(old);
  return NextResponse.json({ success: true });
}

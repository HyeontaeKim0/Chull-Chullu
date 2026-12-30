"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin/requireAdmin";
import { prisma } from "@/lib/prisma";

/** 고친 오류를 목록에서 지운다. 다시 나면 새로 쌓인다. */
export async function deleteErrorAction(formData: FormData) {
  await requireAdmin();
  await prisma.errorLog.deleteMany({
    where: { id: String(formData.get("id")) },
  });
  revalidatePath("/admin/errors");
}

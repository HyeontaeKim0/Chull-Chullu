const MAX_SIDE = 1200;

/**
 * 휴대폰 사진을 올리기 전에 줄인다. 배포 환경의 요청 크기 제한을 넘지 않고,
 * 다시 그려 저장하므로 촬영 위치 같은 정보도 빠진다.
 */
export async function resizePhoto(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file, {
    imageOrientation: "from-image",
  });
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d")!;
  // JPEG에는 투명이 없다.
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.85),
  );
  if (!blob) throw new Error("사진을 줄이지 못했어요.");
  return new File([blob], "ticket.jpg", { type: "image/jpeg" });
}

"use client";

import { useState } from "react";
import Image from "next/image";
import { getOptimizedCloudinaryUrl } from "@/lib/utils/cloudinary";

export const stadiumArt = (code: string) => `/stadiums/${code}.webp`;
/** 티켓에 쓰는 직관 사진 주소. 미리 받기와 화면이 같은 주소를 써야 한다. */
export const ticketPhoto = (url: string) =>
  getOptimizedCloudinaryUrl(url, { width: 1200 });

/** 구장 그림. 다 받기 전에는 같은 자리에서 뼈대가 깜빡인다. */
export default function StadiumArt({
  code,
  className,
}: {
  code: string;
  className: string;
}) {
  const [done, setDone] = useState(false);

  return (
    <Image
      src={stadiumArt(code)}
      alt=""
      width={406}
      height={245}
      unoptimized
      onLoad={() => setDone(true)}
      // 받지 못해도 계속 깜빡이지는 않는다.
      onError={() => setDone(true)}
      className={`${className} ${done ? "" : "animate-pulse rounded-2xl bg-white/25"}`}
    />
  );
}

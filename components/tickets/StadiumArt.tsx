"use client";

import { useState } from "react";
import Image from "next/image";

export const stadiumArt = (code: string) => `/stadiums/${code}.webp`;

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

"use client";

import { usePathname } from "next/navigation";
import { STANDINGS_ATTRIBUTION } from "@/lib/standings/source";

/** 순위 공급처 출처. 공급처 조건이라 순위 화면의 푸터에만 둔다. */
export default function StandingsCredit() {
  if (usePathname() !== "/standings") return null;
  return (
    <a
      href={STANDINGS_ATTRIBUTION.url}
      target="_blank"
      rel="noopener noreferrer"
      className="underline"
    >
      {STANDINGS_ATTRIBUTION.text}
    </a>
  );
}

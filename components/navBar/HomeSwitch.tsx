"use client";

import Link from "next/link";
import { scrollTop } from "./scrollTop";

const TABS = [
  { href: "/home", label: "캘린더" },
  { href: "/standings", label: "순위" },
] as const;

/** 캘린더와 순위를 오가는 위쪽 토글. */
export default function HomeSwitch({
  current,
  className = "",
}: {
  current: (typeof TABS)[number]["href"];
  className?: string;
}) {
  return (
    <div
      role="tablist"
      className={`flex rounded-full bg-[#e8eaee] p-0.5 ${className}`}
    >
      {TABS.map((tab) => {
        const active = tab.href === current;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            onClick={scrollTop}
            role="tab"
            aria-selected={active}
            className={`flex-1 rounded-full py-1 text-center text-[13px] font-semibold transition-colors ${
              active
                ? "bg-white text-signature shadow-sm"
                : "text-caption hover:text-ink"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import SSOModal, { useOverlayState } from "@/components/auth/SSOModal";
import { isNavActive, navItems } from "./navItems";
import { scrollTop } from "./scrollTop";

const navItemClassName =
  "group flex flex-col items-center justify-center gap-0.5 flex-1 h-full active:bg-[#f5f5f5] transition-colors";

export default function BottomNav() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const loginModalState = useOverlayState();
  // 방금 누른 탭. 아이콘이 한 번 눌렸다 돌아온다.
  const [tapped, setTapped] = useState<string | null>(null);
  const tapProps = (href: string) => ({
    className: `flex ${tapped === href ? "motion-safe:animate-tap" : ""}`,
    onAnimationEnd: () => setTapped(null),
  });

  return (
    <>
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-line pb-[max(env(safe-area-inset-bottom),0.75rem)] md:hidden">
        <div className="flex items-center justify-around h-16">
          {navItems.map((item) => {
            const isActive = isNavActive(item.href, pathname);
            const Icon = isActive ? item.filledIcon : item.icon;

            if (item.requiresAuth && !session) {
              return (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => {
                    setTapped(item.href);
                    loginModalState.open();
                  }}
                  className={navItemClassName}
                >
                  <span {...tapProps(item.href)}>
                    <Icon className="text-caption group-active:text-signature" />
                  </span>
                  <span className="text-[10px] font-semibold text-caption group-active:text-signature">
                    {item.label}
                  </span>
                </button>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => {
                  setTapped(item.href);
                  scrollTop();
                }}
                className={navItemClassName}
              >
                <span {...tapProps(item.href)}>
                  <Icon
                    className={
                      isActive
                        ? "text-signature"
                        : "text-caption group-active:text-signature"
                    }
                  />
                </span>
                <span
                  className={`text-[10px] font-semibold ${
                    isActive
                      ? "text-signature"
                      : "text-caption group-active:text-signature"
                  }`}
                >
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
      <SSOModal state={loginModalState} />
    </>
  );
}

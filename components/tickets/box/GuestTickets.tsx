"use client";

import SSOModal, { useOverlayState } from "@/components/auth/SSOModal";
import EmptyTicket from "./EmptyTicket";

/** 로그인 전: 견본 티켓은 넘겨 볼 수 있고, 만들려면 로그인한다. */
export default function GuestTickets({ team }: { team: string }) {
  const loginModalState = useOverlayState();

  return (
    <>
      <EmptyTicket team={team} ready />
      <button
        type="button"
        onClick={loginModalState.open}
        className="h-13 cursor-pointer rounded-2xl bg-signature font-title text-base text-white transition-transform active:scale-95"
      >
        로그인하고 만들기
      </button>
      <SSOModal state={loginModalState} />
    </>
  );
}

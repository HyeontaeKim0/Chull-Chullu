"use client";

import { useEffect, useState } from "react";
import { SERVICE_NAME } from "@/lib/brand";
import Link from "next/link";
import { Modal, useOverlayState } from "@heroui/react";
import type { UseOverlayStateReturn } from "@heroui/react";
import { getProviders, signIn } from "next-auth/react";

export { useOverlayState };
export type { UseOverlayStateReturn };

interface SSOModalProps {
  state: UseOverlayStateReturn;
}

export default function SSOModal({ state }: SSOModalProps) {
  // 키가 없는 환경에서는 카카오 버튼을 보이지 않는다.
  const [hasKakao, setHasKakao] = useState(false);
  useEffect(() => {
    if (state.isOpen) {
      void getProviders().then((providers) => setHasKakao(!!providers?.kakao));
    }
  }, [state.isOpen]);

  const handleSignIn = (provider: "google" | "kakao") => {
    signIn(provider, {
      // 길목 페이지가 응원팀 유무를 보고 원래 화면이나 팀 선택으로 보낸다.
      callbackUrl: `/auth/after?next=${encodeURIComponent(
        window.location.pathname + window.location.search,
      )}`,
    });
  };

  return (
    <Modal state={state}>
      <Modal.Backdrop isDismissable>
        <Modal.Container placement="center" size="sm">
          <Modal.Dialog className="bg-[#ffffff] rounded-2xl p-8">
            <Modal.Header className="flex justify-end">
              <Modal.CloseTrigger className="text-caption hover:text-ink transition-colors text-xl" />
            </Modal.Header>

            <Modal.Body className="flex flex-col items-center gap-6 pb-4">
              <span className="font-title text-4xl text-signature">
                {SERVICE_NAME}
              </span>

              <div className="flex flex-col items-center gap-1 text-center">
                <Modal.Heading className="text-lg font-bold text-ink">
                  로그인이 필요해요
                </Modal.Heading>
                <p className="text-sm text-caption">
                  {SERVICE_NAME}를 이용하려면 먼저 로그인해 주세요.
                </p>
              </div>

              {hasKakao && (
                <button
                  type="button"
                  onClick={() => handleSignIn("kakao")}
                  className="-mb-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#fee500] px-6 py-3 text-sm font-semibold text-[#191919] transition-colors hover:brightness-95"
                >
                  <svg
                    viewBox="0 0 24 24"
                    aria-hidden
                    className="h-5 w-5 shrink-0"
                  >
                    <path
                      d="M12 4C6.9 4 2.8 7.2 2.8 11.2c0 2.6 1.7 4.8 4.3 6.1l-.9 3.3c-.1.3.3.6.6.4l3.9-2.6c.4 0 .9.1 1.3.1 5.1 0 9.2-3.2 9.2-7.3S17.1 4 12 4Z"
                      fill="currentColor"
                    />
                  </svg>
                  카카오로 시작하기
                </button>
              )}
              <button
                type="button"
                onClick={() => handleSignIn("google")}
                className="flex items-center gap-2 w-full justify-center rounded-2xl bg-signature px-6 py-3 text-sm font-semibold text-white hover:brightness-90 transition-colors cursor-pointer"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0">
                  <path
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1Z"
                    fill="#4285F4"
                  />
                  <path
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z"
                    fill="#34A853"
                  />
                  <path
                    d="M5.84 14.09a6.49 6.49 0 0 1 0-4.17V7.07H2.18a10.96 10.96 0 0 0 0 9.86l3.66-2.84Z"
                    fill="#FBBC05"
                  />
                  <path
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53Z"
                    fill="#EA4335"
                  />
                </svg>
                Google로 시작하기
              </button>
              <p className="text-center text-xs text-caption">
                시작하면{" "}
                <Link href="/terms" className="underline">
                  이용약관
                </Link>
                과{" "}
                <Link href="/privacy" className="underline">
                  개인정보처리방침
                </Link>
                에 동의한 것으로 봐요.
              </p>
            </Modal.Body>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}

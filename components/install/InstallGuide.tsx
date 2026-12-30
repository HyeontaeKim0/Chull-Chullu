"use client";

import { useState, type ReactNode } from "react";
import { Modal, type UseOverlayStateReturn } from "@heroui/react";
import { Share } from "lucide-react";
import { useInstallPlatform, useInstallPrompt } from "./useInstall";

/** 홈 화면에 추가하는 방법. 기기에 맞는 순서만 보여 준다. */
export default function InstallGuide({
  state,
}: {
  state: UseOverlayStateReturn;
}) {
  const platform = useInstallPlatform();
  const install = useInstallPrompt();
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(location.origin);
      setCopied(true);
    } catch {
      prompt("아래 주소를 복사해 주세요.", location.origin);
    }
  };

  const steps: ReactNode[] =
    platform === "ios"
      ? [
          <>
            브라우저의 <b>공유 버튼</b>
            <Share
              aria-label=""
              className="mx-1 inline h-4 w-4 align-text-bottom"
            />
            을 눌러요. 안 보이면 <b>···</b> 버튼 안에 있어요.
          </>,
          <>
            <b>홈 화면에 추가</b>를 눌러요. 안 보이면 목록을 아래로 내려요.
          </>,
          <>
            오른쪽 위의 <b>추가</b>를 누르면 끝이에요.
          </>,
        ]
      : platform === "inapp"
        ? [
            <>
              화면 위쪽의 <b>···</b> 버튼을 눌러요.
            </>,
            <>
              <b>외부 브라우저에서 열기</b>를 눌러요.
            </>,
            <>
              열린 화면에서 <b>홈 화면에 추가 · 방법 보기</b>를 다시 눌러
              주세요.
            </>,
          ]
        : [
            <>
              브라우저 오른쪽 위의 <b>메뉴(⋮)</b>를 눌러요.
            </>,
            <>
              <b>홈 화면에 추가</b> 또는 <b>앱 설치</b>를 눌러요.
            </>,
          ];

  const action =
    platform === "inapp"
      ? {
          label: copied ? "복사했어요" : "메뉴가 없으면 주소 복사",
          run: copy,
        }
      : platform === "android" && install
        ? { label: "바로 추가하기", run: install }
        : null;

  return (
    <Modal state={state}>
      <Modal.Backdrop isDismissable>
        <Modal.Container placement="center" size="sm">
          <Modal.Dialog className="rounded-2xl bg-white p-6">
            <Modal.Header className="flex justify-end">
              <Modal.CloseTrigger className="text-xl text-caption" />
            </Modal.Header>
            <Modal.Body className="flex flex-col gap-4">
              <Modal.Heading className="text-center text-lg font-bold text-ink">
                홈 화면에 추가하기
              </Modal.Heading>
              <ol className="flex flex-col gap-3">
                {steps.map((step, i) => (
                  <li key={i} className="flex gap-3 text-sm text-body">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-signature text-xs font-bold text-white">
                      {i + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
              {action && (
                <button
                  type="button"
                  onClick={() => void action.run()}
                  className="h-12 cursor-pointer rounded-2xl bg-signature text-sm font-bold text-white"
                >
                  {action.label}
                </button>
              )}
            </Modal.Body>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}

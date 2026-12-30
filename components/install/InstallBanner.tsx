"use client";

import { useOverlayState } from "@heroui/react";
import { X } from "lucide-react";
import InstallGuide from "./InstallGuide";
import { useBannerClosed, useInstallPlatform } from "./useInstall";

/** 캘린더 위의 한 줄 안내. 닫으면 그 기기에서는 다시 보이지 않는다. */
export default function InstallBanner() {
  const platform = useInstallPlatform();
  const [closed, close] = useBannerClosed();
  const guide = useOverlayState();

  if (!platform || closed) return null;

  return (
    <div className="flex items-center rounded-2xl bg-white pl-4 text-[13px]">
      <button
        type="button"
        onClick={guide.open}
        className="flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-2 py-3 text-left"
      >
        <span className="text-body">홈 화면에 추가하면 앱처럼 열려요 :)</span>
        <b className="shrink-0">방법 보기</b>
      </button>
      <button
        type="button"
        aria-label="안내 닫기"
        onClick={close}
        className="cursor-pointer py-3 pr-3 pl-2.5 text-hint"
      >
        <X aria-hidden size={18} />
      </button>
      <InstallGuide state={guide} />
    </div>
  );
}

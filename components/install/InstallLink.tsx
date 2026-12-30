"use client";

import { useOverlayState } from "@heroui/react";
import InstallGuide from "./InstallGuide";
import { useInstallPlatform } from "./useInstall";

/** 배너를 닫았거나 나중에 마음이 생긴 사람이 다시 찾는 곳. */
export default function InstallLink() {
  const platform = useInstallPlatform();
  const guide = useOverlayState();

  if (!platform) return null;

  return (
    <>
      <button
        type="button"
        onClick={guide.open}
        className="cursor-pointer underline"
      >
        홈 화면에 추가
      </button>
      <InstallGuide state={guide} />
    </>
  );
}

"use client";

import { useEffect } from "react";
import { kakaoExternalUrl } from "@/lib/install";

/** 카카오톡에서 링크를 누르면 홈 화면 추가와 로그인이 되는 외부 브라우저로 넘긴다. */
export default function KakaoEscape() {
  useEffect(() => {
    const url = kakaoExternalUrl(navigator.userAgent, window.location.href);
    if (url) window.location.href = url;
  }, []);

  return null;
}

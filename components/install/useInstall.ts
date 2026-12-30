"use client";

import { useSyncExternalStore } from "react";
import { detectPlatform, type InstallPlatform } from "@/lib/install";

/** 안드로이드 크롬이 주는 설치 창. 한 번만 띄울 수 있다. */
type InstallPrompt = Event & { prompt: () => Promise<unknown> };

const CLOSED_KEY = "install-banner-closed";
const listeners = new Set<() => void>();
const changed = () => listeners.forEach((listener) => listener());
let savedPrompt: InstallPrompt | null = null;

// 화면이 그려지기 전에 올 수 있어 파일을 읽자마자 받아 둔다.
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    savedPrompt = event as InstallPrompt;
    changed();
  });
  window.addEventListener("appinstalled", () => {
    savedPrompt = null;
    changed();
  });
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

/** 안내를 보여 줄 기기. 이미 홈 화면에서 열었거나 컴퓨터면 null. 서버에서도 null이다. */
export function useInstallPlatform() {
  return useSyncExternalStore<Exclude<InstallPlatform, "desktop"> | null>(
    subscribe,
    () => {
      const standalone =
        window.matchMedia("(display-mode: standalone)").matches ||
        (navigator as { standalone?: boolean }).standalone === true;
      const platform = detectPlatform(
        navigator.userAgent,
        navigator.maxTouchPoints,
      );
      return standalone || platform === "desktop" ? null : platform;
    },
    () => null,
  );
}

export function useBannerClosed() {
  const closed = useSyncExternalStore(
    subscribe,
    () => {
      try {
        return localStorage.getItem(CLOSED_KEY) !== null;
      } catch {
        return true;
      }
    },
    () => true,
  );
  const close = () => {
    localStorage.setItem(CLOSED_KEY, "1");
    changed();
  };
  return [closed, close] as const;
}

export function useInstallPrompt() {
  const prompt = useSyncExternalStore(
    subscribe,
    () => savedPrompt,
    () => null,
  );
  if (!prompt) return null;
  return async () => {
    savedPrompt = null;
    await prompt.prompt();
    changed();
  };
}

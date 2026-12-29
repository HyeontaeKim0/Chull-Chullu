"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import { TEAMS } from "@/lib/utils/teams";

/** 만지기 전까지 한 장을 보여 주는 시간 */
const HOLD_MS = 2500;
const COUNT = TEAMS.length;

/** 가운데에 온 장의 번호와 한 칸의 폭 */
function measure(track: HTMLElement) {
  const [first, second] = track.children as unknown as HTMLElement[];
  const pitch = second.offsetLeft - first.offsetLeft;
  const middle = track.scrollLeft + track.clientWidth / 2;
  const start = first.offsetLeft - track.offsetLeft + first.offsetWidth / 2;
  return { pitch, start, index: Math.round((middle - start) / pitch) };
}

/**
 * 티켓이 하나도 없을 때: 팀별 견본 티켓을 옆으로 넘겨 본다. 응원팀에서 시작한다.
 * 끝에서 막히지 않도록 같은 목록을 세 번 놓고, 양끝 묶음에 닿으면 가운데 묶음으로 옮긴다.
 * 견본은 scripts/ticket-samples.mjs로 만든다.
 */
export default function EmptyTicket({
  team,
  ready,
}: {
  team: string;
  /** 티켓으로 만들 수 있는 경기가 있는지 */
  ready: boolean;
}) {
  // 순서를 섞지 않고 돌려서 응원팀을 앞에 둔다. 옆 티켓의 사진이 겹치지 않는다.
  const mine = Math.max(
    TEAMS.findIndex((t) => t.code === team),
    0,
  );
  const order = [...TEAMS.slice(mine), ...TEAMS.slice(0, mine)];
  const track = useRef<HTMLDivElement>(null);
  const settle = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [active, setActive] = useState<number>(COUNT);
  const [touched, setTouched] = useState(false);

  // 처음에는 가운데 묶음의 응원팀을 가운데에 둔다.
  useLayoutEffect(() => {
    const el = track.current!;
    const { pitch, start } = measure(el);
    el.scrollLeft = start + pitch * COUNT - el.clientWidth / 2;
  }, []);

  useEffect(() => {
    // 손을 댔거나 움직임 줄이기를 켰으면 저절로 넘기지 않는다.
    if (touched || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const timer = setInterval(() => {
      const el = track.current!;
      el.scrollBy({ left: measure(el).pitch, behavior: "smooth" });
    }, HOLD_MS);
    return () => clearInterval(timer);
  }, [touched]);

  useEffect(() => () => clearTimeout(settle.current), []);

  const onScroll = () => {
    const el = track.current!;
    setActive(measure(el).index);
    // 넘기는 중에 옮기면 끊기므로, 멈춘 뒤에 옮긴다. 같은 그림이라 티가 나지 않는다.
    clearTimeout(settle.current);
    settle.current = setTimeout(() => {
      const { index, pitch } = measure(el);
      if (index < COUNT) el.scrollLeft += pitch * COUNT;
      else if (index >= COUNT * 2) el.scrollLeft -= pitch * COUNT;
    }, 150);
  };

  const stop = () => setTouched(true);

  return (
    <div className="flex flex-col gap-3 text-center">
      <div
        ref={track}
        role="region"
        aria-label="팀별 견본 티켓"
        tabIndex={0}
        onScroll={onScroll}
        onPointerDown={stop}
        onWheel={stop}
        onKeyDown={stop}
        className="scrollbar-hide -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto py-2"
      >
        {/* 강조는 칸이 아니라 팀으로 정한다. 칸으로 하면 묶음을 옮길 때 한 번 더 커진다. */}
        {[0, 1, 2].flatMap((set) =>
          order.map(({ code, name }, i) => (
            <div
              key={`${set}-${code}`}
              aria-hidden={set !== 1}
              className={`relative aspect-[5/12] h-[min(46dvh,480px)] shrink-0 snap-center transition duration-300 ${
                i === active % COUNT ? "" : "scale-90 opacity-50"
              }`}
            >
              <Image
                src={`/ticket-samples/${code}.webp`}
                alt={`${name} 견본 티켓`}
                fill
                unoptimized
                draggable={false}
                className="object-contain drop-shadow-md"
              />
            </div>
          )),
        )}
      </div>
      <div className="flex flex-col gap-1">
        <p className="font-title text-lg text-text-signature">
          내 직관 사진으로 만드는 티켓
        </p>
        <p className="text-sm break-keep text-[#6b7684]">
          {ready
            ? "다녀온 경기를 고르면 구장마다 다른 디자인이 나와요"
            : "경기를 다녀온 뒤 만들 수 있어요."}
        </p>
      </div>
    </div>
  );
}

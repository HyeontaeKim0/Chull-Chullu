import { useEffect, useRef, useState, type ReactNode } from "react";
import type { TicketData } from "@/lib/tickets/ticket";
import {
  drawSamsung,
  TICKET_SCALE,
  TICKET_SPLIT,
  TICKET_W,
  TICKET_H,
} from "./samsungArt";
import styles from "./tickets.module.css";

/** 대구 홈 티켓 앞면. 한 장을 그린 뒤 위(본체)와 아래(뜯는 부분)에 나눠 담는다. */
export default function SamsungFront({
  ticket,
  sky,
  stamp,
}: {
  ticket: TicketData;
  sky: ReactNode;
  stamp: ReactNode;
}) {
  const top = useRef<HTMLCanvasElement>(null);
  const bottom = useRef<HTMLCanvasElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let stale = false;
    const full = document.createElement("canvas");
    drawSamsung(full, ticket, { stamp: false })
      .then(() => {
        if (stale) return;
        for (const [canvas, from, height] of [
          [top.current, 0, TICKET_SPLIT],
          [bottom.current, TICKET_SPLIT, TICKET_H - TICKET_SPLIT],
        ] as const) {
          if (!canvas) continue;
          canvas.width = TICKET_W * TICKET_SCALE;
          canvas.height = height * TICKET_SCALE;
          canvas
            .getContext("2d")!
            .drawImage(
              full,
              0,
              from * TICKET_SCALE,
              canvas.width,
              canvas.height,
              0,
              0,
              canvas.width,
              canvas.height,
            );
        }
        setDone(true);
      })
      .catch((error) => console.error("티켓을 그리지 못했습니다.", error));
    return () => {
      stale = true;
    };
  }, [ticket]);

  const loading = done ? "" : "animate-pulse bg-(--c)";

  return (
    <>
      <div className={styles.body}>
        <canvas ref={top} aria-hidden className={`${styles.art} ${loading}`} />
        <div className="relative h-[360px] overflow-hidden">
          <div className={styles.sky}>{sky}</div>
        </div>
        {stamp}
        {/* 그림 안의 글자를 화면 읽기 프로그램에도 알린다. */}
        <p className="sr-only">
          {ticket.date} 대구 {ticket.homeScore} 대 {ticket.awayScore}
        </p>
      </div>
      <div className={`${styles.stub} ${styles.artStub}`}>
        <canvas
          ref={bottom}
          aria-hidden
          className={`${styles.art} ${loading}`}
        />
      </div>
    </>
  );
}

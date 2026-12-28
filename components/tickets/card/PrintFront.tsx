import { useEffect, useRef, useState, type ReactNode } from "react";
import type { TicketData } from "@/lib/tickets/ticket";
import { getStadiumLabel } from "@/lib/utils/stadiums";
import type { TeamCode } from "@/lib/utils/teams";
import {
  drawPrint,
  TICKET_SCALE,
  TICKET_SPLIT,
  TICKET_W,
  TICKET_H,
  printTheme,
} from "../art/printArt";
import Loading from "./Loading";
import styles from "../tickets.module.css";

/** 전용 티켓 앞면. 한 장을 그린 뒤 위(본체)와 아래(뜯는 부분)에 나눠 담는다. */
export default function PrintFront({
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
  // 사진이나 큰 글자가 바뀌면 다시 그려질 때까지 알려 준다.
  const [drawn, setDrawn] = useState<string | null>(null);
  const wanted = `${ticket.image}|${ticket.headline}`;

  useEffect(() => {
    let stale = false;
    const full = document.createElement("canvas");
    drawPrint(full, ticket, { stamp: false })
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
        setDrawn(`${ticket.image}|${ticket.headline}`);
      })
      .catch((error) => {
        console.error("티켓을 그리지 못했습니다.", error);
        if (!stale) setDrawn(`${ticket.image}|${ticket.headline}`);
      });
    return () => {
      stale = true;
    };
  }, [ticket]);

  const loading = drawn === null ? "animate-pulse bg-(--c)" : "";

  return (
    <>
      <div
        className={`${styles.body} ${styles.artBody}`}
        data-drawing={drawn === null || undefined}
      >
        <canvas ref={top} aria-hidden className={`${styles.art} ${loading}`} />
        <div className="relative h-[360px] overflow-hidden">
          <div
            className={`${styles.sky} ${printTheme(ticket.home)!.pale ? styles.pale : ""} ${printTheme(ticket.home)!.night ? styles.night : ""}`}
          >
            {sky}
          </div>
        </div>
        {/* 빈 티켓에 도장만 먼저 보이지 않게 한다. */}
        <div className={drawn === null ? "invisible" : "contents"}>{stamp}</div>
        {drawn !== wanted && (
          <Loading
            text={drawn === null ? "티켓 만드는 중" : "티켓 바꾸는 중"}
          />
        )}
        {/* 그림 안의 글자를 화면 읽기 프로그램에도 알린다. */}
        <p className="sr-only">
          {ticket.date} {getStadiumLabel(ticket.home as TeamCode, ticket.date)}{" "}
          {ticket.homeScore} 대 {ticket.awayScore}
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

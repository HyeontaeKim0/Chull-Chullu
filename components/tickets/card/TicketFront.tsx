import { useState, type ReactNode } from "react";
import Image from "next/image";
import { WEATHERS, type TicketData, type Weather } from "@/lib/tickets/ticket";
import { getStadiumLabel } from "@/lib/utils/stadiums";
import type { TeamCode } from "@/lib/utils/teams";
import { longDate, shortName } from "../shared/format";
import Loading from "./Loading";
import StadiumArt, { ticketPhoto } from "../shared/StadiumArt";
import styles from "../tickets.module.css";

/** 직관 사진. 다 받기 전에는 같은 자리에서 뼈대가 깜빡인다. */
function Photo({ url }: { url: string }) {
  const [done, setDone] = useState(false);

  return (
    <div
      className={`${styles.photoTop} ${done ? "" : "animate-pulse bg-white/25"}`}
    >
      {!done && <Loading text="사진 불러오는 중" />}
      <Image
        src={ticketPhoto(url)}
        alt=""
        fill
        unoptimized
        onLoad={() => setDone(true)}
        onError={() => setDone(true)}
        className="object-cover"
      />
    </div>
  );
}

/** 티켓 전체에 깔리는 팀 색 배경. 사진은 위쪽에만 두고 아래로 갈수록 팀 색에 녹인다. */
function Backdrop({ ticket, offset }: { ticket: TicketData; offset: number }) {
  return (
    <div className={styles.backdrop} style={{ top: -offset }}>
      {ticket.image ? (
        <Photo key={ticket.image} url={ticket.image} />
      ) : (
        // 사진이 없으면 팀 색 바탕에 구장 그림
        <StadiumArt
          code={ticket.home}
          className="absolute left-1/2 top-25 h-auto w-[285px] max-w-none -translate-x-1/2"
        />
      )}
    </div>
  );
}

function Matchup({ ticket }: { ticket: TicketData }) {
  return (
    <p className="flex items-baseline gap-2 font-title">
      <b className="font-normal text-(--c)">{shortName(ticket.home)}</b>
      <span>
        {ticket.homeScore} : {ticket.awayScore}
      </span>
      <b className="font-normal">{shortName(ticket.away)}</b>
    </p>
  );
}

/**
 * 티켓 앞면: 위쪽 사진과 팀 색 배경, 큰 정보 상자, 리그 띠, 뜯는 부분의 작은 상자.
 * 실물 티켓의 배치만 따랐고 로고·글꼴·구단 그래픽은 쓰지 않는다.
 */
export default function TicketFront({
  ticket,
  sky,
  stamp,
}: {
  ticket: TicketData;
  sky: ReactNode;
  stamp: ReactNode;
}) {
  const stadium = getStadiumLabel(ticket.home as TeamCode, ticket.date);
  const date = `${longDate(ticket.date)} ${ticket.time ?? ""}`;
  const seat = ticket.seat || "좌석 -";

  return (
    <>
      <div className={styles.body}>
        <Backdrop ticket={ticket} offset={0} />
        <div className="relative h-[300px] overflow-hidden">
          <div className={styles.sky}>{sky}</div>
        </div>
        <div className="absolute inset-x-2.5 bottom-3.5 flex flex-col gap-1.5">
          <div className={`${styles.panel} px-4 py-3`}>
            <div className="text-[21px]">
              <Matchup ticket={ticket} />
            </div>
            <div className="mt-1.5 text-[13px] leading-[21px] text-[#222831]">
              <p>
                {date} · {WEATHERS[ticket.weather as Weather]}
              </p>
              <p>{stadium}</p>
              <p className="line-clamp-2 pr-[76px] font-bold">{seat}</p>
              <p className="truncate pr-[76px] text-[#4b5563]">
                선발 {ticket.pitcher || "-"}
              </p>
            </div>
          </div>
          <p
            className={`${styles.panel} py-1.5 text-center font-title text-sm text-[#222831]`}
          >
            KBO 리그 {ticket.date.slice(0, 4)}
          </p>
        </div>
        {stamp}
      </div>

      <div className={`${styles.stub} ${styles.photoStub}`}>
        <Backdrop ticket={ticket} offset={520} />
        <div className={`${styles.panel} relative w-full px-4 py-2`}>
          <div className="text-base">
            <Matchup ticket={ticket} />
          </div>
          <div className="text-[11px] leading-[17px] text-[#222831]">
            <p>{date}</p>
            <p className="truncate">{seat}</p>
          </div>
        </div>
      </div>
    </>
  );
}

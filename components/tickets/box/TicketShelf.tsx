import type { CSSProperties } from "react";
import Image from "next/image";
import { ticketResult, type TicketData } from "@/lib/tickets/ticket";
import { getStadiumLabel } from "@/lib/utils/stadiums";
import { findTeam, type TeamCode } from "@/lib/utils/teams";
import { longDate, shortName } from "../shared/format";
import StadiumArt, { ticketPhoto } from "../shared/StadiumArt";
import styles from "../tickets.module.css";

/** 티켓 한 장의 겉모습 */
function Face({ ticket }: { ticket: TicketData }) {
  return (
    <>
      <span className={styles.shelfTop}>
        {ticket.image ? (
          <Image
            src={ticketPhoto(ticket.image)}
            alt=""
            fill
            unoptimized
            className={styles.shelfPhoto}
          />
        ) : (
          <StadiumArt code={ticket.home} className={styles.shelfArt} />
        )}
        <span className={styles.shelfDate}>
          {longDate(ticket.date).slice(5)}
        </span>
      </span>
      <span className={styles.shelfCut} />
      <span className={styles.shelfBottom}>
        <span className={`${styles.shelfScore} font-title`}>
          {shortName(ticket.home)} {ticket.homeScore} : {ticket.awayScore}{" "}
          {shortName(ticket.away)}
        </span>
        <span className={styles.shelfPlace}>
          {getStadiumLabel(ticket.home as TeamCode, ticket.date)}
        </span>
        <span className={`${styles.shelfResult} font-title`}>
          {ticketResult(ticket)}
        </span>
      </span>
    </>
  );
}

/** 모은 티켓을 두 줄로 늘어놓는다. */
export default function TicketShelf({
  tickets,
  lifted,
  onOpen,
}: {
  tickets: TicketData[];
  /** 눌려서 들썩이는 중인 티켓 */
  lifted: string;
  onOpen: (id: string) => void;
}) {
  return (
    <ul className="grid grid-cols-2 gap-3">
      {tickets.map((ticket) => (
        <li key={ticket.id}>
          <button
            type="button"
            onClick={() => onOpen(ticket.id)}
            className={`${styles.shelfCard} ${lifted === ticket.id ? styles.lifted : ""}`}
            style={
              { "--c": findTeam(ticket.home)!.color } as CSSProperties
            }
          >
            <Face ticket={ticket} />
          </button>
        </li>
      ))}
    </ul>
  );
}

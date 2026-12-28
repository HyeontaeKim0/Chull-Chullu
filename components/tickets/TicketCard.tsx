"use client";

import { useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import {
  LIMITS,
  ticketResult,
  WEATHERS,
  type TicketData,
  type Weather,
} from "@/lib/tickets/ticket";
import { getStadiumLabel } from "@/lib/utils/stadiums";
import { findTeam, type TeamCode } from "@/lib/utils/teams";
import { shortName } from "./format";
import Loading from "./Loading";
import PrintFront from "./PrintFront";
import { printTheme } from "./printArt";
import TicketFront from "./TicketFront";
import styles from "./tickets.module.css";

function Sky({ weather }: { weather: string }) {
  if (weather === "sun") return <i className={styles.sun} />;
  if (weather === "cloud") {
    return (
      <>
        <i className={styles.cloud} style={{ left: 6, top: 52 }} />
        <i
          className={styles.cloud}
          style={{ right: 52, top: 96, animationDelay: "-3s" }}
        />
      </>
    );
  }
  return Array.from({ length: 34 }, (_, i) => (
    <i
      key={i}
      className={styles.drop}
      style={{
        left: `${(i * 47) % 112}%`,
        animationDelay: `-${((i * 0.137) % 0.8).toFixed(2)}s`,
      }}
    />
  ));
}

/** 승·패는 팀 캐릭터 그림 도장. 무승부는 그림이 없어 글자 도장을 쓴다. */
const STAMP_FILE = { 승: "win", 패: "lose" } as const;

/** 앞뒤로 뒤집히고, 누른 채 움직이면 기울어지는 티켓. */
export default function TicketCard({
  ticket,
  record,
  onWeather,
  onHeadline,
  busy,
}: {
  ticket: TicketData;
  record: string;
  onWeather: (weather: Weather) => void;
  onHeadline: (headline: string) => void;
  /** 사진을 올리거나 바꾸는 동안의 안내 문구 */
  busy: string;
}) {
  const [flipped, setFlipped] = useState(false);
  const tilt = useRef<HTMLDivElement>(null);
  const start = useRef<[number, number] | null>(null);
  const moved = useRef(false);

  const result = ticketResult(ticket);
  const stadium = getStadiumLabel(ticket.home as TeamCode, ticket.date);
  // 티켓 바탕은 다녀온 구장(홈팀) 색, 승패 도장만 내 팀 색이다.
  const color = { "--c": findTeam(ticket.home)!.color } as CSSProperties;
  const myColor = { "--c": findTeam(ticket.team)!.color } as CSSProperties;
  const stampImage =
    result === "무"
      ? null
      : `/stamps/${ticket.team}-${STAMP_FILE[result]}.webp`;

  // 홈구장별 전용 앞면. 아직 없는 구장은 공통 앞면을 쓴다.
  const theme = printTheme(ticket.home);
  const Front = theme ? PrintFront : TicketFront;
  const placement = theme ? styles.printStamp : "";
  const stamp = stampImage ? (
    <Image
      src={stampImage}
      alt={result}
      width={240}
      height={240}
      unoptimized
      className={`${styles.stamp} ${styles.stampArt} ${placement}`}
    />
  ) : (
    <div
      className={`${styles.stamp} ${placement} font-title text-2xl`}
      style={myColor}
    >
      {result}
    </div>
  );

  const release = () => {
    start.current = null;
    tilt.current?.classList.remove(styles.dragging);
    if (tilt.current) tilt.current.style.transform = "";
  };

  const move = (x: number, y: number) => {
    const el = tilt.current;
    if (!start.current || !el) return;
    if (Math.hypot(x - start.current[0], y - start.current[1]) > 6) {
      moved.current = true;
    }
    if (!moved.current) return;
    const box = el.getBoundingClientRect();
    const px = Math.min(1, Math.max(0, (x - box.left) / box.width));
    const py = Math.min(1, Math.max(0, (y - box.top) / box.height));
    el.classList.add(styles.dragging);
    el.style.transform = `rotateY(${(px - 0.5) * 28}deg) rotateX(${(0.5 - py) * 22}deg)`;
    // 뒷면은 좌우가 뒤집혀 있다.
    el.style.setProperty("--x", `${(flipped ? 1 - px : px) * 100}%`);
    el.style.setProperty("--y", `${py * 100}%`);
  };

  return (
    <div
      className={`${styles.wrap} ${theme ? styles.tall : ""}`}
      style={color}
    >
      <div ref={tilt} className={styles.tilt}>
        <div
          role="button"
          tabIndex={0}
          aria-label="티켓 뒤집기"
          className={`${styles.card} ${flipped ? styles.flipped : ""}`}
          onPointerDown={(e) => {
            // 뒷면의 버튼과 입력칸을 누를 때는 카드가 포인터를 가져가지 않는다.
            if ((e.target as HTMLElement).closest("button, input")) return;
            start.current = [e.clientX, e.clientY];
            moved.current = false;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          // 안드로이드의 길게 누르기 메뉴와 끌어 놓기를 막는다.
          onContextMenu={(e) => e.preventDefault()}
          onDragStart={(e) => e.preventDefault()}
          onPointerMove={(e) => move(e.clientX, e.clientY)}
          onPointerUp={() => {
            if (start.current && !moved.current) setFlipped((v) => !v);
            release();
          }}
          onPointerCancel={release}
          onKeyDown={(e) => {
            if (e.target === e.currentTarget && e.key === "Enter") {
              setFlipped((v) => !v);
            }
          }}
        >
          <div className={`${styles.face} ${styles.front}`}>
            <Front
              ticket={ticket}
              sky={<Sky weather={ticket.weather} />}
              stamp={stamp}
            />
            <div className={styles.shine} />
            {busy && <Loading text={busy} />}
          </div>

          <div className={`${styles.face} ${styles.back}`} inert={!flipped}>
            <div className={`${styles.body} px-6 py-7`}>
              <h2 className="font-title text-xl text-(--c)">그날의 기록</h2>
              <dl className="mt-5 grid grid-cols-[64px_1fr] gap-y-4 text-sm">
                <dt className="text-[#8b95a1]">경기</dt>
                <dd>
                  {shortName(ticket.home)} vs {shortName(ticket.away)}
                </dd>
                <dt className="text-[#8b95a1]">구장</dt>
                <dd>{stadium}</dd>
                <dt className="text-[#8b95a1]">선발</dt>
                <dd>{ticket.pitcher || "-"}</dd>
                <dt className="text-[#8b95a1]">날씨</dt>
                <dd className="flex gap-1.5">
                  {(Object.keys(WEATHERS) as Weather[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={key === ticket.weather}
                      onClick={() => onWeather(key)}
                      className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs ${
                        key === ticket.weather
                          ? "border-(--c) font-bold text-(--c)"
                          : "border-[#e1e4e9] text-[#8b95a1]"
                      }`}
                    >
                      {WEATHERS[key]}
                    </button>
                  ))}
                </dd>
                {theme && (
                  <>
                    <dt className="text-[#8b95a1]">큰 글자</dt>
                    <dd>
                      <input
                        defaultValue={ticket.headline}
                        maxLength={LIMITS.headline}
                        placeholder={theme.headline}
                        aria-label="티켓에 크게 넣을 글자"
                        // 다 적고 나가거나 Enter를 누르면 저장한다.
                        onBlur={(e) => {
                          const next = e.target.value.trim();
                          if (next !== ticket.headline) onHeadline(next);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") e.currentTarget.blur();
                        }}
                        className="w-full rounded-lg border border-[#e1e4e9] px-2.5 py-1 text-base"
                      />
                    </dd>
                  </>
                )}
              </dl>
              <p className="mt-5 max-h-24 overflow-hidden whitespace-pre-wrap break-words border-t border-[#eceef1] pt-4 text-sm leading-6">
                {ticket.memo}
              </p>
            </div>
            <div className={styles.stub}>
              <div>
                <small className="block text-[11px] text-[#8b95a1]">
                  내 직관
                </small>
                <b className="font-title text-lg font-normal">{record}</b>
              </div>
              <div className={styles.bars} />
            </div>
            <div className={styles.shine} />
          </div>
        </div>
      </div>
    </div>
  );
}

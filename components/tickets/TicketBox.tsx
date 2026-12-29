"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { useRouter } from "next/navigation";
import { preload } from "react-dom";
import {
  Check,
  Download,
  ImageOff,
  ImagePlus,
  LoaderCircle,
  Trash2,
  X,
} from "lucide-react";
import type { Game } from "@/lib/games/games";
import {
  ticketResult,
  type TicketData,
  type TicketEdit,
  type Weather,
} from "@/lib/tickets/ticket";
import { getStadiumLabel } from "@/lib/utils/stadiums";
import { findTeam, type TeamCode } from "@/lib/utils/teams";
import { longDate, shortName } from "./shared/format";
import PhotoFramer from "./shared/PhotoFramer";
import { resizePhoto } from "./shared/resizePhoto";
import StadiumArt, { stadiumArt, ticketPhoto } from "./shared/StadiumArt";
import EmptyTicket from "./box/EmptyTicket";
import RecordSummary from "./box/RecordSummary";
import TeamFilter from "./box/TeamFilter";
import TicketCard from "./card/TicketCard";
import TicketForm from "./form/TicketForm";
import styles from "./tickets.module.css";
import { saveTicket } from "./art/ticketImage";

function countResults(tickets: TicketData[]) {
  const count = { 승: 0, 무: 0, 패: 0 };
  for (const ticket of tickets) count[ticketResult(ticket)]++;
  return count;
}

function recordText(tickets: TicketData[]) {
  const { 승, 무, 패 } = countResults(tickets);
  return `${승}승 ${무 ? `${무}무 ` : ""}${패}패`;
}

type Opened = { id: string; motion: "open" | "print" } | null;

export default function TicketBox({
  tickets: saved,
  games,
  team,
  initialGameId,
}: {
  tickets: TicketData[];
  games: Game[];
  team: string;
  /** 캘린더에서 넘어온 경기 */
  initialGameId?: string;
}) {
  const router = useRouter();
  const [tickets, setTickets] = useState(saved);
  const initialTicket = saved.find((t) => t.gameId === initialGameId);
  const initialGame = games.find((g) => g.id === initialGameId);
  const [opened, setOpened] = useState<Opened>(
    initialTicket ? { id: initialTicket.id, motion: "open" } : null,
  );
  const [writing, setWriting] = useState(!initialTicket && !!initialGame);
  const [busy, setBusy] = useState(false);
  const [lifted, setLifted] = useState("");
  const [error, setError] = useState("");
  // 펼친 티켓에서 하고 있는 일. 비어 있으면 아무것도 안 하는 중이다.
  const [busyPhoto, setBusyPhoto] = useState("");
  // 펼친 티켓에 넣으려고 골라서 자리를 맞추는 중인 사진
  const [framing, setFraming] = useState<{ id: string; file: File } | null>(
    null,
  );
  const [saving, setSaving] = useState(false);
  // 방금 끝낸 일을 잠깐 알려 준다. 같은 문구가 이어져도 다시 보이도록 객체로 둔다.
  const [notice, setNotice] = useState<{ text: string } | null>(null);
  const notify = (text: string) => setNotice({ text });

  const current = tickets.find((t) => t.id === opened?.id);
  // 티켓을 만들 때 응원하던 팀들. 지금 응원팀을 맨 앞에 둔다.
  const teams = [...new Set(tickets.map((t) => t.team))].sort(
    (a, b) => Number(b === team) - Number(a === team),
  );
  const [unchecked, setUnchecked] = useState<string[]>([]);
  const picked = teams.filter((t) => !unchecked.includes(t));
  // 고른 팀의 티켓을 지워 남는 게 없으면 다시 전체를 보여 준다.
  const checked = picked.length > 0 ? picked : teams;
  const shown = tickets.filter((t) => checked.includes(t.team));
  const toggle = (code: string) => {
    // 마지막 하나는 풀지 않는다.
    if (checked.length === 1 && checked[0] === code) return;
    setUnchecked(
      teams.filter((t) =>
        t === code ? checked.includes(t) : !checked.includes(t),
      ),
    );
  };
  // 아직 티켓이 없는 경기만 고를 수 있다.
  const open = games.filter((g) => !tickets.some((t) => t.gameId === g.id));

  // 티켓을 열 때 그림이 늦게 뜨지 않도록 미리 받는다.
  for (const ticket of tickets)
    preload(
      ticket.image ? ticketPhoto(ticket.image) : stadiumArt(ticket.home),
      { as: "image" },
    );

  useEffect(() => {
    if (!current) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setOpened(null);
    document.addEventListener("keydown", close);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", close);
      document.body.style.overflow = "";
    };
  }, [current]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 2000);
    return () => clearTimeout(timer);
  }, [notice]);

  // 들썩이는 모습이 보이도록 잠깐 뒤에 연다.
  const lift = (id: string) => {
    if (lifted) return;
    setLifted(id);
    setTimeout(() => {
      setOpened({ id, motion: "open" });
      setLifted("");
    }, 260);
  };

  const request = async (url: string, method: string, body?: unknown) => {
    try {
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: body ? JSON.stringify(body) : undefined,
      });
      const data = await response.json().catch(() => ({}));
      return { ok: response.ok, data };
    } catch {
      return { ok: false, data: {} as { error?: string } };
    }
  };

  const setImage = (id: string, image: string) =>
    setTickets((list) => list.map((t) => (t.id === id ? { ...t, image } : t)));

  /** 사진을 줄여 올린다. 실패하면 이유를 돌려준다. */
  const uploadPhoto = async (id: string, file: File) => {
    const failed = "사진을 올리지 못했어요.";
    try {
      const body = new FormData();
      body.append("file", await resizePhoto(file));
      const response = await fetch(`/api/tickets/${id}/image`, {
        method: "PUT",
        body,
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.image) return { error: data.error ?? failed };
      return { image: data.image as string };
    } catch {
      return { error: failed };
    }
  };

  const changePhoto = async (id: string, file: File) => {
    const had = !!tickets.find((t) => t.id === id)?.image;
    setBusyPhoto(had ? "사진 변경 중" : "사진 올리는 중");
    const result = await uploadPhoto(id, file);
    setBusyPhoto("");
    if (result.image === undefined) return alert(result.error);
    setImage(id, result.image);
    notify(had ? "사진 변경 완료" : "사진 넣기 완료");
    router.refresh();
  };

  const removePhoto = async (id: string) => {
    if (!confirm("사진을 빼고 구장 그림으로 바꿀까요?")) return;
    setBusyPhoto("사진 빼는 중");
    const { ok } = await request(`/api/tickets/${id}/image`, "DELETE");
    setBusyPhoto("");
    if (!ok) return alert("사진을 빼지 못했어요.");
    setImage(id, "");
    notify("사진 빼기 완료");
    router.refresh();
  };

  const create = async (body: Record<string, unknown>, photo: File | null) => {
    setBusy(true);
    setError("");
    const { ok, data } = await request("/api/tickets", "POST", body);
    if (!ok) {
      setBusy(false);
      return setError(data.error ?? "티켓을 만들지 못했어요.");
    }
    // 발권 모션에 사진이 보이도록 먼저 올린다. 실패해도 티켓은 남는다.
    const uploaded = photo ? await uploadPhoto(data.id, photo) : null;
    setBusy(false);
    if (uploaded?.error) {
      alert(`${uploaded.error} 티켓에서 다시 넣을 수 있어요.`);
    }

    const game = games.find((g) => g.id === body.gameId)!;
    const ticket: TicketData = {
      id: data.id,
      gameId: game.id,
      team,
      date: game.date,
      time: game.time,
      home: game.home,
      away: game.away,
      homeScore: game.homeScore ?? (body.homeScore as number),
      awayScore: game.awayScore ?? (body.awayScore as number),
      seat: String(body.seat).trim(),
      pitcher: String(body.pitcher).trim(),
      memo: String(body.memo).trim(),
      weather: String(body.weather),
      image: uploaded?.image ?? "",
      headline: String(body.headline).trim(),
    };
    setTickets((list) =>
      [ticket, ...list].sort((a, b) => b.date.localeCompare(a.date)),
    );
    setWriting(false);
    // 방금 만든 티켓의 팀은 목록에 보여야 한다.
    setUnchecked((list) => list.filter((t) => t !== team));
    setOpened({ id: ticket.id, motion: "print" });
    router.refresh();
  };

  const changeWeather = async (id: string, weather: Weather) => {
    const before = tickets;
    setTickets((list) =>
      list.map((t) => (t.id === id ? { ...t, weather } : t)),
    );
    const { ok } = await request(`/api/tickets/${id}`, "PATCH", { weather });
    if (!ok) {
      setTickets(before);
      alert("날씨를 바꾸지 못했어요.");
    }
  };

  /** 뒷면에서 고친 좌석·선발·메모·큰 글자를 저장한다. */
  const editTicket = async (id: string, edit: TicketEdit) => {
    const before = tickets.find((t) => t.id === id)!;
    const apply = (values: TicketEdit) =>
      setTickets((list) =>
        list.map((t) => (t.id === id ? { ...t, ...values } : t)),
      );
    apply(edit);
    const { ok } = await request(`/api/tickets/${id}`, "PATCH", edit);
    if (!ok) {
      // 다른 칸의 수정은 두고, 실패한 값만 되돌린다.
      apply(
        Object.fromEntries(
          Object.keys(edit).map((k) => [k, before[k as keyof TicketEdit]]),
        ),
      );
      return alert("저장하지 못했어요.");
    }
    notify("수정 완료");
  };

  const save = async (ticket: TicketData) => {
    setSaving(true);
    setNotice(null);
    try {
      if (await saveTicket(ticket)) notify("저장 완료");
    } catch {
      alert("이미지를 만들지 못했어요.");
    }
    setSaving(false);
  };

  const remove = async (id: string) => {
    if (!confirm("이 티켓을 지울까요? 되돌릴 수 없어요.")) return;
    const { ok } = await request(`/api/tickets/${id}`, "DELETE");
    if (!ok) return alert("티켓을 지우지 못했어요.");
    setOpened(null);
    setTickets((list) => list.filter((t) => t.id !== id));
    notify("삭제 완료");
    router.refresh();
  };

  if (writing && open.length > 0) {
    return (
      <TicketForm
        games={open}
        team={team}
        initialGameId={
          open.find((g) => g.id === initialGameId)?.id ?? open[0].id
        }
        busy={busy}
        error={error}
        onSubmit={create}
        onCancel={() => setWriting(false)}
      />
    );
  }

  return (
    <>
      {tickets.length > 0 ? (
        <>
          {teams.length > 1 && (
            <TeamFilter teams={teams} checked={checked} onToggle={toggle} />
          )}
          <RecordSummary
            count={countResults(shown)}
            // 여러 팀을 함께 볼 때는 어느 한 팀의 색을 쓰지 않는다.
            color={
              checked.length === 1
                ? findTeam(checked[0])!.color
                : "var(--color-signature)"
            }
          />
          <ul className="pb-4">
            {shown.map((ticket) => (
              <li key={ticket.id} className={styles.slot}>
                <button
                  type="button"
                  onClick={() => lift(ticket.id)}
                  className={`${styles.mini} ${lifted === ticket.id ? styles.lifted : ""}`}
                  style={
                    { "--c": findTeam(ticket.home)!.color } as CSSProperties
                  }
                >
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="font-title text-xl">
                      {shortName(ticket.home)} {ticket.homeScore} :{" "}
                      {ticket.awayScore} {shortName(ticket.away)}
                    </span>
                    <span className="text-xs opacity-75">
                      {longDate(ticket.date).slice(5)}
                    </span>
                  </span>
                  <span className="text-xs opacity-75">
                    {getStadiumLabel(ticket.home as TeamCode, ticket.date)}
                  </span>
                  <StadiumArt code={ticket.home} className={styles.miniArt} />
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <EmptyTicket team={team} ready={open.length > 0} />
      )}

      {open.length > 0 && (
        <button
          type="button"
          onClick={() => {
            setError("");
            setWriting(true);
          }}
          className="h-13 cursor-pointer rounded-2xl bg-signature font-title text-base text-white transition-transform active:scale-95"
        >
          {tickets.length > 0 ? "새 티켓 발권하기" : "다녀온 경기 고르기"}
        </button>
      )}

      {current && opened && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="티켓"
          className={`${styles.overlay} ${styles[opened.motion]}`}
          onClick={(e) => e.target === e.currentTarget && setOpened(null)}
        >
          {/* 처음 나타나는 움직임이 끝난 뒤에는 날씨를 바꿔도 다시 재생되지 않는다. */}
          <TicketCard
            key={current.id}
            ticket={current}
            record={recordText(tickets.filter((t) => t.team === current.team))}
            onWeather={(weather) => changeWeather(current.id, weather)}
            onEdit={(edit) => editTicket(current.id, edit)}
            busy={busyPhoto}
          />
          <p className="mt-2 text-xs text-white/55">
            누르면 뒤집혀요. 누른 채 움직이면 기울어져요.
          </p>
          <div className="mt-2 mb-auto flex shrink-0 rounded-2xl bg-white/10 p-1">
            <button
              type="button"
              autoFocus
              onClick={() => setOpened(null)}
              className={styles.action}
            >
              <X aria-hidden />
              닫기
            </button>
            <button
              type="button"
              disabled={saving || !!busyPhoto}
              onClick={() => save(current)}
              className={styles.action}
            >
              {saving ? (
                <LoaderCircle aria-hidden className="animate-spin" />
              ) : (
                <Download aria-hidden />
              )}
              {saving ? "저장 중" : "저장"}
            </button>
            <label className={styles.action}>
              {busyPhoto ? (
                <LoaderCircle aria-hidden className="animate-spin" />
              ) : (
                <ImagePlus aria-hidden />
              )}
              {busyPhoto
                ? current.image
                  ? "변경 중"
                  : "올리는 중"
                : current.image
                  ? "사진 변경"
                  : "사진 넣기"}
              <input
                type="file"
                accept="image/*"
                disabled={!!busyPhoto}
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (file) setFraming({ id: current.id, file });
                }}
              />
            </label>
            {current.image && (
              <button
                type="button"
                disabled={!!busyPhoto}
                onClick={() => removePhoto(current.id)}
                className={styles.action}
              >
                <ImageOff aria-hidden />
                사진 빼기
              </button>
            )}
            <button
              type="button"
              onClick={() => remove(current.id)}
              className={styles.action}
            >
              <Trash2 aria-hidden />
              삭제
            </button>
          </div>
        </div>
      )}

      {/* 삭제하면 티켓 창이 닫히므로 창 밖에 둔다. 아래 버튼을 가리지 않게 위에 띄운다. */}
      <div
        role="status"
        className="pointer-events-none fixed inset-x-0 top-[calc(env(safe-area-inset-top)+0.75rem)] z-80 flex justify-center"
      >
        {notice && (
          <p className="flex items-center gap-1.5 rounded-full bg-[#111318]/90 px-4 py-2 text-sm font-bold text-white shadow-lg">
            <Check aria-hidden className="h-4 w-4" />
            {notice.text}
          </p>
        )}
      </div>

      {framing && (
        <PhotoFramer
          file={framing.file}
          onCancel={() => setFraming(null)}
          onDone={(file) => {
            setFraming(null);
            changePhoto(framing.id, file);
          }}
        />
      )}
    </>
  );
}

"use client";

import { useEffect, useState, type FormEvent } from "react";
import { preload } from "react-dom";
import type { Game } from "@/lib/games/games";
import { LIMITS, WEATHERS, type Weather } from "@/lib/tickets/ticket";
import { shortName } from "../shared/format";
import GamePicker from "./GamePicker";
import { stadiumArt } from "../shared/StadiumArt";
import { printTheme } from "../art/printArt";
import PhotoFramer from "../shared/PhotoFramer";

const fieldClassName =
  "w-full rounded-xl border border-[#e1e4e9] bg-white px-3 py-2.5 text-base";

/** 경기를 고르면 날짜·상대·구장은 정해진다. 점수가 없는 경기만 직접 넣는다. */
export default function TicketForm({
  games,
  team,
  initialGameId,
  busy,
  error,
  onSubmit,
  onCancel,
}: {
  games: Game[];
  team: string;
  initialGameId: string;
  busy: boolean;
  error: string;
  onSubmit: (body: Record<string, unknown>, photo: File | null) => void;
  onCancel: () => void;
}) {
  const [gameId, setGameId] = useState(initialGameId);
  const [weather, setWeather] = useState<Weather>("sun");
  const [photo, setPhoto] = useState<{ file: File; url: string } | null>(null);
  const game = games.find((g) => g.id === gameId)!;
  // 방금 골라서 자리를 맞추는 중인 사진
  const [framing, setFraming] = useState<File | null>(null);

  // 발권 모션이 시작될 때 그림이 준비돼 있게 한다.
  preload(stadiumArt(game.home), { as: "image" });

  // 미리 보기 주소는 바꾸거나 화면을 나갈 때 돌려준다.
  useEffect(() => {
    if (photo) return () => URL.revokeObjectURL(photo.url);
  }, [photo]);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const score = (name: string) =>
      data.get(name) === null ? undefined : Number(data.get(name));
    onSubmit(
      {
        gameId,
        weather,
        homeScore: score("homeScore"),
        awayScore: score("awayScore"),
        seat: data.get("seat"),
        pitcher: data.get("pitcher"),
        memo: data.get("memo"),
        headline: data.get("headline") ?? "",
      },
      photo?.file ?? null,
    );
  };

  return (
    <>
      <form
        onSubmit={submit}
        className="flex flex-col gap-3 rounded-2xl bg-white p-4"
      >
        <GamePicker
          games={games}
          team={team}
          value={gameId}
          onChange={setGameId}
        />

        {game.homeScore === null ? (
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                ["homeScore", game.home],
                ["awayScore", game.away],
              ] as const
            ).map(([name, code]) => (
              <label
                key={`${gameId}-${name}`}
                className="flex flex-col gap-1 text-xs text-[#8b95a1]"
              >
                {shortName(code)} 점수
                <input
                  name={name}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={99}
                  required
                  className={`${fieldClassName} text-[#111111]`}
                />
              </label>
            ))}
          </div>
        ) : (
          <p className="text-center font-title text-xl">
            {shortName(game.home)} {game.homeScore} : {game.awayScore}{" "}
            {shortName(game.away)}
          </p>
        )}

        <div className="grid grid-cols-2 gap-2">
          <input
            name="seat"
            maxLength={LIMITS.seat}
            placeholder="좌석"
            aria-label="좌석"
            className={fieldClassName}
          />
          <input
            name="pitcher"
            maxLength={LIMITS.pitcher}
            placeholder="선발투수"
            aria-label="선발투수"
            className={fieldClassName}
          />
        </div>
        <textarea
          name="memo"
          maxLength={LIMITS.memo}
          rows={3}
          placeholder="그날의 기억"
          aria-label="메모"
          className={`${fieldClassName} resize-none`}
        />

        <label className="flex cursor-pointer items-center justify-center gap-3 rounded-xl border border-dashed border-[#d4d8de] py-2.5 text-sm text-[#8b95a1]">
          {photo && (
            // 아직 올리기 전인 내 기기의 사진이라 next/image를 쓰지 않는다.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={photo.url}
              alt=""
              className="h-12 w-20 rounded-lg object-cover"
            />
          )}
          {photo ? "사진 바꾸기" : "직관 사진 넣기 (선택)"}
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = ""; // 같은 사진을 다시 골라도 창이 뜨게 한다.
              if (file) setFraming(file);
            }}
          />
        </label>

        {/* 큰 글자는 전용 티켓에만 있다. */}
        {printTheme(game.home) && (
          <input
            name="headline"
            maxLength={LIMITS.headline}
            placeholder={`티켓에 크게 넣을 글자 (선택, 기본 ${printTheme(game.home)!.headline})`}
            aria-label="티켓에 크게 넣을 글자"
            className={fieldClassName}
          />
        )}

        <div className="grid grid-cols-3 gap-2">
          {(Object.keys(WEATHERS) as Weather[]).map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={key === weather}
              onClick={() => setWeather(key)}
              className={`cursor-pointer rounded-xl border py-2.5 text-sm ${
                key === weather
                  ? "border-signature font-bold text-signature"
                  : "border-[#e1e4e9] text-[#8b95a1]"
              }`}
            >
              {WEATHERS[key]}
            </button>
          ))}
        </div>

        {error && <p className="text-sm text-[#d92d20]">{error}</p>}
        <button
          type="submit"
          disabled={busy}
          className="h-13 cursor-pointer rounded-2xl bg-signature font-title text-base text-white transition-transform active:scale-95 disabled:opacity-60"
        >
          {busy ? "발권 중" : "발권하기"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="cursor-pointer text-sm text-[#8b95a1]"
        >
          그만두기
        </button>
      </form>
      {framing && (
        <PhotoFramer
          file={framing}
          onCancel={() => setFraming(null)}
          onDone={(file) => {
            setFraming(null);
            setPhoto({ file, url: URL.createObjectURL(file) });
          }}
        />
      )}
    </>
  );
}

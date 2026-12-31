"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import PostImagePicker from "@/components/board/PostImagePicker";
import SeatReviewFields from "@/components/board/SeatReviewFields";
import {
  matchTag,
  ticketStadium,
  TIP_TYPES,
  titleFromContent,
  toPostTags,
} from "@/lib/board/postFields";
import { SEAT_ZONES } from "@/lib/stadium/seats";
import type { TicketData } from "@/lib/tickets/ticket";
import {
  WRITE_CATEGORIES,
  WRITE_TAB_LABELS,
} from "@/lib/utils/BoardCategories";
import { STADIUMS } from "@/lib/utils/stadiums";

export type WriteTicket = Pick<
  TicketData,
  "id" | "date" | "home" | "away" | "homeScore" | "awayScore" | "seat"
>;

const PLACEHOLDERS: Record<string, string> = {
  review: "오늘 직관에서 뭐가 기억에 남아요?",
  seat: "한마디 (안 써도 돼요)",
  food: "뭘 먹었고, 맛은 어땠어요?",
  info: "다른 팬에게 알려주고 싶은 것을 적어 주세요",
  free: "하고 싶은 이야기를 적어 주세요",
};

const FIELD =
  "w-full min-w-0 border border-line rounded-lg px-4 py-3 text-sm text-ink placeholder-hint bg-white focus:outline-none focus:border-signature transition-colors";

export default function WritePostForm({ tickets }: { tickets: WriteTicket[] }) {
  const router = useRouter();
  // /board/create?category=food&tag=대구삼성라이온즈파크 처럼 미리 채워서 들어올 수 있다.
  const params = useSearchParams();
  const presetCategory = params.get("category") ?? "";
  const [category, setCategory] = useState(
    WRITE_CATEGORIES.includes(presetCategory) ? presetCategory : "",
  );
  const [stadium, setStadium] = useState<string>(
    () => STADIUMS.find((s) => s.name === params.get("tag"))?.name ?? "",
  );
  const [ticketId, setTicketId] = useState("");
  const [seat, setSeat] = useState("");
  const [shop, setShop] = useState("");
  const [tipType, setTipType] = useState("");
  const [zoneName, setZoneName] = useState("");
  const [block, setBlock] = useState("");
  const [manualSeat, setManualSeat] = useState("");
  const [rating, setRating] = useState<number | null>(null);
  const [features, setFeatures] = useState<string[]>([]);
  const [content, setContent] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const ticket = tickets.find((t) => t.id === ticketId);
  const isSeat = category === "seat";
  const needsStadium = isSeat || category === "food" || category === "info";
  // 좌석 배치를 아는 구장은 골라서, 모르는 구장은 직접 적는다. 구장을 바꾸면 없는 선택은 버려진다.
  const picked = STADIUMS.find((s) => s.name === stadium);
  const zones = SEAT_ZONES[picked?.id ?? ""];
  const zone = zones?.find((z) => z.name === zoneName);
  const zoneBlock = zone?.blocks.includes(block) ? block : "";
  const seatLabel = zones
    ? zone && (zone.blocks.length === 0 || zoneBlock)
      ? `${zone.name} ${zoneBlock}`.trim()
      : ""
    : manualSeat.trim();
  const isValid =
    !!category &&
    (isSeat || !!content.trim()) &&
    (!needsStadium || !!stadium) &&
    (!isSeat || (!!seatLabel && !!rating)) &&
    (category !== "info" || !!tipType);

  const selectTicket = (id: string) => {
    setTicketId(id);
    setSeat(tickets.find((t) => t.id === id)?.seat.slice(0, 20) ?? "");
  };

  /** 지금 카테고리의 칸만 태그로 남긴다. 다른 카테고리에서 고른 값은 버린다. */
  const buildTags = () => {
    if (category === "review") {
      return toPostTags(
        ticket ? [ticketStadium(ticket), matchTag(ticket), seat] : [seat],
      );
    }
    if (isSeat) return toPostTags([stadium, seatLabel]);
    if (category === "food") return toPostTags([stadium, shop]);
    if (category === "info") return toPostTags([stadium, tipType]);
    return [];
  };

  const handleSubmit = async () => {
    if (!isValid || isLoading) return;
    setIsLoading(true);

    try {
      const res = await fetch("/api/board", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          // 한마디 없이 올린 자리 후기는 자리 이름이 제목이 된다.
          title: titleFromContent(content) || `${picked?.city} ${seatLabel}`,
          content,
          tags: buildTags(),
          rating: isSeat ? rating : null,
          features: isSeat ? features : [],
          images,
        }),
      });

      if (!res.ok) {
        const { error } = await res.json();
        alert(error);
        setIsLoading(false);
        return;
      }

      const post = await res.json();
      router.push(`/board/${post.id}`); // 작성 후 상세 페이지로 이동
    } catch {
      alert("글 작성에 실패했습니다. 다시 시도해주세요.");
      setIsLoading(false);
    }
  };

  const stadiumField = (
    <label className="flex flex-col gap-2 text-sm font-bold text-body">
      <span>
        구장 <span className="text-red-400">*</span>
      </span>
      <select
        value={stadium}
        onChange={(e) => setStadium(e.target.value)}
        className={`${FIELD} font-normal`}
      >
        <option value="">구장을 골라 주세요</option>
        {STADIUMS.map((s) => (
          <option key={s.id} value={s.name}>
            {s.name}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <div className="flex flex-1 font-sans w-full">
      <div className="flex flex-col w-full max-w-3xl mx-auto px-4 py-5 md:px-8 md:py-10 gap-4">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => router.back()}
            className="py-2 text-sm font-semibold text-body"
          >
            닫기
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!isValid || isLoading}
            className={`px-5 py-2 rounded-xl text-sm font-semibold text-white transition-colors ${
              isValid ? "bg-signature hover:brightness-90" : "bg-[#a3a3a3]"
            }`}
          >
            {isLoading ? "올리는 중..." : "올리기"}
          </button>
        </div>

        <div className="flex flex-col gap-5 bg-white rounded-2xl px-4 py-5 md:px-8 md:py-8">
          <div className="grid grid-cols-5 gap-1.5">
            {WRITE_CATEGORIES.map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={category === key}
                onClick={() => setCategory(key)}
                className={`min-w-0 whitespace-nowrap rounded-lg border py-2 text-[13px] font-semibold transition-colors ${
                  category === key
                    ? "bg-signature text-white border-signature"
                    : "bg-white text-body border-line"
                }`}
              >
                {WRITE_TAB_LABELS[key]}
              </button>
            ))}
          </div>

          {category === "review" && (
            <>
              {tickets.length > 0 && (
                <label className="flex flex-col gap-2 text-sm font-bold text-body">
                  내 티켓
                  <select
                    value={ticketId}
                    onChange={(e) => selectTicket(e.target.value)}
                    className={`${FIELD} font-normal`}
                  >
                    <option value="">티켓 없이 쓰기</option>
                    {tickets.map((t) => (
                      <option key={t.id} value={t.id}>
                        {matchTag(t)}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <label className="flex flex-col gap-2 text-sm font-bold text-body">
                좌석
                <input
                  value={seat}
                  onChange={(e) => setSeat(e.target.value)}
                  maxLength={20}
                  placeholder="예: 3루 내야 12블록 (비우면 안 보여요)"
                  className={`${FIELD} font-normal`}
                />
              </label>
            </>
          )}

          {needsStadium && stadiumField}

          {category === "food" && (
            <label className="flex flex-col gap-2 text-sm font-bold text-body">
              매장 이름
              <input
                value={shop}
                onChange={(e) => setShop(e.target.value)}
                maxLength={20}
                placeholder="어느 매장이에요?"
                className={`${FIELD} font-normal`}
              />
            </label>
          )}

          {category === "info" && (
            <div className="flex flex-col gap-2">
              <span className="text-sm font-bold text-body">
                종류 <span className="text-red-400">*</span>
              </span>
              <div className="flex gap-4">
                {TIP_TYPES.map((type) => (
                  <label
                    key={type}
                    className="flex items-center gap-1.5 py-1 text-sm text-ink"
                  >
                    <input
                      type="radio"
                      name="tipType"
                      checked={tipType === type}
                      onChange={() => setTipType(type)}
                      className="accent-signature"
                    />
                    {type}
                  </label>
                ))}
              </div>
            </div>
          )}

          {isSeat && zones && (
            <div className="flex flex-col gap-2">
              <span className="text-sm font-bold text-body">
                좌석 <span className="text-red-400">*</span>
              </span>
              <div className="grid grid-cols-[3fr_2fr] gap-2">
                <select
                  aria-label="좌석 구역"
                  value={zone?.name ?? ""}
                  onChange={(e) => {
                    setZoneName(e.target.value);
                    setBlock("");
                  }}
                  className={FIELD}
                >
                  <option value="">구역</option>
                  {zones.map((z) => (
                    <option key={z.name} value={z.name}>
                      {z.name}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="좌석 블록"
                  value={zoneBlock}
                  onChange={(e) => setBlock(e.target.value)}
                  disabled={!zone || zone.blocks.length === 0}
                  className={`${FIELD} disabled:text-hint`}
                >
                  <option value="">
                    {zone && zone.blocks.length === 0 ? "번호 없음" : "블록"}
                  </option>
                  {zone?.blocks.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {isSeat && !zones && (
            <label className="flex flex-col gap-2 text-sm font-bold text-body">
              <span>
                좌석 <span className="text-red-400">*</span>
              </span>
              <input
                value={manualSeat}
                onChange={(e) => setManualSeat(e.target.value)}
                maxLength={20}
                placeholder={
                  stadium ? "예: 1루 내야 114블록" : "구장을 먼저 골라 주세요"
                }
                disabled={!stadium}
                className={`${FIELD} font-normal`}
              />
            </label>
          )}

          {isSeat && (
            <>
              <PostImagePicker
                images={images}
                onChange={setImages}
                label="시야 사진"
              />
              <SeatReviewFields
                rating={rating}
                onRating={setRating}
                features={features}
                onFeatures={setFeatures}
              />
            </>
          )}

          <label className="flex flex-col gap-2 text-sm font-bold text-body">
            <span>
              {isSeat ? "한마디" : "내용"}
              {!isSeat && <span className="text-red-400"> *</span>}
            </span>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              maxLength={3000}
              rows={isSeat ? 3 : 10}
              placeholder={PLACEHOLDERS[category] ?? "카테고리를 먼저 골라 주세요"}
              className={`${FIELD} font-normal resize-none leading-relaxed`}
            />
            <span className="text-right text-xs font-normal text-caption">
              첫 줄이 제목이 돼요 · {content.length}/3000
            </span>
          </label>

          {!isSeat && (
            <PostImagePicker images={images} onChange={setImages} />
          )}
        </div>
      </div>
    </div>
  );
}

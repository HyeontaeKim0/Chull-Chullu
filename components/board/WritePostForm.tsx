"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import PostImagePicker from "@/components/board/PostImagePicker";
import SeatReviewFields from "@/components/board/SeatReviewFields";
import {
  matchTag,
  TIP_TYPES,
  titleFromContent,
  toPostTags,
} from "@/lib/board/postFields";
import { EMPTY_SEAT, seatLabelOf, zonesOf } from "@/lib/board/seatPick";
import { FIELD, SeatPicker, StadiumSelect } from "./SeatPicker";
import ShopSearch from "./ShopSearch";
import type { TicketData } from "@/lib/tickets/ticket";
import {
  BOARD_CATEGORY_LABELS,
  WRITE_CATEGORIES,
} from "@/lib/utils/BoardCategories";
import { getMapQuery, getStadiumByTeam, STADIUMS } from "@/lib/utils/stadiums";
import type { TeamCode } from "@/lib/utils/teams";

export type WriteTicket = Pick<
  TicketData,
  "id" | "date" | "home" | "away" | "homeScore" | "awayScore" | "seat"
>;

const PLACEHOLDERS: Record<string, string> = {
  seat: "한마디 (안 써도 돼요)",
  food: "뭘 먹었고, 맛은 어땠어요?",
  info: "다른 팬에게 알려주고 싶은 것을 적어 주세요",
  free: "하고 싶은 이야기를 적어 주세요",
};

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
  const [shop, setShop] = useState("");
  const [tipType, setTipType] = useState("");
  const [seat, setSeat] = useState(EMPTY_SEAT);
  const [rating, setRating] = useState<number | null>(null);
  const [features, setFeatures] = useState<string[]>([]);
  const [content, setContent] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const ticket = tickets.find((t) => t.id === ticketId);
  const isSeat = category === "seat";
  const needsStadium = isSeat || category === "food" || category === "info";
  const picked = STADIUMS.find((s) => s.name === stadium);
  const zones = zonesOf(stadium);
  const seatLabel = seatLabelOf(stadium, seat);
  const isValid =
    !!category &&
    (isSeat ? !!seatLabel && !!rating : !!content.trim()) &&
    (!needsStadium || !!stadium) &&
    (category !== "info" || !!tipType);

  const selectTicket = (id: string) => {
    setTicketId(id);
    const next = tickets.find((t) => t.id === id);
    if (!next) return;
    const home = getStadiumByTeam(next.home as TeamCode);
    if (home) setStadium(home.name);
    setSeat((prev) => ({ ...prev, manual: next.seat.slice(0, 20) }));
  };

  /** 지금 카테고리의 칸만 태그로 남긴다. 다른 카테고리에서 고른 값은 버린다. */
  const buildTags = () => {
    if (isSeat) {
      return toPostTags([stadium, ticket ? matchTag(ticket) : "", seatLabel]);
    }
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
          // 한마디 없이 올린 좌석 후기는 자리 이름이 제목이 된다.
          title: titleFromContent(content) || seatLabel,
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
    <StadiumSelect
      value={stadium}
      onChange={(next) => {
        setStadium(next);
        setShop("");
      }}
    />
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
          <div className="grid grid-cols-4 gap-1.5">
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
                {BOARD_CATEGORY_LABELS[key]}
              </button>
            ))}
          </div>

          {isSeat && tickets.length > 0 && (
            <label className="flex flex-col gap-2 text-sm font-bold text-body">
              내 티켓
              <select
                value={ticketId}
                onChange={(e) => selectTicket(e.target.value)}
                className={`${FIELD} select-arrow font-normal`}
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

          {needsStadium && stadiumField}

          {isSeat && ticket?.seat && zones && (
            <p className="-mb-3 text-xs text-caption">
              티켓에 적은 좌석: {ticket.seat}
            </p>
          )}
          {isSeat && (
            <SeatPicker stadium={stadium} pick={seat} onPick={setSeat} />
          )}

          {category === "food" && (
            <ShopSearch
              key={stadium}
              query={picked ? getMapQuery(picked) : ""}
              value={shop}
              onChange={setShop}
              className={FIELD}
            />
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
              placeholder={
                PLACEHOLDERS[category] ?? "카테고리를 먼저 골라 주세요"
              }
              className={`${FIELD} font-normal resize-none leading-relaxed`}
            />
            <span className="text-right text-xs font-normal text-caption">
              첫 줄이 제목이 돼요 · {content.length}/3000
            </span>
          </label>

          {!isSeat && <PostImagePicker images={images} onChange={setImages} />}
        </div>
      </div>
    </div>
  );
}

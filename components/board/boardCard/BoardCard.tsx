import Image from "next/image";
import { bodyWithoutTitle, placeLine, seatParts } from "@/lib/board/postFields";
import { SEAT_FEATURE_GROUPS } from "@/lib/board/seatReview";
import { getOptimizedCloudinaryUrl } from "@/lib/utils/cloudinary";
import { BOARD_CATEGORY_LABELS } from "@/lib/utils/BoardCategories";
import { getStadiumTags, STADIUMS } from "@/lib/utils/stadiums";
import type { BoardPost } from "@/lib/types/BoardData";
import formatRelativeTime from "@/lib/utils/FormatRelativeTime";

export type { BoardPost };

export default function BoardCard({ post }: { post: BoardPost }) {
  // 좌석 후기의 태그는 [구장, (경기), 좌석] 순서다. 카드 제목은 "좌석 > 지역", 평점은 카테고리 옆에 둔다.
  const isSeat = post.rating != null;
  const parts = seatParts(post.tags);
  const seat = isSeat ? parts.seat : undefined;
  const heading = seat ?? post.title;
  const city = isSeat
    ? STADIUMS.find((s) => getStadiumTags(s.name).includes(parts.stadium))?.city
    : undefined;
  // 좌석 후기는 제목이 좌석 이름이라 한마디를 통째로 보여 준다.
  const body = isSeat
    ? post.content
    : bodyWithoutTitle(post.title, post.content);
  const place = placeLine(isSeat ? parts.match : post.tags);

  return (
    <div className="flex flex-col w-full rounded-2xl bg-white overflow-hidden border border-transparent px-4 py-4 md:px-6 md:py-5 gap-3 cursor-pointer break-keep hover:border-signature transition-colors">
      {/* 상단: 글 요약 (사진이 있으면 오른쪽에 대표 사진) */}
      <div className="flex items-start gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="mb-0.5 flex items-center gap-1.5">
            <span className="text-[11px] font-medium text-caption bg-[#f1f2f4] rounded px-1.5 py-0.5">
              {BOARD_CATEGORY_LABELS[post.category] ?? post.category}
            </span>
            {isSeat && (
              <span className="text-xs font-bold text-ink">
                <span className="text-[#f5a623]">★</span>
                {post.rating}/5
              </span>
            )}
          </div>
          <h3 className="flex items-center gap-1.5 text-base font-bold text-ink leading-snug">
            {/* 이름이 길면 이름만 줄이고 지역은 남긴다. */}
            <span className="truncate">{heading}</span>
            {city && (
              <span className="shrink-0">
                <span className="font-normal text-hint">&gt;</span> {city}
              </span>
            )}
          </h3>
          {/* 좋았던 점과 아쉬웠던 점을 한 줄씩, 첫 항목과 나머지 개수만 보여 준다. */}
          {post.features.length > 0 && (
            <div className="mt-px flex flex-col gap-1">
              {SEAT_FEATURE_GROUPS.map((group) => {
                const picked = post.features.filter((f) =>
                  group.features.includes(f),
                );
                if (picked.length === 0) return null;
                return (
                  <p
                    key={group.label}
                    className="flex items-baseline gap-1.5 text-[13px] text-body"
                  >
                    <span className="shrink-0 text-[11px] font-bold text-caption">
                      {group.good ? "좋아요" : "아쉬워"}
                    </span>
                    <span className="truncate">{picked[0]}</span>
                    {picked.length > 1 && (
                      <span className="shrink-0 text-[11px] text-caption">
                        외 {picked.length - 1}개
                      </span>
                    )}
                  </p>
                );
              })}
            </div>
          )}
          {body && (
            <p className="text-sm text-body leading-relaxed line-clamp-2">
              {body}
            </p>
          )}
          {place && (
            <p className="text-xs text-caption line-clamp-1">{place}</p>
          )}
        </div>
        {post.images.length > 0 && (
          <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-[#f1f2f4] md:h-24 md:w-24">
            <Image
              src={getOptimizedCloudinaryUrl(post.images[0], { width: 240 })}
              alt=""
              fill
              sizes="96px"
              className="object-cover"
            />
            {post.images.length > 1 && (
              <span className="absolute bottom-1 right-1 rounded bg-black/60 px-1.5 py-0.5 text-[10px] font-medium leading-none text-white">
                {post.images.length}
              </span>
            )}
          </div>
        )}
      </div>

      {/* 하단: 작성자 + 날짜 + 조회/댓글 */}
      <div className="flex items-center justify-between text-xs text-caption pt-1">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-body">
            {post.author.displayName}
          </span>
          <span>·</span>
          <span>{formatRelativeTime(post.createdAt)}</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
            {post.likeCount}
          </span>
          <span className="flex items-center gap-1">
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
            {post._count.comments}
          </span>
        </div>
      </div>
    </div>
  );
}

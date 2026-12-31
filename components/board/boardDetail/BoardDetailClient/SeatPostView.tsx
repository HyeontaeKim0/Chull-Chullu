import Image from "next/image";
import PostImageGallery from "@/components/board/PostImageGallery";
import { seatParts } from "@/lib/board/postFields";
import { RATINGS, SEAT_FEATURE_GROUPS } from "@/lib/board/seatReview";
import type { BoardPostDetail } from "@/lib/types/BoardData";
import { BOARD_CATEGORY_LABELS } from "@/lib/utils/BoardCategories";
import { getOptimizedCloudinaryUrl } from "@/lib/utils/cloudinary";
import { getStadiumTags, STADIUMS } from "@/lib/utils/stadiums";
import PostAuthorRow from "./PostAuthorRow";

/** 좌석 후기 읽기 화면. 시야 사진을 먼저 크게 보여 주고 그 아래에 좌석 이름을 쓴다. */
export default function SeatPostView({
  post,
  rating,
  viewCount,
}: {
  post: BoardPostDetail;
  rating: number;
  viewCount: number;
}) {
  const { stadium, match, seat } = seatParts(post.tags);
  const place = STADIUMS.find((s) =>
    getStadiumTags(s.name).includes(stadium),
  )?.label;
  const [cover, ...rest] = post.images;

  return (
    <div className="flex flex-col gap-5 break-keep">
      {cover && (
        // 카드 안쪽 여백을 없애 사진을 카드 폭 가득, 잘리거나 가려지지 않게 보여 준다.
        <div className="-mx-4 -mt-5 md:-mx-8 md:-mt-8">
          <Image
            src={getOptimizedCloudinaryUrl(cover, { width: 1200 })}
            alt="시야 사진"
            width={1200}
            height={900}
            loading="eager"
            className="h-auto w-full"
            sizes="(max-width: 768px) 100vw, 768px"
          />
        </div>
      )}

      <div className="flex flex-col gap-1">
        <span className="text-xs text-caption">
          {[place, BOARD_CATEGORY_LABELS[post.category], ...match]
            .filter(Boolean)
            .join(" · ")}
        </span>
        <h1 className="text-xl md:text-2xl font-bold text-ink leading-snug">
          {seat ?? post.title}
        </h1>
      </div>

      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-bold text-ink">이 자리 시야</span>
        <div
          role="img"
          aria-label={`5점 만점에 ${rating}점`}
          className="flex items-center gap-1"
        >
          {RATINGS.map((n) => (
            <span
              key={n}
              className={`text-2xl leading-none ${n <= rating ? "text-[#f5a623]" : "text-line"}`}
            >
              ★
            </span>
          ))}
          <span className="ml-1.5 text-base font-bold text-ink">
            {rating}/5
          </span>
        </div>
      </div>

      {post.features.length > 0 && (
        <div className="flex flex-col gap-4 border-t border-line pt-4">
          {SEAT_FEATURE_GROUPS.map((group) => {
            const picked = post.features.filter((f) =>
              group.features.includes(f),
            );
            if (picked.length === 0) return null;
            return (
              <section key={group.label} className="flex flex-col gap-2">
                <h2 className="text-xs font-bold text-caption">
                  {group.label}
                </h2>
                <ul className="flex flex-col gap-2">
                  {picked.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-center gap-2.5 text-sm text-body"
                    >
                      {/* 좋았던 점은 채운 마름모, 아쉬웠던 점은 빈 마름모 */}
                      <span
                        className={`h-1.5 w-1.5 shrink-0 rotate-45 border border-signature ${group.good ? "bg-signature" : ""}`}
                      />
                      {feature}
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}

      {post.content && (
        <div className="text-sm text-ink leading-7 whitespace-pre-wrap">
          {post.content}
        </div>
      )}
      {rest.length > 0 && (
        <div className="-mx-4 md:-mx-8">
          <PostImageGallery images={rest} plain />
        </div>
      )}

      <div className="border-t border-line pt-5">
        <PostAuthorRow post={post} viewCount={viewCount} />
      </div>
    </div>
  );
}

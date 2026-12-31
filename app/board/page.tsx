import { Suspense } from "react";
import Link from "next/link";
import { HOT_FILTER, WRITE_CATEGORIES } from "@/lib/utils/BoardCategories";
import { getStadiumTags } from "@/lib/utils/stadiums";

import CreatePostButton from "@/components/board/createPost/Button";
import BoardSideFilters from "@/components/board/sideFilters/SideFilters";
import StadiumFilter from "@/components/board/sideFilters/StadiumFilter";
import BoardCard from "@/components/board/boardCard/BoardCard";
import { getBoardPosts, getHotBoardPosts } from "@/lib/services/boardService";
import { presentBoardPosts } from "@/lib/utils/boardPresenter";
import type { Metadata } from "next";
import { auth } from "@/auth";

export const metadata: Metadata = {
  title: "커뮤니티",
  description: "좌석 후기, 구장 먹거리, 구장 꿀팁을 나누는 야구 커뮤니티입니다.",
  alternates: {
    canonical: "/board",
  },
};

export default async function BoardPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; tag?: string }>;
}) {
  const { category, tag } = await searchParams;

  const viewerId = (await auth())?.user?.id;
  const [rawPosts, rawHotPosts] = await Promise.all([
    getBoardPosts(undefined, undefined, viewerId),
    getHotBoardPosts(undefined, viewerId),
  ]);
  const allPosts = presentBoardPosts(rawPosts);
  const hotPosts = presentBoardPosts(rawHotPosts);
  const isHot = category === HOT_FILTER;
  const byCategory = isHot
    ? hotPosts
    : category
      ? allPosts.filter((p) => p.category === category)
      : allPosts;
  // 구장 필터(태그)는 좌석 후기와 먹거리에서만 쓴다.
  const hasStadiumFilter = category === "seat" || category === "food";
  const stadiumTag = hasStadiumFilter ? tag : undefined;
  const filteredPosts =
    stadiumTag
      ? byCategory.filter((p) =>
          getStadiumTags(stadiumTag).some((name) => p.tags.includes(name)),
        )
      : byCategory;

  const countOf = (key: string) =>
    allPosts.filter((p) => p.category === key).length;
  // 인기 필터는 항상 맨 앞에 보인다. 옛 카테고리 글은 필터 없이 "전체"에서만 보인다.
  const filterCounts = Object.fromEntries([
    [HOT_FILTER, hotPosts.length],
    ...(countOf("notice") > 0 ? [["notice", countOf("notice")]] : []),
    ...WRITE_CATEGORIES.map((key) => [key, countOf(key)]),
  ]) as Record<string, number>;

  const tagCounts = allPosts
    .flatMap((p) => p.tags)
    .reduce(
      (acc, tag) => {
        acc[tag] = (acc[tag] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );

  const popularTags = Object.entries(tagCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([tag]) => tag);

  // 보고 있던 카테고리와 구장을 골라 둔 채로 글쓰기를 연다.
  const writeParams = new URLSearchParams();
  if (category && WRITE_CATEGORIES.includes(category)) {
    writeParams.set("category", category);
    if (stadiumTag) writeParams.set("tag", stadiumTag);
  }
  const writeHref = writeParams.size
    ? `/board/create?${writeParams}`
    : "/board/create";

  return (
    <div className="flex flex-1 font-sans w-full">
      {/* 모바일: 단일 컬럼 / 데스크탑: 사이드바 + 콘텐츠 */}
      <div className="flex w-full max-w-6xl mx-auto">
        {/* 데스크탑 사이드바 */}
        <div className="hidden md:flex flex-col py-10 px-8 w-[280px] shrink-0">
          <CreatePostButton href={writeHref} />
          <Suspense>
            <BoardSideFilters
              categories={filterCounts}
              popularTags={popularTags}
            />
          </Suspense>
        </div>

        {/* 메인 콘텐츠 */}
        {/* min-w-0: 없으면 가로로 넘기는 카테고리 칩 너비만큼 본문이 넓어져 카드가 잘린다. */}
        <div className="flex min-w-0 flex-col gap-3 flex-1 font-sans px-4 py-5 md:py-10 md:px-6">
          {/* 모바일 카테고리 필터 + 글쓰기 버튼 */}
          <div className="flex items-center gap-2 md:hidden">
            <div className="flex-1 overflow-hidden">
              <Suspense>
                <BoardSideFilters
                  categories={filterCounts}
                  popularTags={popularTags}
                  mobileMode
                />
              </Suspense>
            </div>
            <div className="shrink-0">
              <CreatePostButton compact href={writeHref} />
            </div>
          </div>

          {hasStadiumFilter && (
            <Suspense>
              <StadiumFilter />
            </Suspense>
          )}

          {/* 게시글 목록 */}
          <div className="flex flex-col gap-3">
            {filteredPosts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-caption">
                <p className="text-lg font-bold mb-1">
                  {isHot
                    ? "아직 인기 게시글이 없어요"
                    : stadiumTag
                      ? "이 구장 후기가 아직 없어요"
                      : "아직 게시글이 없어요"}
                </p>
                <p className="text-sm">
                  {isHot
                    ? "게시판에서 글을 읽어보면 순위가 올라가요!"
                    : stadiumTag
                      ? category === "seat"
                        ? "앉아 본 자리를 첫 후기로 남겨 보세요!"
                        : "먹어 본 음식을 첫 후기로 남겨 보세요!"
                      : "첫 번째 글을 작성해보세요!"}
                </p>
              </div>
            ) : (
              filteredPosts.map((post) => (
                <Link key={post.id} href={`/board/${post.id}`}>
                  <BoardCard post={post} />
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

import type { BoardPostDetail } from "@/lib/types/BoardData";
import {
  BOARD_CATEGORY_LABELS,
  WRITE_CATEGORIES,
} from "@/lib/utils/BoardCategories";
import PostAuthorRow from "./PostAuthorRow";
import type { PostEditor } from "./usePostEditor";

/** 카테고리·제목(수정 모드면 입력창)과 작성자·조회수·댓글 수. */
export default function PostHeader({
  post,
  editor,
  viewCount,
}: {
  post: BoardPostDetail;
  editor: PostEditor;
  viewCount: number;
}) {
  const { isEditing } = editor;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-2 flex-1">
          {/* 카테고리 */}
          {isEditing ? (
            <div className="flex flex-wrap gap-2">
              {(post.category === "seat"
                ? ["seat"]
                : [...new Set([...WRITE_CATEGORIES, post.category])].filter(
                    (key) => key !== "seat",
                  )
              )
                .filter((key) => key !== "notice")
                .map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => editor.setCategory(key)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
                      editor.category === key
                        ? "bg-signature text-white border-signature"
                        : "bg-white text-body border-line hover:border-signature hover:text-signature"
                    }`}
                  >
                    {BOARD_CATEGORY_LABELS[key] ?? key}
                  </button>
                ))}
            </div>
          ) : (
            <span className="text-[11px] font-medium text-caption bg-[#f1f2f4] rounded px-1.5 py-0.5 w-fit">
              {BOARD_CATEGORY_LABELS[post.category] ?? post.category}
            </span>
          )}

          {/* 제목 */}
          {isEditing && editor.hasOwnTitle ? (
            <input
              type="text"
              value={editor.title}
              onChange={(e) => editor.setTitle(e.target.value)}
              maxLength={100}
              placeholder="제목을 입력해주세요"
              className="w-full border border-line rounded-lg px-4 py-2.5 text-base font-bold text-ink placeholder-hint focus:outline-none focus:border-signature transition-colors"
            />
          ) : isEditing ? null : (
            <h1 className="text-lg md:text-xl font-bold text-ink leading-snug">
              {post.title}
            </h1>
          )}
        </div>
      </div>

      <div className="border-b border-line pb-5">
        <PostAuthorRow post={post} viewCount={viewCount} />
      </div>
    </div>
  );
}

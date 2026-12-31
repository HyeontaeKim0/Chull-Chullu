import { bodyWithoutTitle } from "@/lib/board/postFields";
import PostImageGallery from "@/components/board/PostImageGallery";
import PostImagePicker from "@/components/board/PostImagePicker";
import SeatReviewFields from "@/components/board/SeatReviewFields";
import SeatReviewSummary from "@/components/board/SeatReviewSummary";
import type { BoardPostDetail } from "@/lib/types/BoardData";
import type { PostEditor } from "./usePostEditor";

/** 본문과 사진. 수정 모드에서는 사진 선택기와 입력창. */
export default function PostBody({
  post,
  editor,
}: {
  post: BoardPostDetail;
  editor: PostEditor;
}) {
  if (editor.isEditing) {
    return (
      <div className="flex flex-col gap-4">
        <PostImagePicker images={editor.images} onChange={editor.setImages} />
        {post.category === "seat" && (
          <SeatReviewFields
            rating={editor.rating}
            onRating={editor.setRating}
            features={editor.features}
            onFeatures={editor.setFeatures}
          />
        )}
        <textarea
          value={editor.content}
          onChange={(e) => editor.setContent(e.target.value)}
          maxLength={3000}
          rows={14}
          placeholder="내용을 입력해주세요"
          className="w-full border border-line rounded-lg px-4 py-3 text-sm text-ink placeholder-hint focus:outline-none focus:border-signature transition-colors resize-none leading-relaxed"
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <SeatReviewSummary rating={post.rating} features={post.features} />
      <div className="text-sm text-ink leading-7 whitespace-pre-wrap">
        {bodyWithoutTitle(post.title, post.content)}
      </div>
      <PostImageGallery images={post.images ?? []} />
    </div>
  );
}

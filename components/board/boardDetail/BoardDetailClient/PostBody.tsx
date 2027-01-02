import { bodyWithoutTitle } from "@/lib/board/postFields";
import PostImageGallery from "@/components/board/PostImageGallery";
import PostImagePicker from "@/components/board/PostImagePicker";
import SeatReviewFields from "@/components/board/SeatReviewFields";
import { SeatPicker, StadiumSelect } from "@/components/board/SeatPicker";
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
        {post.category === "seat" && (
          <>
            <StadiumSelect
              value={editor.stadium}
              onChange={editor.setStadium}
            />
            {editor.keptSeat && (
              <p className="-mb-2 text-xs text-caption">
                지금 좌석: {editor.keptSeat}
              </p>
            )}
            <SeatPicker
              stadium={editor.stadium}
              pick={editor.seat}
              onPick={editor.setSeat}
            />
          </>
        )}
        <PostImagePicker
          label={post.category === "seat" ? "시야 사진" : undefined}
          images={editor.images}
          onChange={editor.setImages}
        />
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
          placeholder={
            post.category === "seat"
              ? "한마디 (안 써도 돼요)"
              : "내용을 입력해주세요"
          }
          className="w-full border border-line rounded-lg px-4 py-3 text-sm text-ink placeholder-hint focus:outline-none focus:border-signature transition-colors resize-none leading-relaxed"
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="text-sm text-ink leading-7 whitespace-pre-wrap">
        {bodyWithoutTitle(post.title, post.content)}
      </div>
      <PostImageGallery images={post.images ?? []} />
    </div>
  );
}

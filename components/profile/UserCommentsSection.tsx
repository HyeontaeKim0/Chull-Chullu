import Link from "next/link";
import type { UserBoardComment } from "@/lib/types/ProfileData";

export default function UserCommentsSection({
  comments,
  hideHeader = false,
}: {
  comments: UserBoardComment[];
  hideHeader?: boolean;
}) {
  return (
    <section className="flex flex-col gap-4 w-full">
      {!hideHeader && (
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-bold text-ink">작성한 댓글</h2>
          <span className="text-sm text-caption">({comments.length}개)</span>
        </div>
      )}
      {comments.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 rounded-2xl bg-white text-caption">
          <p className="text-sm font-semibold">아직 작성한 댓글이 없어요</p>
          <Link
            href="/board"
            className="mt-3 text-sm font-semibold text-signature hover:underline"
          >
            게시판 둘러보기
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {comments.map((comment) => (
            <CommentItem key={comment.id} comment={comment} />
          ))}
        </div>
      )}
    </section>
  );
}

function CommentItem({ comment }: { comment: UserBoardComment }) {
  const formattedDate = new Date(comment.createdAt).toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });

  return (
    <Link
      href={`/board/${comment.post.id}`}
      className="flex flex-col gap-2 rounded-2xl bg-white px-5 py-4"
    >
      <p className="text-sm text-ink leading-relaxed line-clamp-2">
        {comment.content}
      </p>
      <div className="flex items-center justify-between text-xs text-caption border-t border-line pt-2">
        <span className="font-semibold text-body line-clamp-1">
          {comment.post.title}
        </span>
        <span className="shrink-0 ml-2">{formattedDate}</span>
      </div>
    </Link>
  );
}

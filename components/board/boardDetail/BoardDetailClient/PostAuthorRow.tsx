import ProfileAvatar from "@/components/team/ProfileAvatar";
import type { BoardPostDetail } from "@/lib/types/BoardData";
import { countAllComments } from "../CommentSection/commentTree";
import formatDate from "@/lib/utils/formatDate";

/** 작성자·작성일·조회수·댓글 수 한 줄. */
export default function PostAuthorRow({
  post,
  viewCount,
}: {
  post: BoardPostDetail;
  viewCount: number;
}) {
  return (
      <div className="flex items-center justify-between gap-3 text-xs text-caption">
        <div className="flex min-w-0 items-center gap-2.5">
          <ProfileAvatar
            team={post.author.team}
            size={36}
            isOperator={post.author.role === "ADMIN"}
          />
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="truncate text-sm font-semibold text-body">
              {post.author.displayName}
            </span>
            <span>{formatDate(post.createdAt)}</span>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <span className="flex items-center gap-1">
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
            {viewCount}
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
            {countAllComments(post.comments)}
          </span>
        </div>
      </div>
  );
}

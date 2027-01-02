"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { BoardPostDetail } from "@/lib/types/BoardData";
import DeleteConfirmModal, {
  useOverlayState,
} from "@/components/common/DeleteConfirmModal";
import { useAuthGate } from "@/components/board/useAuthGate";
import ReportBlockButton from "@/components/moderation/ReportBlockButton";
import AuthorActions from "./AuthorActions";
import LikeShareBar from "./LikeShareBar";
import PostBody from "./PostBody";
import PostHeader from "./PostHeader";
import PostTags from "./PostTags";
import SeatPostView from "./SeatPostView";
import { usePostEditor } from "./usePostEditor";
import { useViewCount } from "./useViewCount";

interface BoardDetailClientProps {
  post: BoardPostDetail;
  currentUserId?: string;
  hasTeam?: boolean;
  isLiked?: boolean;
}

export default function BoardDetailClient({
  post,
  currentUserId,
  hasTeam = false,
  isLiked = false,
}: BoardDetailClientProps) {
  const router = useRouter();
  const { ensure, loginModal } = useAuthGate({ currentUserId, hasTeam });
  const deleteModalState = useOverlayState();
  const isAuthor = post.isMine;

  const viewCount = useViewCount(post.id, post.viewCount, isAuthor);
  const editor = usePostEditor(post);
  const [isDeleting, setIsDeleting] = useState(false);
  // 좌석 후기는 읽을 때만 사진 우선 화면을 쓴다. 수정 화면은 다른 글과 같다.
  const seatRating =
    post.category === "seat" && !editor.isEditing ? post.rating : null;

  const handleDelete = async () => {
    setIsDeleting(true);

    try {
      const res = await fetch(`/api/board/${post.id}`, { method: "DELETE" });
      if (res.ok) {
        deleteModalState.close();
        router.push("/board");
        router.refresh();
      } else {
        const { error } = await res.json();
        alert(error ?? "삭제에 실패했습니다.");
      }
    } catch {
      alert("삭제 중 오류가 발생했습니다.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <article
      // 사진이 맨 위에 오는 좌석 후기는 모서리가 사진을 깎지 않게 위를 각지게 둔다.
      className={`flex flex-col bg-white rounded-2xl px-4 py-5 md:px-8 md:py-8 gap-5 md:gap-6 ${
        seatRating != null && post.images.length > 0 ? "rounded-t-none" : ""
      }`}
    >
      {seatRating != null ? (
        <SeatPostView post={post} rating={seatRating} viewCount={viewCount} />
      ) : (
        <>
          <PostHeader post={post} editor={editor} viewCount={viewCount} />
          <PostBody post={post} editor={editor} />
        </>
      )}
      <LikeShareBar
        postId={post.id}
        title={post.title}
        initialLikeCount={post.likeCount}
        initialIsLiked={isLiked}
        ensureAuth={ensure}
      />
      {isAuthor && (
        <AuthorActions
          editor={editor}
          isDeleting={isDeleting}
          onDelete={deleteModalState.open}
        />
      )}
      {/* 좌석 후기의 태그(구장·경기·좌석)는 위에 이미 보이고, 수정은 구장·좌석 칸에서 한다. */}
      {post.category !== "seat" && <PostTags post={post} editor={editor} />}
      {!isAuthor && !editor.isEditing && post.author.role !== "ADMIN" && (
        <div className="flex justify-end">
          <ReportBlockButton postId={post.id} currentUserId={currentUserId} />
        </div>
      )}
      <DeleteConfirmModal
        state={deleteModalState}
        title="게시글을 삭제하시겠어요?"
        description="삭제한 게시글은 복구할 수 없습니다."
        isPending={isDeleting}
        onConfirm={handleDelete}
      />
      {loginModal}
    </article>
  );
}

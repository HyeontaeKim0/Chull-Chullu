import { useState, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import type { BoardPostDetail } from "@/lib/types/BoardData";
import { titleFromContent } from "@/lib/board/postFields";
import { addTag } from "@/lib/utils/postTags";

/** 글 수정 모드의 입력값과 저장·취소 동작. */
export function usePostEditor(post: BoardPostDetail) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [category, setCategory] = useState(post.category);
  const [title, setTitle] = useState(post.title);
  const [content, setContent] = useState(post.content);
  const [tags, setTags] = useState<string[]>(post.tags);
  const [images, setImages] = useState<string[]>(post.images ?? []);
  const [rating, setRating] = useState(post.rating);
  const [features, setFeatures] = useState<string[]>(post.features);
  const isSeat = post.category === "seat";
  const [tagInput, setTagInput] = useState("");

  const onTagKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if ((e.key === "Enter" || e.key === ",") && tagInput.trim()) {
      e.preventDefault();
      setTags(addTag(tags, tagInput));
      setTagInput("");
    }
  };

  const cancel = () => {
    setCategory(post.category);
    setTitle(post.title);
    setContent(post.content);
    setTags(post.tags);
    setImages(post.images ?? []);
    setRating(post.rating);
    setFeatures(post.features);
    setTagInput("");
    setIsEditing(false);
  };

  // 본문 첫 줄로 만든 제목이면 제목 칸 없이 본문을 따라간다. 따로 쓴 제목은 그대로 고칠 수 있다.
  const hasOwnTitle = post.title !== titleFromContent(post.content);
  const nextTitle = hasOwnTitle
    ? title
    : titleFromContent(content) || (isSeat ? post.title : "");
  const hasBody = isSeat || !!content.trim();
  const canSave =
    !isSaving && !!nextTitle.trim() && hasBody && !!category;

  const save = async () => {
    if (!nextTitle.trim() || !hasBody || !category) return;
    setIsSaving(true);

    try {
      const res = await fetch(`/api/board/${post.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          title: nextTitle,
          content,
          tags,
          images,
          rating,
          features,
        }),
      });

      if (res.ok) {
        setIsEditing(false);
        router.refresh();
      } else {
        const { error } = await res.json();
        alert(error ?? "수정에 실패했습니다.");
      }
    } catch {
      alert("수정 중 오류가 발생했습니다.");
    } finally {
      setIsSaving(false);
    }
  };

  return {
    isEditing,
    isSaving,
    canSave,
    hasOwnTitle,
    startEdit: () => setIsEditing(true),
    cancel,
    save,
    category,
    setCategory,
    title,
    setTitle,
    content,
    setContent,
    tags,
    setTags,
    images,
    setImages,
    rating,
    setRating,
    features,
    setFeatures,
    tagInput,
    setTagInput,
    onTagKeyDown,
  };
}

export type PostEditor = ReturnType<typeof usePostEditor>;

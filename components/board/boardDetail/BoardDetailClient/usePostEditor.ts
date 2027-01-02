import { useState, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import type { BoardPostDetail } from "@/lib/types/BoardData";
import {
  seatParts,
  titleFromContent,
  toPostTags,
} from "@/lib/board/postFields";
import {
  parseSeat,
  seatLabelOf,
  stadiumByTag,
  zonesOf,
} from "@/lib/board/seatPick";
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
  // 좌석 후기의 태그는 직접 고치지 않고 구장·좌석 칸에서 만든다.
  const parts = seatParts(post.tags);
  const firstStadium = stadiumByTag(parts.stadium)?.name ?? "";
  const firstSeat = parseSeat(firstStadium, parts.seat ?? "");
  const [stadium, setStadium] = useState<string>(firstStadium);
  const [seat, setSeat] = useState(firstSeat);
  const sameStadium = stadium === firstStadium;
  // 목록에 없는 좌석 이름(직접 적었던 글)은 새로 고르기 전까지 그대로 둔다.
  const keptSeat =
    sameStadium && zonesOf(stadium) && !firstSeat.zoneName && !seat.zoneName
      ? (parts.seat ?? "")
      : "";
  const seatLabel = keptSeat || seatLabelOf(stadium, seat);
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
    setStadium(firstStadium);
    setSeat(firstSeat);
    setTagInput("");
    setIsEditing(false);
  };

  // 본문 첫 줄로 만든 제목이면 제목 칸 없이 본문을 따라간다. 따로 쓴 제목은 그대로 고칠 수 있다.
  // 좌석 후기는 제목 칸 없이 본문 첫 줄, 본문이 없으면 좌석 이름이 제목이다.
  const hasOwnTitle = !isSeat && post.title !== titleFromContent(post.content);
  const nextTitle = hasOwnTitle
    ? title
    : titleFromContent(content) || (isSeat ? seatLabel : "");
  const isFilled = isSeat ? !!stadium && !!seatLabel : !!content.trim();
  const canSave = !isSaving && !!nextTitle.trim() && isFilled && !!category;

  // 구장을 바꾸면 그 구장에서 본 경기 태그는 뺀다.
  const nextTags = isSeat
    ? toPostTags([
        sameStadium ? parts.stadium : stadium,
        ...(sameStadium ? parts.match : []),
        seatLabel,
      ])
    : tags;

  const save = async () => {
    if (!nextTitle.trim() || !isFilled || !category) return;
    setIsSaving(true);

    try {
      const res = await fetch(`/api/board/${post.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          title: nextTitle,
          content,
          tags: nextTags,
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
    // 수정 버튼은 글 아래에 있어서, 그대로 두면 수정 화면의 중간이 보인다.
    startEdit: () => {
      setIsEditing(true);
      window.scrollTo(0, 0);
    },
    cancel,
    save,
    stadium,
    setStadium,
    seat,
    setSeat,
    keptSeat,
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

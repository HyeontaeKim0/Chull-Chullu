import {
  RATINGS,
  SEAT_FEATURE_GROUPS,
  SEAT_FEATURES,
  SEAT_FEATURES_MAX,
} from "@/lib/board/seatReview";
import { BOARD_CATEGORIES, WRITE_CATEGORIES } from "@/lib/utils/BoardCategories";
import type { CreateBoardPostRequest } from "@/lib/types/BoardData";
import { isCloudinaryImageUrl } from "@/lib/utils/cloudinary";

export const BOARD_POST_TITLE_MAX = 100;
export const BOARD_POST_CONTENT_MAX = 3000;
export const BOARD_POST_TAGS_MAX = 5;
export const BOARD_POST_TAG_MAX = 20;
export const BOARD_POST_IMAGES_MAX = 3;

export function validateBoardPostBody(
  body: CreateBoardPostRequest,
  // allowLegacy: 옛 카테고리 글을 고칠 때만 쓴다.
  options?: { allowNotice?: boolean; allowLegacy?: boolean },
): string | null {
  const allowedCategories = (
    options?.allowLegacy ? BOARD_CATEGORIES : [...WRITE_CATEGORIES, "notice"]
  ).filter((category) => options?.allowNotice || category !== "notice");

  if (!body.category || !allowedCategories.includes(body.category)) {
    return "유효하지 않은 카테고리입니다.";
  }

  const title = body.title?.trim() ?? "";
  if (!title) {
    return "제목을 입력해주세요.";
  }
  if (title.length > BOARD_POST_TITLE_MAX) {
    return `제목은 ${BOARD_POST_TITLE_MAX}자 이내로 입력해주세요.`;
  }

  const content = body.content?.trim() ?? "";
  // 자리 후기는 고르기만 해도 올릴 수 있다.
  if (!content && body.category !== "seat") {
    return "내용을 입력해주세요.";
  }
  if (content.length > BOARD_POST_CONTENT_MAX) {
    return `내용은 ${BOARD_POST_CONTENT_MAX}자 이내로 입력해주세요.`;
  }

  if (body.category === "seat") {
    if (!RATINGS.includes(body.rating as number)) {
      return "시야 평점을 골라주세요.";
    }
    const features = body.features ?? [];
    if (
      features.some((feature) => !SEAT_FEATURES.includes(feature)) ||
      SEAT_FEATURE_GROUPS.some(
        (group) =>
          features.filter((f) => group.features.includes(f)).length >
          SEAT_FEATURES_MAX,
      )
    ) {
      return `좋았던 점과 아쉬웠던 점은 각각 ${SEAT_FEATURES_MAX}개까지 고를 수 있습니다.`;
    }
  }

  const tags = body.tags ?? [];
  if (tags.length > BOARD_POST_TAGS_MAX) {
    return `태그는 최대 ${BOARD_POST_TAGS_MAX}개까지 등록할 수 있습니다.`;
  }

  for (const tag of tags) {
    const trimmed = tag.trim();
    if (!trimmed) {
      return "빈 태그는 등록할 수 없습니다.";
    }
    if (trimmed.length > BOARD_POST_TAG_MAX) {
      return `태그는 ${BOARD_POST_TAG_MAX}자 이내로 입력해주세요.`;
    }
  }

  const images = body.images ?? [];
  if (images.length > BOARD_POST_IMAGES_MAX) {
    return `이미지는 최대 ${BOARD_POST_IMAGES_MAX}장까지 등록할 수 있습니다.`;
  }

  for (const image of images) {
    if (!isCloudinaryImageUrl(image)) {
      return "유효하지 않은 이미지 URL입니다.";
    }
  }

  return null;
}

export function normalizeBoardPostBody(
  body: CreateBoardPostRequest,
): CreateBoardPostRequest {
  return {
    category: body.category,
    title: body.title.trim(),
    content: (body.content ?? "").trim(),
    // 평점과 특징은 자리 후기에만 남긴다.
    rating: body.category === "seat" ? body.rating : null,
    features:
      body.category === "seat" ? [...new Set(body.features ?? [])] : [],
    images: body.images ?? [],
    tags: (body.tags ?? []).map((tag) => tag.trim().replace(/^#/, "")),
  };
}

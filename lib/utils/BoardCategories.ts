// key는 DB에 저장되므로 바꾸지 않는다. game·mate·question은 옛 글에만 남아 있고 새로 쓰지 않는다.
export const BOARD_CATEGORY_LABELS: Record<string, string> = {
  notice: "공지",
  free: "자유",
  game: "경기토크",
  review: "직관 후기",
  seat: "자리 후기",
  food: "먹거리",
  mate: "직관메이트",
  question: "질문",
  info: "구장 꿀팁",
};

export const BOARD_CATEGORIES = Object.keys(BOARD_CATEGORY_LABELS);

/** 새 글에서 고를 수 있는 카테고리. 순서대로 글쓰기 화면과 목록 필터에 보인다. */
export const WRITE_CATEGORIES = ["review", "seat", "food", "info", "free"];

/** 글쓰기 윗줄은 좁은 폰에도 한 줄이어야 해서 짧게 쓴다. */
export const WRITE_TAB_LABELS: Record<string, string> = {
  review: "후기",
  seat: "자리",
  food: "먹거리",
  info: "꿀팁",
  free: "자유",
};

// 인기는 글을 쓸 때 고르는 카테고리가 아니라 목록 보기 필터다. 위 목록에는 넣지 않는다.
export const HOT_FILTER = "hot";

export const BOARD_FILTER_LABELS: Record<string, string> = {
  [HOT_FILTER]: "인기",
  ...BOARD_CATEGORY_LABELS,
};

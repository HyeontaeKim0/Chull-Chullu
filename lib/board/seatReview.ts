/** 자리 후기에서 고를 수 있는 특징. 좋았던 점과 아쉬웠던 점으로 나눠 보여 준다. */
export const SEAT_FEATURE_GROUPS = [
  {
    label: "좋았던 점",
    good: true,
    features: [
      "전광판이 잘 보여요",
      "그늘이 있어요",
      "응원단상이 가까워요",
      "통로가 가까워요",
      "경기 전체가 한눈에 보여요",
      "선수들이 아주 가까워요",
      "타구 궤적이 잘 보여요",
    ],
  },
  {
    label: "아쉬웠던 점",
    good: false,
    features: [
      "기둥이 가려요",
      "그물이 거슬려요",
      "파울볼 조심",
      "햇빛이 뜨거워요",
      "난간·펜스가 가려요",
      "앞사람 머리에 가려요",
      "전광판이 안 보여요",
      "사각지대가 있어요",
    ],
  },
];

export const SEAT_FEATURES = SEAT_FEATURE_GROUPS.flatMap((g) => g.features);

/** 좋았던 점과 아쉬웠던 점에서 각각 고를 수 있는 개수 */
export const SEAT_FEATURES_MAX = 3;

export const RATINGS = [1, 2, 3, 4, 5];

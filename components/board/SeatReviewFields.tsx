import {
  RATINGS,
  SEAT_FEATURE_GROUPS,
  SEAT_FEATURES_MAX,
} from "@/lib/board/seatReview";

/** 시야 평점과 특징. 글쓰기와 수정에서 함께 쓴다. */
export default function SeatReviewFields({
  rating,
  onRating,
  features,
  onFeatures,
}: {
  rating: number | null;
  onRating: (rating: number) => void;
  features: string[];
  onFeatures: (features: string[]) => void;
}) {
  return (
    <>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-bold text-body">
          시야 평점 <span className="text-red-400">*</span>
        </span>
        <div className="flex -ml-2">
          {RATINGS.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => onRating(value)}
              aria-label={`${value}점`}
              aria-pressed={rating === value}
              className={`h-11 w-11 text-3xl leading-none ${
                value <= (rating ?? 0) ? "text-[#f5a623]" : "text-edge"
              }`}
            >
              ★
            </button>
          ))}
        </div>
      </div>

      {SEAT_FEATURE_GROUPS.map((group) => {
        const full =
          features.filter((f) => group.features.includes(f)).length >=
          SEAT_FEATURES_MAX;
        return (
          <fieldset key={group.label} className="flex flex-col gap-1">
            <legend className="mb-2 text-sm font-bold text-body">
              {group.label}{" "}
              <span className="text-xs font-normal text-caption">
                {SEAT_FEATURES_MAX}개까지
              </span>
            </legend>
            <div className="grid grid-cols-2 gap-x-2 gap-y-2">
              {group.features.map((feature) => {
                const checked = features.includes(feature);
                return (
                  <label
                    key={feature}
                    className="flex min-h-9 items-center gap-2 break-keep text-[13px] text-ink"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={!checked && full}
                      onChange={() =>
                        onFeatures(
                          checked
                            ? features.filter((f) => f !== feature)
                            : [...features, feature],
                        )
                      }
                      className="shrink-0 accent-signature"
                    />
                    {feature}
                  </label>
                );
              })}
            </div>
          </fieldset>
        );
      })}
    </>
  );
}

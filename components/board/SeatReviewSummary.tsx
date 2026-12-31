/** 목록과 상세에 보이는 자리 후기의 평점과 특징 */
export default function SeatReviewSummary({
  rating,
  features,
}: {
  rating: number | null;
  features: string[];
}) {
  if (!rating) return null;

  return (
    <p className="text-sm text-body">
      <span className="font-bold text-ink">
        <span className="text-[#f5a623]">★</span> 시야 {rating}/5
      </span>
      {features.length > 0 && ` · ${features.join(" · ")}`}
    </p>
  );
}

"use client";

import { useEffect, useState } from "react";
import { loadSdk } from "@/lib/kakao/maps";
import { findStadiumPoint, searchStadiumShops } from "@/lib/kakao/stadiumPlaces";
import {
  INSIDE_METERS,
  matchShops,
  shopTag,
  stadiumSpot,
  walkMinutes,
  type Place,
} from "@/lib/stadium/places";

/**
 * 매장 이름 칸. 구장 화면과 같은 카카오 검색 결과에서 골라 넣는다.
 * 목록에 없는 매장은 그대로 직접 적으면 된다. 구장이 바뀌면 key로 새로 만든다.
 */
export default function ShopSearch({
  query,
  value,
  onChange,
  className,
}: {
  /** 구장을 찾는 검색어. 구장을 고르기 전에는 비어 있다. */
  query: string;
  value: string;
  onChange: (shop: string) => void;
  className: string;
}) {
  const key = process.env.NEXT_PUBLIC_KAKAO_MAP_KEY;
  const [places, setPlaces] = useState<Place[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(Boolean(key && query));

  useEffect(() => {
    if (!key || !query) return;
    let cancelled = false;
    loadSdk(key)
      .then(async (maps) => {
        const point = await findStadiumPoint(maps, query);
        if (!point || cancelled) return;
        await searchStadiumShops(maps, point, setPlaces, () => cancelled);
      })
      // 검색이 안 돼도 직접 적을 수 있으므로 조용히 넘어간다.
      .catch(() => {})
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [key, query]);

  const matches = matchShops(places, value);

  return (
    <div
      className="flex flex-col gap-2"
      // 목록 안의 버튼으로 옮겨 가는 것은 닫지 않는다.
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <label className="flex flex-col gap-2 text-sm font-bold text-body">
        매장 이름
        <input
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          maxLength={20}
          autoComplete="off"
          disabled={!query}
          placeholder={
            query ? "매장 이름으로 검색" : "구장을 먼저 골라 주세요"
          }
          className={`${className} font-normal`}
        />
      </label>
      {open && query && (
        <div className="max-h-64 overflow-y-auto rounded-lg border border-line">
          {matches.map((place) => (
            <button
              key={place.id}
              type="button"
              // Safari는 눌러도 버튼에 포커스를 주지 않아, 입력칸이 먼저 벗어나지 않게 막는다.
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                onChange(shopTag(place.place_name));
                setOpen(false);
              }}
              className="flex w-full flex-col gap-0.5 border-b border-line px-4 py-2.5 text-left last:border-b-0 hover:bg-[#f5f5f5]"
            >
              <span className="text-sm text-ink">{place.place_name}</span>
              <span className="text-xs text-caption">
                {place.meters <= INSIDE_METERS
                  ? ["구장 안", stadiumSpot(place)].filter(Boolean).join(" · ")
                  : `구장 밖 · 걸어서 약 ${walkMinutes(place.meters)}분`}
              </span>
            </button>
          ))}
          {matches.length === 0 && (
            <p className="px-4 py-3 text-xs text-caption">
              {loading
                ? "매장을 불러오는 중이에요"
                : "찾는 매장이 없으면 적은 이름 그대로 올라가요"}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

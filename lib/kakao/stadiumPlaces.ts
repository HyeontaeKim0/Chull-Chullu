import {
  createPlaceSearch,
  type KakaoMaps,
  type KakaoPlace,
} from "@/lib/kakao/maps";
import {
  distanceMeters,
  SURROUND_OFFSETS,
  type Place,
} from "@/lib/stadium/places";

/** 구장을 검색어로 찾아 좌표를 돌려준다. 못 찾으면 null. */
export async function findStadiumPoint(maps: KakaoMaps, stadiumName: string) {
  const stadiums = await createPlaceSearch(maps)(stadiumName, {}, false);
  if (stadiums.length === 0) return null;
  // 이름이 정확히 같은 장소를 우선한다(비슷한 이름이 여러 곳 잡히는 구장 대비).
  const main =
    stadiums.find((place) => place.place_name === stadiumName) ?? stadiums[0];
  return { lat: Number(main.y), lng: Number(main.x) };
}

/**
 * 구장 둘레의 맛집을 가까운 순으로 모은다. 검색이 하나 끝날 때마다 onFound에 지금까지의 목록을 준다.
 * isCancelled가 true가 되면 남은 검색을 하지 않는다.
 */
export async function searchStadiumShops(
  maps: KakaoMaps,
  { lat, lng }: { lat: number; lng: number },
  onFound: (places: Place[]) => void,
  isCancelled: () => boolean,
) {
  const run = createPlaceSearch(maps);
  const byId = new Map<string, Place>();
  const add = (data: KakaoPlace[]) => {
    for (const place of data) {
      byId.set(place.id, {
        ...place,
        meters: distanceMeters(lat, lng, Number(place.y), Number(place.x)),
      });
    }
    if (!isCancelled()) {
      onFound([...byId.values()].sort((a, b) => a.meters - b.meters));
    }
  };
  const nearby = (dLat: number, dLng: number, radius: number) => ({
    location: new maps.LatLng(lat + dLat, lng + dLng),
    radius,
    sort: maps.services.SortBy.DISTANCE,
    size: 15,
  });

  add(await run("맛집", nearby(0, 0, 1000), true));
  for (const [dLat, dLng] of SURROUND_OFFSETS) {
    if (isCancelled()) return;
    add(await run("맛집", nearby(dLat, dLng, 400), false));
  }
}

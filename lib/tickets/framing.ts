/**
 * 직관 사진 자리 맞추기의 계산. 화면이나 캔버스를 쓰지 않아 따로 테스트한다.
 * 자세한 설명: docs/photo-framing.md
 *
 * 좌표는 모두 "티켓 좌표"(가로 300)다. 화면 크기가 달라도 같은 값을 쓴다.
 */

/** 맞추기 창의 크기 = 티켓에서 실제로 사진이 보이는 칸 */
export const FRAME_W = 300;
export const FRAME_H = 384;
/**
 * 티켓 테마는 사진을 이만큼 위로 올려 그려서, 저장하는 그림의 맨 위는 잘려 나간다.
 * components/tickets/art/themes/shared.ts의 PHOTO_LIFT와 같아야 한다(테스트로 확인).
 */
export const LIFT = 48;
/** 저장하는 그림의 높이. 테마가 사진을 그리는 칸(300x432)과 같은 비율이다. */
export const OUTPUT_H = FRAME_H + LIFT;
/** 큰 도시 이름이 시작되는 높이. 이 아래는 글자에 가려진다고 알려 준다. */
export const COVERED_FROM = 290;

export const MAX_ZOOM = 3;

/** zoom은 창을 꽉 채우는 크기의 몇 배인지, x·y는 창 가운데에서 사진 가운데까지의 거리 */
export type Framing = { zoom: number; x: number; y: number };
export type Size = { width: number; height: number };

/** 창을 빈틈없이 덮는 가장 작은 배율 */
const coverScale = ({ width, height }: Size) =>
  Math.max(FRAME_W / width, FRAME_H / height);

/** 지금 배율에서 사진이 티켓 좌표로 차지하는 크기 */
export function shownSize(photo: Size, zoom: number): Size {
  const scale = coverScale(photo) * zoom;
  return { width: photo.width * scale, height: photo.height * scale };
}

const between = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

/** 배율을 1~3배로 두고, 창 안에 빈 곳이 생기지 않는 범위로 위치를 당긴다. */
export function clampFraming(photo: Size, { zoom, x, y }: Framing): Framing {
  const z = between(zoom, 1, MAX_ZOOM);
  const size = shownSize(photo, z);
  const roomX = Math.max(0, (size.width - FRAME_W) / 2);
  const roomY = Math.max(0, (size.height - FRAME_H) / 2);
  return {
    zoom: z,
    x: between(x, -roomX, roomX),
    y: between(y, -roomY, roomY),
  };
}

/**
 * 처음 상태. 맞추기 기능이 없을 때 티켓에 나오던 모습과 같게 시작해서,
 * 아무것도 안 하고 넘겨도 결과가 달라지지 않는다.
 */
export function initialFraming(photo: Size): Framing {
  // 예전에는 300x432 칸을 채운 뒤 48만큼 올려 그렸다.
  const before = Math.max(FRAME_W / photo.width, OUTPUT_H / photo.height);
  return clampFraming(photo, {
    zoom: before / coverScale(photo),
    x: 0,
    y: OUTPUT_H / 2 - LIFT - FRAME_H / 2,
  });
}

/** 저장할 그림(300x432) 안에서 사진을 그릴 자리 */
export function outputRect(photo: Size, framing: Framing) {
  const { width, height } = shownSize(photo, framing.zoom);
  return {
    left: FRAME_W / 2 + framing.x - width / 2,
    top: LIFT + FRAME_H / 2 + framing.y - height / 2,
    width,
    height,
  };
}

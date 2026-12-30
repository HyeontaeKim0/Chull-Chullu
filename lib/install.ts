/** 홈 화면에 추가하는 방법은 기기와 브라우저에 따라 다르다. */
export type InstallPlatform = "ios" | "android" | "inapp" | "desktop";

// 다른 앱 안에서 열린 브라우저. 여기서는 홈 화면에 추가할 수 없다.
const IN_APP =
  /Instagram|Barcelona|FBAN|FBAV|KAKAOTALK|Line\/|NAVER\(inapp|everytimeApp/i;

export function detectPlatform(
  userAgent: string,
  touchPoints: number,
): InstallPlatform {
  if (IN_APP.test(userAgent)) return "inapp";
  // 아이패드는 자기를 맥이라고 알려서 터치 여부로 가린다.
  if (
    /iPhone|iPad|iPod/.test(userAgent) ||
    (/Macintosh/.test(userAgent) && touchPoints > 1)
  ) {
    return "ios";
  }
  if (/Android/.test(userAgent)) return "android";
  return "desktop";
}

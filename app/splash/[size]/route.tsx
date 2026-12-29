import { ImageResponse } from "next/og";
import { SERVICE_NAME } from "@/lib/brand";
import { BRAND_COLOR, loadOgFont } from "@/lib/og/assets";
import { SPLASH_SCREENS } from "@/lib/splash";

// 빌드할 때 한 번 만들어 둔다. 목록에 없는 크기는 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return SPLASH_SCREENS.map(({ size }) => ({ size }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ size: string }> },
) {
  const { size } = await params;
  const screen = SPLASH_SCREENS.find((s) => s.size === size);
  if (!screen) return new Response("Not found", { status: 404 });

  return new ImageResponse(
    // 흰 바탕 가운데에 이름만 둔다.
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#ffffff",
        color: BRAND_COLOR,
        fontFamily: "Black Han Sans",
        fontSize: Math.round(screen.width * 0.19),
      }}
    >
      {SERVICE_NAME}
    </div>,
    {
      width: screen.width,
      height: screen.height,
      fonts: [await loadOgFont()],
    },
  );
}

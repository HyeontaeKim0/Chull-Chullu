import type { Metadata } from "next";
import ErrorScreen from "@/components/common/ErrorScreen";

export const metadata: Metadata = { title: "없는 페이지" };

/** 없는 주소와, 지워진 글처럼 notFound()를 부른 화면. */
export default function NotFound() {
  return (
    <ErrorScreen
      code="404"
      title="페이지를 찾을 수 없어요"
      message="주소가 바뀌었거나 지워진 글일 수 있어요."
    />
  );
}

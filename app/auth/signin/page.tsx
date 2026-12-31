import type { Metadata } from "next";
import ErrorScreen from "@/components/common/ErrorScreen";

export const metadata: Metadata = { title: "로그인", robots: { index: false } };

/** 로그인에 실패했을 때 Auth.js가 보내는 화면. */
export default async function SignInErrorPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  if (error === "OAuthAccountNotLinked") {
    return (
      <ErrorScreen
        title="이미 가입한 이메일이에요"
        message="처음 가입할 때 쓴 방법(구글 또는 카카오)으로 로그인해 주세요."
      />
    );
  }

  return (
    <ErrorScreen
      title="로그인하지 못했어요"
      message="캘린더로 돌아가 다시 로그인해 주세요."
    />
  );
}

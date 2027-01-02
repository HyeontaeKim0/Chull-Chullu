import { Suspense } from "react";
import WritePostForm from "@/components/board/WritePostForm";

export default function CreateBoardPage() {
  // 로그인과 응원팀은 layout에서 확인한다.
  // useSearchParams는 Suspense 안에서 써야 한다.
  return (
    <Suspense>
      <WritePostForm />
    </Suspense>
  );
}

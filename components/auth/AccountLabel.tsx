import KakaoSymbol from "@/components/auth/KakaoSymbol";

type AccountLabelProps = {
  provider?: string | null;
  email: string | null | undefined;
};

// 내 정보에서 어떤 계정으로 들어왔는지 보여준다. 카카오는 이메일을 받지 않아 이름을 대신 쓴다.
export default function AccountLabel({ provider, email }: AccountLabelProps) {
  if (provider !== "kakao") return email ?? "이메일 정보 없음";

  return (
    <span className="inline-flex items-center gap-1.5 align-middle">
      <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#fee500] text-[#191919]">
        <KakaoSymbol className="h-2.5 w-2.5" />
      </span>
      카카오 로그인
    </span>
  );
}

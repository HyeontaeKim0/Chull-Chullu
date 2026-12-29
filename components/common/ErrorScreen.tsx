import Link from "next/link";

/** 없는 주소와 오류 화면이 같이 쓰는 모양. */
export default function ErrorScreen({
  code,
  title,
  message,
  onRetry,
}: {
  /** 크게 보여 줄 번호. 없으면 생략한다. */
  code?: string;
  title: string;
  message: string;
  /** 있으면 "다시 시도" 버튼을 먼저 보여 준다. */
  onRetry?: () => void;
}) {
  const button =
    "flex h-12 w-full max-w-60 cursor-pointer items-center justify-center rounded-2xl font-title text-base";

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 py-24 text-center">
      {code && (
        <p className="font-title text-6xl leading-none text-[#c9ced6]">{code}</p>
      )}
      <h1 className="mt-3 font-title text-xl font-normal text-text-signature">
        {title}
      </h1>
      <p className="text-sm break-keep text-[#6b7684]">{message}</p>
      <div className="mt-5 flex w-full flex-col items-center gap-2">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className={`${button} bg-signature text-white`}
          >
            다시 시도
          </button>
        )}
        <Link
          href="/home"
          className={`${button} ${
            onRetry
              ? "border border-[#e1e4e9] bg-white text-text-signature"
              : "bg-signature text-white"
          }`}
        >
          캘린더로 가기
        </Link>
      </div>
    </div>
  );
}

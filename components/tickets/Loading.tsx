import { LoaderCircle } from "lucide-react";

/** 티켓 위에 잠깐 뜨는 "~ 중" 표시. 누르기와 뒤집기는 막지 않는다. */
export default function Loading({ text }: { text: string }) {
  return (
    <p
      role="status"
      className="pointer-events-none absolute inset-x-0 top-[30%] z-10 flex justify-center"
    >
      <span className="flex items-center gap-2 rounded-full bg-black/60 px-4 py-2 text-xs text-white">
        <LoaderCircle aria-hidden className="h-4 w-4 animate-spin" />
        {text}
      </span>
    </p>
  );
}

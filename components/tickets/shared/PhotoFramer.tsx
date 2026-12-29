"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import {
  clampFraming,
  COVERED_FROM,
  FRAME_H,
  FRAME_W,
  initialFraming,
  MAX_ZOOM,
  outputRect,
  OUTPUT_H,
  shownSize,
  type Framing,
} from "@/lib/tickets/framing";

/** 저장하는 그림은 티켓 좌표의 3배(900x1296) */
const SCALE = 3;
/** 방향키 한 번에 움직이는 거리 */
const STEP = 10;

/**
 * 사진을 올리기 전에 티켓에 보일 자리를 맞추는 창.
 * 끌면 옮기고, 두 손가락이나 막대로 확대한다. "이대로 넣기"를 누르면
 * 보이는 대로 잘라 새 파일을 돌려준다. 서버에는 이 잘린 파일만 올라간다.
 * 자세한 설명: docs/photo-framing.md
 */
export default function PhotoFramer({
  file,
  onDone,
  onCancel,
}: {
  file: File;
  onDone: (framed: File) => void;
  onCancel: () => void;
}) {
  const image = useRef<HTMLImageElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  // 화면에 닿아 있는 손가락(또는 마우스)의 위치
  const fingers = useRef(new Map<number, { x: number; y: number }>());
  const [url, setUrl] = useState("");
  const [photo, setPhoto] = useState<{ width: number; height: number }>();
  const [framing, setFraming] = useState<Framing>({ zoom: 1, x: 0, y: 0 });
  const [working, setWorking] = useState(false);

  useEffect(() => {
    const next = URL.createObjectURL(file);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 만든 주소는 effect에서 돌려줘야 한다.
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [file]);

  // Esc는 문서에서 먼저 받아, 뒤에 있는 티켓 창까지 닫히지 않게 한다.
  // 창 안에 초점이 없어도(사진을 읽는 중) 동작해야 한다.
  useEffect(() => {
    const close = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      onCancel();
    };
    document.addEventListener("keydown", close, true);
    return () => document.removeEventListener("keydown", close, true);
  }, [onCancel]);

  const move = (change: (now: Framing) => Framing) => {
    if (photo) setFraming((now) => clampFraming(photo, change(now)));
  };

  const down = (e: PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
  };

  const drag = (e: PointerEvent) => {
    const before = fingers.current.get(e.pointerId);
    if (!before) return;
    const after = { x: e.clientX, y: e.clientY };
    const other = [...fingers.current].find(([id]) => id !== e.pointerId)?.[1];
    fingers.current.set(e.pointerId, after);

    // 화면 px를 티켓 좌표로 바꾼다.
    const unit = FRAME_W / frame.current!.clientWidth;
    if (other) {
      // 두 손가락: 벌어진 만큼 확대한다.
      const gap = (p: { x: number; y: number }) =>
        Math.hypot(p.x - other.x, p.y - other.y);
      const ratio = gap(after) / (gap(before) || 1);
      move((f) => ({ ...f, zoom: f.zoom * ratio }));
    } else {
      move((f) => ({
        ...f,
        x: f.x + (after.x - before.x) * unit,
        y: f.y + (after.y - before.y) * unit,
      }));
    }
  };

  const up = (e: PointerEvent) => fingers.current.delete(e.pointerId);

  const key = (e: KeyboardEvent) => {
    const arrows: Record<string, [number, number]> = {
      ArrowLeft: [-STEP, 0],
      ArrowRight: [STEP, 0],
      ArrowUp: [0, -STEP],
      ArrowDown: [0, STEP],
    };
    const step = arrows[e.key];
    // 확대 막대에서는 방향키가 막대를 움직인다.
    if (!step || e.target instanceof HTMLInputElement) return;
    e.preventDefault();
    move((f) => ({ ...f, x: f.x + step[0], y: f.y + step[1] }));
  };

  /** 보이는 대로 잘라 JPEG 파일로 만든다. */
  const finish = () => {
    if (!photo) return;
    setWorking(true);
    const canvas = document.createElement("canvas");
    canvas.width = FRAME_W * SCALE;
    canvas.height = OUTPUT_H * SCALE;
    const ctx = canvas.getContext("2d")!;
    const rect = outputRect(photo, framing);
    ctx.drawImage(
      image.current!,
      rect.left * SCALE,
      rect.top * SCALE,
      rect.width * SCALE,
      rect.height * SCALE,
    );
    // 맨 위(티켓에서 잘리는 부분)에 빈틈이 있으면 첫 줄을 늘려 채운다.
    const gap = Math.ceil(rect.top * SCALE);
    if (gap > 0) {
      ctx.drawImage(canvas, 0, gap, canvas.width, 1, 0, 0, canvas.width, gap);
    }
    canvas.toBlob(
      (blob) =>
        onDone(
          blob ? new File([blob], "ticket.jpg", { type: "image/jpeg" }) : file,
        ),
      "image/jpeg",
      0.9,
    );
  };

  const size = photo && shownSize(photo, framing.zoom);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="사진 자리 맞추기"
      onKeyDown={key}
      className="fixed inset-0 z-70 flex flex-col items-center justify-center gap-3 overflow-auto bg-[#111318] px-4 pt-[calc(1rem+env(safe-area-inset-top))] pb-4 text-white"
    >
      <p className="text-sm">사진을 끌어서 자리를 맞춰 주세요</p>

      <div
        ref={frame}
        onPointerDown={down}
        onPointerMove={drag}
        onPointerUp={up}
        onPointerCancel={up}
        className="relative shrink-0 cursor-grab touch-none overflow-hidden rounded-2xl bg-white/10 select-none active:cursor-grabbing"
        style={{
          aspectRatio: `${FRAME_W} / ${FRAME_H}`,
          // 낮은 화면에서도 아래 버튼이 보이도록 높이에 맞춰 줄인다.
          width: `min(${FRAME_W}px, 100%, calc((100dvh - 220px) * ${FRAME_W / FRAME_H}))`,
        }}
      >
        {url && (
          // 아직 올리기 전인 내 기기의 사진이라 next/image를 쓰지 않는다.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            ref={image}
            src={url}
            alt=""
            draggable={false}
            onLoad={(e) => {
              const loaded = {
                width: e.currentTarget.naturalWidth,
                height: e.currentTarget.naturalHeight,
              };
              setPhoto(loaded);
              setFraming(initialFraming(loaded));
            }}
            // 브라우저가 못 여는 형식은 그대로 넘겨, 기존 업로드 오류 안내를 쓴다.
            onError={() => onDone(file)}
            className="pointer-events-none absolute max-w-none"
            style={
              size && {
                width: `${(size.width / FRAME_W) * 100}%`,
                left: `${((FRAME_W / 2 + framing.x - size.width / 2) / FRAME_W) * 100}%`,
                top: `${((FRAME_H / 2 + framing.y - size.height / 2) / FRAME_H) * 100}%`,
              }
            }
          />
        )}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-center border-t border-dashed border-white/70 bg-black/45 pb-3 text-xs"
          style={{ top: `${(COVERED_FROM / FRAME_H) * 100}%` }}
        >
          이 아래는 글자에 가려져요
        </div>
      </div>

      <label className="flex w-full max-w-[300px] items-center gap-3 text-xs">
        확대
        <input
          type="range"
          min={1}
          max={MAX_ZOOM}
          step={0.01}
          value={framing.zoom}
          onChange={(e) => {
            const zoom = Number(e.target.value);
            move((f) => ({ ...f, zoom }));
          }}
          className="h-8 flex-1 accent-white"
        />
      </label>

      <div className="flex w-full max-w-[300px] gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="h-12 flex-1 cursor-pointer rounded-2xl bg-white/10 text-sm"
        >
          취소
        </button>
        <button
          type="button"
          autoFocus
          disabled={!photo || working}
          onClick={finish}
          className="h-12 flex-[2] cursor-pointer rounded-2xl bg-white font-title text-base text-[#111318] disabled:opacity-60"
        >
          이대로 넣기
        </button>
      </div>
    </div>
  );
}

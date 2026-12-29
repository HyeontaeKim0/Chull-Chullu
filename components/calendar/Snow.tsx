/** 눈송이 수. 많으면 글자를 가려 거슬린다. */
const COUNT = 28;

/** 가지 여섯 개짜리 눈결정 */
function Crystal() {
  return (
    <svg viewBox="0 0 24 24" className="h-full w-full">
      <g stroke="#fff" strokeWidth="2.2" strokeLinecap="round" fill="none">
        {[0, 60, 120].map((deg) => (
          <path
            key={deg}
            d="M12 2V22M9 4L12 7L15 4M9 20L12 17L15 20"
            transform={`rotate(${deg} 12 12)`}
          />
        ))}
      </g>
    </svg>
  );
}

/**
 * 상태 표시줄과 맨 위 막대에만 겹쳐 내리는 눈. 누르는 것은 그대로 통과한다.
 * 막대가 흰색이라 눈이 있는 동안에는 막대 배경을 살짝 어둡게 한다(globals.css의 data-snow).
 * 동작 줄이기를 켰으면 보이지 않는다. 자리는 번호로 정해 서버와 브라우저가 같게 그린다.
 */
export default function Snow() {
  return (
    <>
      {/* 사파리의 위쪽 영역을 막대 맨 위와 같은 색(#334b70 12%)으로 맞춘다. */}
      <meta
        name="theme-color"
        content="#e7e9ee"
        media="(prefers-reduced-motion: no-preference)"
      />
      <div
        aria-hidden
        data-snow
        className="pointer-events-none fixed inset-x-0 top-0 z-45 h-[calc(3.5rem+env(safe-area-inset-top))] overflow-hidden [mask-image:linear-gradient(#000_60%,transparent)] motion-reduce:hidden"
      >
        {Array.from({ length: COUNT }, (_, i) => {
          // 셋에 하나는 눈결정, 나머지는 동그란 눈
          const crystal = i % 3 === 0;
          const size = crystal ? 10 + ((i * 7) % 5) : 3 + ((i * 7) % 4);
          const seconds = 4 + ((i * 5) % 5);
          return (
            <i
              key={i}
              className={`absolute -top-3 animate-snow drop-shadow-[0_0_2px_rgb(40_60_95/0.45)] ${
                crystal ? "" : "rounded-full bg-white"
              }`}
              style={{
                left: `${(i * 61 + 7) % 100}%`,
                width: size,
                height: size,
                animationDuration: `${seconds}s`,
                // 처음부터 화면에 흩어져 있도록 앞당겨 시작한다.
                animationDelay: `-${((i * 3.7) % seconds).toFixed(1)}s`,
              }}
            >
              {crystal && <Crystal />}
            </i>
          );
        })}
      </div>
    </>
  );
}

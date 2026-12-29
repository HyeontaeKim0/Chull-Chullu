/** 화면 위쪽에 내리는 것. 여름에는 비워 둔다. */
export type SeasonName = "spring" | "autumn" | "winter";

/** 달(1~12)에 맞는 계절. 여름(6~8월)은 null. */
export function seasonOf(month: number): SeasonName | null {
  if (month >= 3 && month <= 5) return "spring";
  if (month >= 9 && month <= 11) return "autumn";
  if (month === 12 || month <= 2) return "winter";
  return null;
}

/** 주소의 ?season= 값. 다른 계절을 미리 볼 때 쓴다. */
export function parseSeason(value: string | undefined): SeasonName | null {
  return value === "spring" || value === "autumn" || value === "winter"
    ? value
    : null;
}

/** 조각 수. 많으면 글자를 가려 거슬린다. */
const COUNT = { spring: 20, autumn: 14, winter: 28 };

/** 사파리의 위쪽 영역 색. globals.css의 막대 맨 위 색과 맞춘다. */
const THEME_COLOR = {
  spring: "#fdeef2",
  autumn: "#faf0e6",
  winter: "#e7e9ee",
};

const PETAL = ["#f9a8c0", "#fbc1d2", "#f48fae"];
const LEAF = ["#d98a3d", "#c4672f", "#dfa94a"];

/**
 * 번호마다 정해진 0~1 값. 한 줄로 늘어서지 않게 섞되, 서버와 브라우저가 같은 값을 내도록 정수 계산만 쓴다.
 */
function scatter(i: number, salt: number) {
  let x = Math.imul(i + 1, 0x9e3779b1) ^ Math.imul(salt, 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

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

/** 끝이 살짝 파인 벚꽃잎 한 장 */
function Petal({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 24 24" className="h-full w-full" fill={color}>
      <path d="M12 22C6 18 3 12 5 7C6.5 3 10 2 12 6C14 2 17.5 3 19 7C21 12 18 18 12 22Z" />
    </svg>
  );
}

/** 가운데 잎맥이 있는 작은 낙엽 */
function Leaf({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 24 24" className="h-full w-full">
      <path d="M12 2C19 7 20 15 12 20C4 15 5 7 12 2Z" fill={color} />
      <path
        d="M12 5V23"
        stroke="#8a4a22"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function piece(season: SeasonName, i: number) {
  if (season === "spring") {
    return {
      size: 9 + ((i * 7) % 5),
      shape: <Petal color={PETAL[i % PETAL.length]} />,
    };
  }
  if (season === "autumn") {
    return {
      size: 12 + ((i * 7) % 6),
      shape: <Leaf color={LEAF[i % LEAF.length]} />,
    };
  }
  // 셋에 하나는 눈결정, 나머지는 동그란 눈
  const crystal = i % 3 === 0;
  return {
    size: crystal ? 10 + ((i * 7) % 5) : 3 + ((i * 7) % 4),
    shape: crystal ? <Crystal /> : null,
  };
}

/**
 * 상태 표시줄과 맨 위 막대에만 겹쳐 내리는 계절 효과. 누르는 것은 그대로 통과한다.
 * 막대 배경색은 globals.css의 data-season이 정한다.
 * 동작 줄이기를 켰으면 보이지 않는다. 자리는 번호로 정해 서버와 브라우저가 같게 그린다.
 */
export default function Season({ name }: { name: SeasonName }) {
  return (
    <>
      <meta
        name="theme-color"
        content={THEME_COLOR[name]}
        media="(prefers-reduced-motion: no-preference)"
      />
      <div
        aria-hidden
        data-season={name}
        className="pointer-events-none fixed inset-x-0 top-0 z-45 h-[calc(3.5rem+env(safe-area-inset-top))] overflow-hidden [mask-image:linear-gradient(#000_60%,transparent)] motion-reduce:hidden"
      >
        {Array.from({ length: COUNT[name] }, (_, i) => {
          const { size, shape } = piece(name, i);
          // 꽃잎과 낙엽은 눈보다 천천히 내린다.
          const seconds = (name === "winter" ? 4 : 6) + ((i * 5) % 5);
          const delay = `-${(scatter(i, 2) * seconds).toFixed(1)}s`;
          return (
            <i
              key={i}
              className={`absolute -top-3 animate-fall ${
                name === "winter"
                  ? "drop-shadow-[0_0_2px_rgb(40_60_95/0.45)]"
                  : ""
              } ${shape ? "" : "rounded-full bg-white"}`}
              style={{
                // 가로는 고르게 나눈 칸 안에서 흔든다.
                left: `${(((i + scatter(i, 1)) * 100) / COUNT[name]).toFixed(1)}%`,
                width: size,
                height: size,
                animationDuration: `${seconds}s`,
                // 처음부터 화면에 흩어져 있도록 앞당겨 시작한다.
                animationDelay: delay,
              }}
            >
              {shape && name !== "winter" ? (
                // 꽃잎과 낙엽은 팔랑이며 돈다.
                <span
                  className="block h-full w-full animate-flutter"
                  style={{
                    animationDelay: delay,
                    animationDirection: i % 2 ? "reverse" : "normal",
                  }}
                >
                  {shape}
                </span>
              ) : (
                shape
              )}
            </i>
          );
        })}
      </div>
    </>
  );
}

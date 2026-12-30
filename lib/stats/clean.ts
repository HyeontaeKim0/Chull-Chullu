/** 저장하기 전에 다듬는다. 누구인지 알 수 있는 값이 남지 않게 하는 것이 목적이다. */

const ID_PAGES = /^\/(board|admin\/posts)\/(?!create$)[^/]+$/;

/** 검색어·앵커를 떼고, 글 id처럼 사람마다 다른 조각은 [id]로 바꾼다. */
export function normalizePath(path: string) {
  const bare = path.split(/[?#]/)[0].replace(/(.)\/$/, "$1");
  if (ID_PAGES.test(bare)) return bare.replace(/[^/]+$/, "[id]");
  return bare
    .split("/")
    .map((part) => (/^(\d+|[a-z0-9-]{20,})$/i.test(part) ? "[id]" : part))
    .join("/")
    .slice(0, 120);
}

const PAGES = new Set([
  "/",
  "/home",
  "/standings",
  "/board",
  "/board/create",
  "/board/[id]",
  "/hot",
  "/tickets",
  "/stadium",
  "/team",
  "/profile",
  "/privacy",
  "/terms",
]);

/** 조회 수를 세는 화면인지. 아무 주소나 보내 표를 채우지 못하게 아는 화면만 받는다. */
export const isTrackedPage = (path: string) =>
  PAGES.has(path) || /^\/stadium\/[a-z]{2,10}$/.test(path);

const redact = (text: string) =>
  text
    .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, "[이메일]")
    .replace(/\?[^\s):]+/g, "")
    .replace(/[A-Za-z0-9_-]{32,}/g, "[긴값]");

/**
 * 오류 문구. Prisma 오류는 여러 줄에 걸쳐 넣으려던 값(글 내용 등)이 그대로 들어 있어
 * 무슨 문제인지 적힌 마지막 줄만 남긴다.
 */
export function cleanMessage(name: string, message: string) {
  const lines = message.split("\n").filter((line) => line.trim());
  const text = name.startsWith("PrismaClient")
    ? (lines.at(-1) ?? "")
    : lines.slice(0, 3).join(" ");
  return redact(`${name}: ${text.trim()}`).slice(0, 300);
}

/** 호출 위치 줄만 남긴다. 문구 줄에는 입력한 값이 섞일 수 있다. */
export function cleanStack(stack: string) {
  return redact(
    stack
      .split("\n")
      .filter((line) => /^\s*at |@.+:\d+/.test(line))
      .slice(0, 12)
      .join("\n"),
  ).slice(0, 2000);
}

export function deviceOf(userAgent: string) {
  if (/iPhone|iPad|iPod/.test(userAgent)) return "iOS";
  if (/Android/.test(userAgent)) return "Android";
  if (/Macintosh/.test(userAgent)) return "Mac";
  if (/Windows/.test(userAgent)) return "Windows";
  return "";
}

export const isBot = (userAgent: string) =>
  /bot|crawl|spider|slurp|facebookexternalhit/i.test(userAgent);

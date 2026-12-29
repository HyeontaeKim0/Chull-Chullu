import type { TicketData } from "@/lib/tickets/ticket";

export const TICKET_W = 300;
/** 다른 구장 티켓보다 위쪽이 이만큼 길다. 늘어난 자리는 사진이 쓴다. */
export const EXTRA = 60;
export const TICKET_H = 660 + EXTRA;
export const TICKET_SPLIT = 520 + EXTRA; // 뜯는 선
export const TICKET_SCALE = 3;
/**
 * 올린 사진을 이만큼 위로 올려 그린다.
 * 직관 사진은 사람이 아래쪽에 있는 일이 많아, 그대로 두면 글자에 가린다.
 */
export const PHOTO_LIFT = 48;

/** 위쪽 그림을 그릴 때 구장 파일이 받는 것 */
export type ArtInput = {
  ticket: TicketData;
  /** 올린 사진, 없으면 구장 그림 */
  picture: HTMLImageElement;
  headline: string;
  color: string;
  /** 제목 글꼴 */
  title: string;
  rand: () => number;
  /** 같은 값이면 같은 무늬가 나오는 난수를 새로 만든다. */
  random: (seed: string) => () => number;
};

/** 전용 티켓이 있는 홈구장 하나의 설정 */
export type Theme = {
  nickname: string;
  /** 큰 글자를 비웠을 때 쓰는 글자 */
  headline: string;
  ink: string;
  /** 정보 상자 색 */
  paper: string;
  /** 점수 아래 줄 */
  accent: string;
  /** 뜯는 선 */
  line: string;
  /** 위쪽 절취 구멍 */
  dots: string;
  /** 바탕이 밝으면 날씨 색을 진하게 쓴다. */
  pale: boolean;
  /** 밤 배경이면 해를 띄우지 않는다. */
  night?: boolean;
  /** 큰 글자를 그리기 전에 받아야 하는 글꼴 */
  headlineFont: (title: string) => string;
  /** 바탕, 사진, 큰 글자 */
  draw: (ctx: CanvasRenderingContext2D, input: ArtInput) => void;
};

import { describe, expect, it } from "vitest";
import {
  cleanMessage,
  cleanStack,
  isTrackedPage,
  normalizePath,
} from "./clean";

describe("normalizePath", () => {
  it("글 id와 검색어를 지운다", () => {
    expect(normalizePath("/board/cmf1abc?x=1#comment-2")).toBe("/board/[id]");
    expect(normalizePath("/board/create")).toBe("/board/create");
    expect(normalizePath("/api/tickets/cmf1abcdefghij1234567890/image")).toBe(
      "/api/tickets/[id]/image",
    );
  });

  it("아는 화면만 센다", () => {
    expect(isTrackedPage("/stadium/daegu")).toBe(true);
    expect(isTrackedPage("/wp-admin")).toBe(false);
    expect(isTrackedPage("/admin/stats")).toBe(false);
  });
});

describe("cleanMessage", () => {
  it("이메일을 가린다", () => {
    expect(cleanMessage("Error", "no user a.b@example.com")).toBe(
      "Error: no user [이메일]",
    );
  });

  it("Prisma 오류에 든 입력값은 남기지 않는다", () => {
    const message = [
      "Invalid `prisma.boardPost.create()` invocation:",
      '{ data: { content: "비밀 이야기" } }',
      "Argument `title` is missing.",
    ].join("\n");
    expect(cleanMessage("PrismaClientValidationError", message)).toBe(
      "PrismaClientValidationError: Argument `title` is missing.",
    );
  });

  it("호출 위치 줄만 남긴다", () => {
    expect(cleanStack("Error: 비밀\n    at a (x.js:1:2)\nf@https://a.com/y.js:3:4")).toBe(
      "    at a (x.js:1:2)\nf@https://a.com/y.js:3:4",
    );
  });
});

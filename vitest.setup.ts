import { vi } from "vitest";

// 테스트가 일부러 낸 오류가 로컬 DB의 오류 기록에 쌓이지 않게 한다.
vi.mock("@/lib/stats/record", () => ({
  recordError: vi.fn(),
  recordCaught: vi.fn(),
  recordView: vi.fn(),
  todayKey: () => "2027-01-01",
}));

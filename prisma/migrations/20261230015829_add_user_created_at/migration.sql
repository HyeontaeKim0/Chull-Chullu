-- 기존 회원은 가입한 때를 알 수 없으므로 비워 둔다. 기본값은 칸을 만든 뒤에 건다.
ALTER TABLE "User" ADD COLUMN "createdAt" TIMESTAMP(3);
ALTER TABLE "User" ALTER COLUMN "createdAt" SET DEFAULT CURRENT_TIMESTAMP;

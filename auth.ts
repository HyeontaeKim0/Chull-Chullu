import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Kakao from "next-auth/providers/kakao";
import { PrismaAdapter } from "@auth/prisma-adapter";

import { authConfig } from "./auth.config";
import { prisma } from "@/lib/prisma";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: PrismaAdapter(prisma),
  secret: process.env.AUTH_SECRET,
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
      // 없으면 로그인했던 구글 계정으로 바로 들어가 다른 계정으로 바꿀 수 없다.
      authorization: { params: { prompt: "select_account" } },
    }),
    // 키를 넣은 환경에서만 켜진다.
    ...(process.env.AUTH_KAKAO_ID && process.env.AUTH_KAKAO_SECRET
      ? [
          Kakao({
            clientId: process.env.AUTH_KAKAO_ID,
            clientSecret: process.env.AUTH_KAKAO_SECRET,
            // 화면에는 익명 이름만 쓰므로 회원번호 말고는 저장하지 않는다.
            profile: (profile) => ({
              id: String(profile.id),
              role: "USER" as const,
            }),
            // 카카오가 더 보내는 값(refresh_token_expires_in)은 저장할 칸이 없어 오류가 난다.
            account: (tokens) => ({
              access_token: tokens.access_token,
              refresh_token: tokens.refresh_token,
              expires_at: tokens.expires_at,
              token_type: tokens.token_type,
              scope: tokens.scope,
              id_token: tokens.id_token,
            }),
          }),
        ]
      : []),
  ],
  // DB 세션은 Edge 미들웨어와 Prisma 조합에서 문제가 되기 쉬워 JWT 세션을 사용합니다.
  // User / Account 등은 여전히 PostgreSQL에 저장됩니다.
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        if (user.id) token.id = user.id;
        token.role = user.role;
      }
      // 응원팀과 역할은 바뀔 수 있으므로 토큰에 굳히지 않고 매번 DB 값을 읽는다.
      if (token.id) {
        const row = await prisma.user.findUnique({
          where: { id: token.id },
          select: {
            team: true,
            role: true,
            accounts: { select: { provider: true }, take: 1 },
          },
        });
        // 탈퇴한 계정의 로그인 정보는 더 이상 쓰지 못하게 세션을 끝낸다.
        if (!row) return null;
        token.team = row.team ?? null;
        token.role = row.role;
        token.provider = row.accounts[0]?.provider ?? null;
      }
      return token;
    },
    session({ session, token }) {
      if (token.id) session.user.id = token.id;
      if (token.role) session.user.role = token.role;
      session.user.team = token.team ?? null;
      session.user.provider = token.provider ?? null;
      return session;
    },
  },
});

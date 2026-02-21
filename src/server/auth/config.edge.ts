import { type NextAuthConfig } from "next-auth";

/**
 * Edge-compatible auth config — no Node.js-only imports (Prisma, bcrypt).
 * Used by middleware for JWT session verification.
 * Full config extends this in config.ts with adapter and providers.
 */
export const authConfigEdge = {
  pages: { signIn: "/signin" },
  session: { strategy: "jwt" },
  callbacks: {
    authorized({ auth }) {
      return !!auth?.user;
    },
    jwt: ({ token, user }) => {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    session: ({ session, token }) => ({
      ...session,
      user: {
        ...session.user,
        id: token.id as string,
      },
    }),
  },
  providers: [],
} satisfies NextAuthConfig;

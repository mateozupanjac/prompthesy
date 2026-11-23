import { PrismaAdapter } from "@auth/prisma-adapter";
import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Nodemailer from "next-auth/providers/nodemailer";

import { SIGN_IN_LINK_MINUTES } from "@/lib/auth/config";
import { normalizeEmail } from "@/lib/auth/email";
import { sendSignInEmail } from "@/lib/auth/sign-in-email";
import prisma from "@/lib/prisma";

// Google sign-in is offered only once its credentials are configured
export const googleEnabled = Boolean(
  process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET,
);

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  providers: [
    Nodemailer({
      server: process.env.EMAIL_SERVER,
      from: process.env.EMAIL_FROM,
      maxAge: SIGN_IN_LINK_MINUTES * 60,
      // Runs for every sign-in request, including direct POSTs to /api/auth,
      // so nothing reaches the mailer that isn't a plain single address
      normalizeIdentifier(identifier) {
        const email = normalizeEmail(identifier);

        if (!email) throw new Error("Invalid email address");

        return email;
      },
      sendVerificationRequest: sendSignInEmail,
    }),
    ...(googleEnabled ? [Google] : []),
  ],
  pages: { signIn: "/login", verifyRequest: "/login", error: "/login" },
  callbacks: {
    // Database sessions don't put the user's id on the session by default
    session({ session, user }) {
      session.user.id = user.id;

      return session;
    },
  },
});

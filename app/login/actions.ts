"use server";

import { AuthError } from "next-auth";

import { signIn } from "@/auth";
import { normalizeEmail } from "@/lib/auth/email";
import { safeRedirect } from "@/lib/auth/redirect";

export type SignInState =
  | { status: "idle" }
  | { status: "sent"; email: string }
  | { status: "error"; message: string };

export async function requestSignInLink(
  _previous: SignInState,
  form: FormData,
): Promise<SignInState> {
  const email = normalizeEmail(String(form.get("email") ?? ""));

  if (!email) {
    return {
      status: "error",
      message: "Enter an email address like name@example.com.",
    };
  }
  try {
    // TODO: rate-limit per address and IP before going public
    await signIn("nodemailer", {
      email,
      redirect: false,
      redirectTo: safeRedirect(form.get("redirectTo")),
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return {
        status: "error",
        message: "The sign-in email couldn’t be sent. Try again in a minute.",
      };
    }
    throw error;
  }

  return { status: "sent", email };
}

export async function signInWithGoogle(form: FormData) {
  await signIn("google", { redirectTo: safeRedirect(form.get("redirectTo")) });
}

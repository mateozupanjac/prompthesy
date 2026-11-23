import { redirect } from "next/navigation";

import { googleEnabled } from "@/auth";
import { TaijiLogin } from "@/components/login/taiji-login";
import { safeRedirect } from "@/lib/auth/redirect";
import { getCurrentUser } from "@/lib/auth/session";

export const metadata = { title: "Sign in" };

// Auth.js sends people back here with ?error=… when a sign-in fails
const ERRORS: Record<string, string> = {
  Verification:
    "That sign-in link has expired or was already used. Enter your email for a new one.",
  OAuthAccountNotLinked:
    "This email already signs in with a link. Continue with email instead.",
};
const DEFAULT_ERROR = "Signing in didn’t work. Try again.";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { from, error } = await searchParams;
  const redirectTo = safeRedirect(from);

  if (await getCurrentUser()) redirect(redirectTo);

  return (
    <TaijiLogin
      error={
        typeof error === "string" ? (ERRORS[error] ?? DEFAULT_ERROR) : undefined
      }
      googleEnabled={googleEnabled}
      redirectTo={redirectTo}
    />
  );
}

"use client";

import clsx from "clsx";
import NextLink from "next/link";
import { useActionState, useState } from "react";

import {
  requestSignInLink,
  signInWithGoogle,
  type SignInState,
} from "@/app/login/actions";
import { SIGN_IN_LINK_MINUTES } from "@/lib/auth/config";

// The sign-in form: centred and quiet, the field an underline like a line on
// paper, secondary actions as text links. Round = actions, square = fields (天圆地方).
const ring =
  "outline-none focus-visible:ring-2 focus-visible:ring-huang focus-visible:ring-offset-4 focus-visible:ring-offset-xuan";
const textLink = clsx(
  "text-base text-bone underline-offset-4 hover:text-silk hover:underline",
  ring,
);

const IDLE: SignInState = { status: "idle" };

export function LoginForm({
  id,
  error,
  googleEnabled,
  redirectTo,
}: {
  id: string;
  /** A failed earlier attempt, e.g. an expired link */
  error?: string;
  googleEnabled: boolean;
  redirectTo: string;
}) {
  const [email, setEmail] = useState("");
  const [state, requestLink, pending] = useActionState(requestSignInLink, IDLE);
  // "Send a new link" brings the form back without losing the address
  const [dismissed, setDismissed] = useState<SignInState | null>(null);

  if (state.status === "sent" && state !== dismissed) {
    return (
      <div className="flex w-full flex-col items-center gap-hex-3 text-center">
        <p className="text-[17px] leading-relaxed text-silk" role="status">
          We sent a sign-in link to {state.email}. Open it on this device to
          continue.
        </p>
        <p className="text-[15px] text-bone">
          It works once and expires in {SIGN_IN_LINK_MINUTES} minutes.
        </p>
        <button
          className={textLink}
          type="button"
          onClick={() => setDismissed(state)}
        >
          Didn’t get it? Send a new link
        </button>
      </div>
    );
  }

  const message =
    state.status === "error"
      ? state.message
      : state === IDLE
        ? error
        : undefined;

  return (
    <div className="flex w-full flex-col items-center gap-hex-3 text-center">
      <form action={requestLink} className="flex w-full flex-col gap-hex-2">
        <input name="redirectTo" type="hidden" value={redirectTo} />
        <label className="text-[15px] text-bone" htmlFor={`${id}-email`}>
          Email
        </label>
        <input
          required
          aria-describedby={message ? `${id}-message` : undefined}
          aria-invalid={state.status === "error" || undefined}
          autoComplete="email"
          className="h-12 rounded-none border-0 border-b border-bone/50 bg-transparent px-0 text-center text-[17px] text-silk outline-none transition-colors placeholder:text-bone focus:border-huang"
          id={`${id}-email`}
          name="email"
          placeholder="name@example.com"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button
          className={clsx(
            "mt-hex-2 h-12 rounded-heaven bg-huang text-[17px] text-xuan transition-colors hover:bg-[#D6A93C] disabled:opacity-70",
            ring,
          )}
          disabled={pending}
          type="submit"
        >
          {pending ? "Sending link…" : "Continue with email"}
        </button>
      </form>

      {message && (
        <p className="text-[15px] text-huang" id={`${id}-message`} role="alert">
          {message}
        </p>
      )}

      {googleEnabled && (
        <form action={signInWithGoogle}>
          <input name="redirectTo" type="hidden" value={redirectTo} />
          <button className={textLink} type="submit">
            Continue with Google
          </button>
        </form>
      )}

      <p className="max-w-[46ch] text-sm leading-relaxed text-bone">
        We email you a sign-in link. By continuing, you agree to the{" "}
        <NextLink
          className="text-silk underline underline-offset-2"
          href="/terms"
        >
          Terms
        </NextLink>{" "}
        and{" "}
        <NextLink
          className="text-silk underline underline-offset-2"
          href="/privacy"
        >
          Privacy Policy
        </NextLink>
        .
      </p>
    </div>
  );
}

import "server-only";

import { redirect } from "next/navigation";
import { cache } from "react";

import { auth } from "@/auth";

export type CurrentUser = { id: string; email: string | null };

/** The signed-in user, or null. Cached per request. */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const user = (await auth())?.user;

  if (!user?.id) return null;

  return { id: user.id, email: user.email ?? null };
});

/** The signed-in user; anyone else is sent to /login. */
export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();

  if (!user) redirect("/login");

  return user;
}

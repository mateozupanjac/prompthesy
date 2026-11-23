/** A same-site path to return to after sign-in; anything else falls back to "/". */
export function safeRedirect(value: unknown): string {
  if (typeof value !== "string") return "/";
  // "//host" and "/\host" are protocol-relative URLs to another site
  if (
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.startsWith("/\\")
  )
    return "/";

  return value;
}

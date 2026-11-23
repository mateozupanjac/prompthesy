// Deliberately stricter than RFC 5322: no comments, quotes, angle brackets,
// groups or lists, and ASCII domains only, so an address can only ever name one
// mailbox. Mail libraries have repeatedly mis-parsed the exotic forms, which for
// a magic link would mean sending someone else's sign-in link to an attacker.
const EMAIL =
  /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/;

/** Trimmed, lower-cased address, or null if it isn't a plain single address. */
export function normalizeEmail(input: string): string | null {
  const email = input.trim().toLowerCase();

  if (email.length > 254 || !EMAIL.test(email)) return null;

  return email;
}

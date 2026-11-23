import "server-only";

import type { NodemailerConfig } from "next-auth/providers/nodemailer";

import { createTransport } from "nodemailer";

type VerificationRequest = Parameters<
  NonNullable<NodemailerConfig["sendVerificationRequest"]>
>[0];

const escapeAttribute = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/"/g, "&quot;");

/** The magic-link email, in the site's colours (玄黃) with a plain-text twin. */
export async function sendSignInEmail({
  identifier,
  url,
  expires,
  provider,
}: VerificationRequest) {
  const minutes = Math.round((expires.getTime() - Date.now()) / 60_000);
  const transport = createTransport(provider.server);
  const result = await transport.sendMail({
    to: identifier,
    from: provider.from,
    subject: "Your Prompthesy sign-in link",
    text: [
      "Sign in to Prompthesy:",
      url,
      "",
      `The link works once and expires in ${minutes} minutes.`,
      "If you didn’t ask to sign in, you can ignore this email.",
    ].join("\n"),
    html: html(escapeAttribute(url), minutes),
  });

  if (result.rejected.length > 0) {
    throw new Error(`Sign-in email to ${identifier} was rejected`);
  }
}

const font = "font-family:Georgia,'Times New Roman',serif;";

const html = (href: string, minutes: number) => `<!doctype html>
<html lang="en">
<body style="margin:0;padding:0;background:#0C0A09;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#0C0A09">
<tr><td align="center" style="padding:48px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:440px;">
<tr><td align="center" style="${font}font-size:24px;color:#E8DFC8;padding-bottom:36px;">Prompthesy</td></tr>
<tr><td align="center" style="${font}font-size:17px;line-height:1.6;color:#8A8178;padding-bottom:36px;">Use this button to sign in. The link works once and expires in ${minutes}&nbsp;minutes.</td></tr>
<tr><td align="center"><a href="${href}" style="${font}display:inline-block;background:#C99A2E;color:#0C0A09;font-size:17px;text-decoration:none;padding:14px 36px;border-radius:999px;">Sign in to Prompthesy</a></td></tr>
<tr><td align="center" style="${font}font-size:14px;line-height:1.6;color:#8A8178;padding-top:36px;">If you didn’t ask to sign in, you can ignore this email.</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;

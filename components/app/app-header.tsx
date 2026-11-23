"use client";

import {
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownTrigger,
} from "@heroui/dropdown";
import clsx from "clsx";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { useTransition } from "react";

import { signOutAction } from "@/app/(app)/actions";

const ring =
  "outline-none focus-visible:ring-2 focus-visible:ring-huang focus-visible:ring-offset-4 focus-visible:ring-offset-xuan";

const NAV = [
  { href: "/", label: "Ask", active: (path: string) => path === "/" },
  {
    href: "/readings",
    label: "Readings",
    active: (path: string) => path.startsWith("/readings"),
  },
];

/** Wordmark, the two places in the app, and the account menu. */
export function AppHeader({ email }: { email: string | null }) {
  const pathname = usePathname();
  const [signingOut, startSignOut] = useTransition();

  return (
    <header className="relative z-20 flex items-center justify-between gap-hex-3 px-hex-4 py-hex-4 lg:px-hex-8">
      <NextLink
        className={clsx(
          "font-noto-display text-xl font-light text-silk sm:text-2xl",
          ring,
        )}
        href="/"
      >
        Prompthesy
      </NextLink>

      <div className="flex items-center gap-hex-3 sm:gap-hex-6">
        <nav
          aria-label="Main"
          className="flex items-center gap-hex-3 sm:gap-hex-6"
        >
          {NAV.map((item) => {
            const active = item.active(pathname);

            return (
              <NextLink
                key={item.href}
                aria-current={active ? "page" : undefined}
                className={clsx(
                  "text-base underline-offset-8 transition-colors",
                  active
                    ? "text-silk underline decoration-huang decoration-1"
                    : "text-bone hover:text-silk",
                  ring,
                )}
                href={item.href}
              >
                {item.label}
              </NextLink>
            );
          })}
        </nav>

        <Dropdown
          classNames={{
            content:
              "min-w-[220px] rounded-earth border border-bone/25 bg-lacquer p-hex-1 shadow-none",
          }}
          placement="bottom-end"
        >
          <DropdownTrigger>
            <button
              aria-label="Account"
              className={clsx(
                "flex size-9 items-center justify-center rounded-heaven border border-bone/40 font-noto-display text-base text-silk transition-colors hover:border-silk/70",
                ring,
              )}
              type="button"
            >
              {(email?.[0] ?? "?").toUpperCase()}
            </button>
          </DropdownTrigger>
          <DropdownMenu
            aria-label="Account"
            disabledKeys={["account"]}
            itemClasses={{
              base: "rounded-earth px-hex-2 py-hex-2 data-[hover=true]:bg-xuan/60",
              title: "font-noto-serif text-[15px]",
            }}
            onAction={(key) => {
              if (key === "sign-out") startSignOut(() => signOutAction());
            }}
          >
            <DropdownItem
              key="account"
              className="opacity-100"
              classNames={{ title: "text-bone" }}
              textValue={email ?? "Signed in"}
            >
              {email ?? "Signed in"}
            </DropdownItem>
            <DropdownItem key="sign-out" className="text-silk">
              {signingOut ? "Signing out…" : "Sign out"}
            </DropdownItem>
          </DropdownMenu>
        </Dropdown>
      </div>
    </header>
  );
}

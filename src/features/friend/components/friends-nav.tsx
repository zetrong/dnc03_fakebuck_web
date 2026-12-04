"use client";

import {
  type LucideIcon,
  SendIcon,
  UserPlusIcon,
  UsersRoundIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { cn } from "@/lib/utils";

type NavItem = { href: string; label: string; icon: LucideIcon };

const NAV_ITEMS: NavItem[] = [
  { href: "/friends", label: "คำขอเป็นเพื่อน", icon: UserPlusIcon },
  { href: "/friends/sent", label: "คำขอที่ส่งไป", icon: SendIcon },
  { href: "/friends/list", label: "เพื่อนทั้งหมด", icon: UsersRoundIcon },
];

// The /friends side menu: a column from md up, a row of chips above the
// list on narrow screens.
export function FriendsNav() {
  // usePathname() is request data here (cacheComponents), as in
  // HeaderNav: the fallback is the same links with none active.
  return (
    <nav aria-label="เมนูเพื่อน">
      <Suspense fallback={<NavLinks pathname={null} />}>
        <ActiveNavLinks />
      </Suspense>
    </nav>
  );
}

function ActiveNavLinks() {
  return <NavLinks pathname={usePathname()} />;
}

// pathname is null while the URL is not known yet: no link is active.
function NavLinks({ pathname }: { pathname: string | null }) {
  return (
    <ul className="flex gap-2 overflow-x-auto md:flex-col md:gap-1">
      {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
        const isActive = pathname === href;
        return (
          <li key={href} className="shrink-0">
            <Link
              href={href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-full px-3 py-2 text-sm font-semibold whitespace-nowrap md:rounded-lg md:text-base",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "bg-secondary hover:bg-accent md:bg-transparent",
              )}
            >
              <span
                className={cn(
                  "hidden size-9 items-center justify-center rounded-full md:flex",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary",
                )}
              >
                <Icon className="size-5" />
              </span>
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

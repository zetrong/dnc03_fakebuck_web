"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Gamepad2Icon,
  HouseIcon,
  StoreIcon,
  TvMinimalPlayIcon,
  UserRoundIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

type NavItem = { href: string; label: string; icon: LucideIcon };

// Only / and /friends exist so far; the other tabs lead to pages still to
// be built. A tab is active on its own path and everything under it.
const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "หน้าหลัก", icon: HouseIcon },
  { href: "/friends", label: "เพื่อน", icon: UserRoundIcon },
  { href: "/watch", label: "วิดีโอ", icon: TvMinimalPlayIcon },
  { href: "/marketplace", label: "Marketplace", icon: StoreIcon },
  { href: "/groups", label: "กลุ่ม", icon: UsersIcon },
  { href: "/gaming", label: "เกม", icon: Gamepad2Icon },
];

// The centre tabs. Client component: the active tab follows the URL.
export function HeaderNav({ className }: { className?: string }) {
  // On dynamic routes such as /profile/[userId] the URL is request data,
  // so with cacheComponents usePathname() must sit behind Suspense. The
  // fallback is the same tabs with none active, so the header keeps its
  // layout in the prerendered shell.
  return (
    <nav aria-label="เมนูหลัก" className={className}>
      <Suspense fallback={<NavTabs pathname={null} />}>
        <ActiveNavTabs />
      </Suspense>
    </nav>
  );
}

function ActiveNavTabs() {
  return <NavTabs pathname={usePathname()} />;
}

// pathname is null while the URL is not known yet: no tab is active.
function NavTabs({ pathname }: { pathname: string | null }) {
  return (
    <ul className="flex h-14">
      {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
        const isActive =
          pathname !== null &&
          (href === "/" ? pathname === "/" : pathname.startsWith(href));
        return (
          <li key={href} className="flex">
            <Link
              href={href}
              aria-label={label}
              title={label}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                // Tabs narrow on smaller screens so the side columns keep their room.
                "flex w-16 items-center justify-center border-b-[3px] border-transparent pt-[3px] text-muted-foreground transition-colors lg:w-24 2xl:w-28",
                isActive && "border-primary text-primary",
              )}
            >
              {/* Inner box takes the hover wash, like Facebook's tabs. */}
              <span
                className={cn(
                  "flex h-12 w-full items-center justify-center rounded-lg",
                  !isActive && "hover:bg-accent",
                )}
              >
                <Icon className="size-6" strokeWidth={isActive ? 2.5 : 2} />
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

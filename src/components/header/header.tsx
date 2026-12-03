import { Suspense } from "react";
import Link from "next/link";
import {
  BellIcon,
  LayoutGridIcon,
  MessageCircleIcon,
  SearchIcon,
} from "lucide-react";
import { AccountMenu } from "@/components/header/account-menu";
import { CurrentAccountMenu } from "@/components/header/current-account-menu";
import { HeaderNav } from "@/components/header/header-nav";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { cn } from "@/lib/utils";

// Round grey icon buttons on the right; icons a little larger than Button's default.
const ROUND_BUTTON =
  "size-10 rounded-full [&_svg:not([class*='size-'])]:size-5";

// Top bar of the signed-in pages, laid out like Facebook's:
// logo + search | main tabs | menu, messages, notifications, account.
export function Header() {
  return (
    <header className="sticky top-0 z-40 grid h-14 grid-cols-[1fr_auto_1fr] items-center gap-2 bg-card px-4 shadow-sm">
      <div className="flex min-w-0 items-center gap-2">
        <Link href="/" aria-label="หน้าหลัก" className="shrink-0">
          <Logo className="text-3xl" />
        </Link>

        <InputGroup className="hidden h-10 w-60 rounded-full border-transparent bg-muted xl:flex">
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            placeholder="ค้นหาบน Fakebuck"
            aria-label="ค้นหาบน Fakebuck"
          />
        </InputGroup>
        <Button
          variant="secondary"
          aria-label="ค้นหา"
          className={cn(ROUND_BUTTON, "xl:hidden")}
        >
          <SearchIcon />
        </Button>
      </div>

      <HeaderNav className="hidden md:block" />

      <div className="col-start-3 flex items-center justify-end gap-2">
        <Button
          variant="secondary"
          aria-label="เมนู"
          className={cn(ROUND_BUTTON, "hidden sm:inline-flex")}
        >
          <LayoutGridIcon />
        </Button>
        <Button
          variant="secondary"
          aria-label="Messenger"
          className={ROUND_BUTTON}
        >
          <MessageCircleIcon />
        </Button>
        <Button
          variant="secondary"
          aria-label="การแจ้งเตือน"
          className={ROUND_BUTTON}
        >
          <BellIcon />
        </Button>
        {/* The user comes from the session cookie (request data), so it
            streams in; until then the menu has no profile card. */}
        <Suspense fallback={<AccountMenu user={null} />}>
          <CurrentAccountMenu />
        </Suspense>
      </div>
    </header>
  );
}

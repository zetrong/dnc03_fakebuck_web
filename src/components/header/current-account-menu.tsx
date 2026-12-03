import "server-only";
import { unstable_rethrow } from "next/navigation";
import { AccountMenu } from "@/components/header/account-menu";
import { getCurrentUser } from "@/features/auth/current-user";
import { ApiError } from "@/lib/api";

// Loads the signed-in user for AccountMenu. Reads the session cookie, so
// it renders inside <Suspense> in the header.
export async function CurrentAccountMenu() {
  let user;
  try {
    user = await getCurrentUser();
  } catch (e) {
    // redirect() from getCurrentUser must reach Next, not this fallback.
    unstable_rethrow(e);
    // The header is on every page: when the user can't be loaded, still
    // show the menu (logout keeps working) rather than break the page.
    if (!(e instanceof ApiError) || e.code === "INVALID_RESPONSE") {
      console.error(e);
    }
    return <AccountMenu user={null} />;
  }

  // Only what the menu shows: the rest stays on the server.
  return (
    <AccountMenu
      user={{
        id: user.id,
        email: user.email,
        displayName: user.displayName,
        profileImageUrl: user.profileImageUrl,
      }}
    />
  );
}

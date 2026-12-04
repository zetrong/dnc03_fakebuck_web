import { FriendsNav } from "@/features/friend/components/friends-nav";

// /friends, /friends/sent and /friends/list share the side menu. The
// layout doesn't re-render between them, so it shows no counts: each page
// puts its own in its heading.
export default function FriendsLayout({ children }: LayoutProps<"/friends">) {
  return (
    <div className="md:grid md:min-h-[calc(100dvh-3.5rem)] md:grid-cols-[280px_1fr]">
      <aside className="border-b bg-card p-3 md:border-r md:border-b-0">
        <h1 className="sr-only px-3 pb-2 text-2xl font-bold md:not-sr-only md:block">
          เพื่อน
        </h1>
        <FriendsNav />
      </aside>
      <div className="p-4 md:p-6">{children}</div>
    </div>
  );
}

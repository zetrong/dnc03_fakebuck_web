import type { ReactNode } from "react";

export const FRIEND_GRID_CLASS =
  "grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4";

type FriendGridProps = {
  title: string;
  count: number;
  // Shown instead of the grid when count is 0.
  empty: string;
  children: ReactNode;
};

// The body of a /friends page: a heading with how many, then the cards.
export function FriendGrid({ title, count, empty, children }: FriendGridProps) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-xl font-bold">
        {title} ({count})
      </h2>
      {count === 0 ? (
        <p className="text-muted-foreground">{empty}</p>
      ) : (
        <div className={FRIEND_GRID_CLASS}>{children}</div>
      )}
    </section>
  );
}

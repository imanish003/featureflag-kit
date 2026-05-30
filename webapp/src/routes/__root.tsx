import type { QueryClient } from "@tanstack/react-query";
import {
  Link,
  Outlet,
  createRootRouteWithContext,
} from "@tanstack/react-router";
import { Toaster } from "@/components/ui/sonner";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()(
  {
    component: RootLayout,
  },
);

const navLink =
  "text-muted-foreground [&.active]:text-foreground [&.active]:font-medium";

function RootLayout() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b">
        <nav className="mx-auto flex max-w-3xl items-center gap-6 px-4 py-3 text-sm">
          <Link to="/flags" className="font-bold">
            ⚑ FlagKit
          </Link>
          <Link to="/flags" className={navLink}>
            Flags
          </Link>
          <Link to="/flags/new" className={navLink}>
            New flag
          </Link>
        </nav>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-6">
        <Outlet />
      </main>
      <Toaster />
    </div>
  );
}

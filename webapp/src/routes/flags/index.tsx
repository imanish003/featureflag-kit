import { useQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { flagsQueryOptions } from "@/api/flags";
import { FlagsTable } from "@/components/flags-table";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/flags/")({
  component: FlagsListPage,
});

function FlagsListPage() {
  const { data: flags, isLoading, isError } = useQuery(flagsQueryOptions);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Feature flags</h1>
          {flags && (
            <p className="text-sm text-muted-foreground">
              {flags.length} flag{flags.length === 1 ? "" : "s"}
            </p>
          )}
        </div>
        <Button asChild>
          <Link to="/flags/new">+ New flag</Link>
        </Button>
      </div>

      {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
      {isError && (
        <p className="text-sm text-destructive">Failed to load flags.</p>
      )}
      {flags && flags.length === 0 && (
        <p className="text-sm text-muted-foreground">
          No flags yet. Create your first one.
        </p>
      )}
      {flags && flags.length > 0 && <FlagsTable flags={flags} />}
    </div>
  );
}

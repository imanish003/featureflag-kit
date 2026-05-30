import { useQuery } from "@tanstack/react-query";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { flagsQueryOptions, useDeleteFlag, useUpdateFlag } from "@/api/flags";
import { FlagToggle } from "@/FlagToggle";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const Route = createFileRoute("/flags/$key")({
  component: FlagDetailPage,
});

function FlagDetailPage() {
  const { key } = Route.useParams();
  const navigate = useNavigate();
  const { data: flags } = useQuery(flagsQueryOptions);
  const update = useUpdateFlag();
  const remove = useDeleteFlag();
  const flag = flags?.find((f) => f.key === key);

  if (!flag) {
    return (
      <p className="text-sm text-muted-foreground">
        Flag not found.{" "}
        <Link to="/flags" className="underline">
          Back to flags
        </Link>
      </p>
    );
  }

  return (
    <Card className="max-w-md">
      <CardHeader>
        <Link to="/flags" className="text-sm text-muted-foreground">
          ← Flags
        </Link>
        <CardTitle className="font-mono">{flag.key}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-md border p-3">
          <FlagToggle
            flagKey={flag.key}
            enabled={flag.enabled}
            onToggle={(next) =>
              update.mutate(
                { key: flag.key, enabled: next },
                { onError: () => toast.error("Failed to update flag") },
              )
            }
          />
        </div>
        <p className="text-sm text-muted-foreground">
          Created {new Date(flag.created_at).toLocaleString()}
        </p>
        <Button
          variant="ghost"
          className="text-destructive"
          onClick={() =>
            remove.mutate(flag.key, {
              onSuccess: () => {
                toast.success("Flag deleted");
                navigate({ to: "/flags" });
              },
              onError: () => toast.error("Failed to delete flag"),
            })
          }
        >
          Delete flag
        </Button>
      </CardContent>
    </Card>
  );
}

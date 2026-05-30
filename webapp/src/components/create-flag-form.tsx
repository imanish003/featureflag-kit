import { useForm } from "@tanstack/react-form";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { useCreateFlag } from "@/api/flags";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function CreateFlagForm() {
  const navigate = useNavigate();
  const create = useCreateFlag();

  const form = useForm({
    defaultValues: { key: "", enabled: false },
    onSubmit: async ({ value }) => {
      try {
        await create.mutateAsync(value);
        toast.success(`Created ${value.key}`);
        navigate({ to: "/flags" });
      } catch {
        toast.error("Could not create flag — does the key already exist?");
      }
    },
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        form.handleSubmit();
      }}
      className="space-y-4"
    >
      <form.Field
        name="key"
        validators={{
          onChange: ({ value }) =>
            KEBAB.test(value) ? undefined : "Key must be lowercase-kebab-case",
        }}
      >
        {(field) => (
          <div className="space-y-1.5">
            <Label htmlFor="key">Key</Label>
            <Input
              id="key"
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
              placeholder="checkout-v2"
            />
            <p className="text-xs text-muted-foreground">
              lowercase-kebab-case · must be unique
            </p>
            {field.state.meta.isTouched &&
              field.state.meta.errors.length > 0 && (
                <p className="text-xs text-destructive">
                  {field.state.meta.errors.join(", ")}
                </p>
              )}
          </div>
        )}
      </form.Field>

      <form.Field name="enabled">
        {(field) => (
          <div className="flex items-center justify-between">
            <Label htmlFor="enabled">Enabled</Label>
            <Switch
              id="enabled"
              checked={field.state.value}
              onCheckedChange={(checked) => field.handleChange(checked)}
            />
          </div>
        )}
      </form.Field>

      <div className="flex gap-2">
        <form.Subscribe
          selector={(s) => [s.canSubmit, s.isSubmitting] as const}
        >
          {([canSubmit, isSubmitting]) => (
            <Button type="submit" disabled={!canSubmit}>
              {isSubmitting ? "Creating…" : "Create flag"}
            </Button>
          )}
        </form.Subscribe>
        <Button
          type="button"
          variant="ghost"
          onClick={() => navigate({ to: "/flags" })}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}

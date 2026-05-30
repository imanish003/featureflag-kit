import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

interface FlagToggleProps {
  flagKey: string;
  enabled: boolean;
  onToggle: (next: boolean) => void;
}

export function FlagToggle({ flagKey, enabled, onToggle }: FlagToggleProps) {
  const id = `flag-${flagKey}`;
  return (
    <div className="flex items-center gap-3">
      <Switch
        id={id}
        checked={enabled}
        onCheckedChange={onToggle}
        aria-label={`Toggle ${flagKey}`}
      />
      <Label htmlFor={id} className="font-mono">
        {flagKey}
      </Label>
    </div>
  );
}

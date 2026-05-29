interface FlagToggleProps {
  flagKey: string;
  enabled: boolean;
  onToggle: (next: boolean) => void;
}

export function FlagToggle({ flagKey, enabled, onToggle }: FlagToggleProps) {
  return (
    <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
      <span>{flagKey}</span>
      <input
        role="switch"
        type="checkbox"
        checked={enabled}
        aria-checked={enabled}
        onChange={(e) => onToggle(e.target.checked)}
      />
    </label>
  );
}

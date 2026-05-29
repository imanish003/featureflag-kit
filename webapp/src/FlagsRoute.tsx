import { useEffect, useState } from "react";
import type { Flag } from "../../shared/types";
import { listFlags } from "../../shared/client/index.gen";
import { FlagToggle } from "./FlagToggle";

export function FlagsRoute() {
  const [flags, setFlags] = useState<Flag[]>([]);

  useEffect(() => {
    listFlags()
      .then(setFlags)
      .catch(() => setFlags([]));
  }, []);

  return (
    <main>
      <h1>Feature flags</h1>
      {flags.map((f) => (
        <FlagToggle
          key={f.key}
          flagKey={f.key}
          enabled={f.enabled}
          onToggle={() => {}}
        />
      ))}
    </main>
  );
}

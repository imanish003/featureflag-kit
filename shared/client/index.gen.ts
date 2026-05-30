// GENERATED FILE — do not edit by hand. Regenerate with /sync-client.
// (In a real project this would be produced from the OpenAPI schema.)
import type { Flag, FlagCreate } from "../types";

const BASE = import.meta.env.VITE_API_BASE ?? "http://localhost:8000";

export async function listFlags(): Promise<Flag[]> {
  const res = await fetch(`${BASE}/flags`);
  return res.json();
}

export async function createFlag(body: FlagCreate): Promise<Flag> {
  const res = await fetch(`${BASE}/flags`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  return res.json();
}

// GENERATED FILE — do not edit by hand. Regenerate with /sync-client.
// (In a real project this would be produced from the OpenAPI schema.)
import type { Flag, FlagCreate, FlagUpdate } from "../types";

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
  if (!res.ok) throw new Error(`createFlag failed: ${res.status}`);
  return res.json();
}

export async function updateFlag(key: string, body: FlagUpdate): Promise<Flag> {
  const res = await fetch(`${BASE}/flags/${key}`, {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`updateFlag failed: ${res.status}`);
  return res.json();
}

export async function deleteFlag(key: string): Promise<void> {
  const res = await fetch(`${BASE}/flags/${key}`, { method: "DELETE" });
  if (!res.ok) throw new Error(`deleteFlag failed: ${res.status}`);
}

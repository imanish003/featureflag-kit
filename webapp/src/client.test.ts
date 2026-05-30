import { afterEach, beforeEach, expect, test, vi } from "vitest";

beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn(
      async () =>
        new Response("[]", { headers: { "content-type": "application/json" } }),
    ),
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.resetModules();
});

test("client targets localhost:8000 when VITE_API_BASE is unset", async () => {
  vi.resetModules();
  const { listFlags } = await import("../../shared/client/index.gen");
  await listFlags();
  expect(fetch).toHaveBeenCalledWith("http://localhost:8000/flags");
});

test("client targets VITE_API_BASE when set (portless path)", async () => {
  vi.stubEnv("VITE_API_BASE", "https://api.featureflag.localhost");
  vi.resetModules();
  const { listFlags } = await import("../../shared/client/index.gen");
  await listFlags();
  expect(fetch).toHaveBeenCalledWith("https://api.featureflag.localhost/flags");
});

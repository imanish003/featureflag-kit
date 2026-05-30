import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, test, vi } from "vitest";
import * as client from "../../../shared/client/index.gen";
import { flagsKey, useCreateFlag, useDeleteFlag, useUpdateFlag } from "./flags";

vi.mock("../../../shared/client/index.gen", () => ({
  listFlags: vi.fn(),
  createFlag: vi.fn(),
  updateFlag: vi.fn(),
  deleteFlag: vi.fn(),
}));

const flag = (key: string, enabled: boolean) => ({
  key,
  enabled,
  created_at: "2026-05-30T00:00:00Z",
  deleted_at: null,
});

function wrapper(qc: QueryClient) {
  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={qc}>{children}</QueryClientProvider>
  );
}

describe("flag mutations", () => {
  let qc: QueryClient;

  beforeEach(() => {
    vi.clearAllMocks();
    qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  });

  test("useCreateFlag calls the client and invalidates the flags query", async () => {
    vi.mocked(client.createFlag).mockResolvedValue(flag("a", false));
    const invalidate = vi.spyOn(qc, "invalidateQueries");

    const { result } = renderHook(() => useCreateFlag(), {
      wrapper: wrapper(qc),
    });
    await result.current.mutateAsync({ key: "a", enabled: false });

    expect(client.createFlag).toHaveBeenCalledWith({
      key: "a",
      enabled: false,
    });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: flagsKey });
  });

  test("useUpdateFlag optimistically flips the cached flag", async () => {
    qc.setQueryData(flagsKey, [flag("a", false)]);
    vi.mocked(client.updateFlag).mockResolvedValue(flag("a", true));

    const { result } = renderHook(() => useUpdateFlag(), {
      wrapper: wrapper(qc),
    });
    result.current.mutate({ key: "a", enabled: true });

    await waitFor(() => {
      expect(qc.getQueryData(flagsKey)).toEqual([flag("a", true)]);
    });
    expect(client.updateFlag).toHaveBeenCalledWith("a", { enabled: true });
  });

  test("useUpdateFlag rolls the cache back when the request fails", async () => {
    const initial = [flag("a", false)];
    qc.setQueryData(flagsKey, initial);
    vi.mocked(client.updateFlag).mockRejectedValue(new Error("boom"));

    const { result } = renderHook(() => useUpdateFlag(), {
      wrapper: wrapper(qc),
    });
    result.current.mutate({ key: "a", enabled: true });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(qc.getQueryData(flagsKey)).toEqual(initial);
  });

  test("useDeleteFlag calls the client with the key", async () => {
    vi.mocked(client.deleteFlag).mockResolvedValue(undefined);

    const { result } = renderHook(() => useDeleteFlag(), {
      wrapper: wrapper(qc),
    });
    await result.current.mutateAsync("a");

    expect(client.deleteFlag).toHaveBeenCalledWith("a");
  });
});

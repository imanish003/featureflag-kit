import {
  queryOptions,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import type { Flag, FlagCreate, FlagUpdate } from "../../../shared/types";
import {
  createFlag,
  deleteFlag,
  listFlags,
  updateFlag,
} from "../../../shared/client/index.gen";

export const flagsKey = ["flags"] as const;

export const flagsQueryOptions = queryOptions({
  queryKey: flagsKey,
  queryFn: listFlags,
});

export function useCreateFlag() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: FlagCreate) => createFlag(body),
    onSuccess: () => qc.invalidateQueries({ queryKey: flagsKey }),
  });
}

export function useDeleteFlag() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (key: string) => deleteFlag(key),
    onSuccess: () => qc.invalidateQueries({ queryKey: flagsKey }),
  });
}

type ToggleVars = { key: string } & FlagUpdate;

export function useUpdateFlag() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ key, enabled }: ToggleVars) => updateFlag(key, { enabled }),
    // Optimistically flip the switch, roll back if the request fails.
    onMutate: async ({ key, enabled }: ToggleVars) => {
      await qc.cancelQueries({ queryKey: flagsKey });
      const previous = qc.getQueryData<Flag[]>(flagsKey);
      qc.setQueryData<Flag[]>(flagsKey, (old) =>
        old?.map((f) => (f.key === key ? { ...f, enabled } : f)),
      );
      return { previous };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) qc.setQueryData(flagsKey, ctx.previous);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: flagsKey }),
  });
}

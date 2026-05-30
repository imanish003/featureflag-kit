import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import type { Flag } from "../../../shared/types";
import { useDeleteFlag, useUpdateFlag } from "@/api/flags";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const columnHelper = createColumnHelper<Flag>();

export function FlagsTable({ flags }: { flags: Flag[] }) {
  const update = useUpdateFlag();
  const remove = useDeleteFlag();

  const columns = [
    columnHelper.accessor("key", {
      header: "Key",
      cell: (info) => <span className="font-mono">{info.getValue()}</span>,
    }),
    columnHelper.accessor("enabled", {
      header: "Status",
      cell: (info) => (
        <Switch
          checked={info.getValue()}
          aria-label={`Toggle ${info.row.original.key}`}
          onCheckedChange={(checked) =>
            update.mutate(
              { key: info.row.original.key, enabled: checked },
              { onError: () => toast.error("Failed to update flag") },
            )
          }
        />
      ),
    }),
    columnHelper.accessor("created_at", {
      header: "Created",
      cell: (info) => (
        <span className="text-muted-foreground">
          {new Date(info.getValue()).toLocaleDateString()}
        </span>
      ),
    }),
    columnHelper.display({
      id: "actions",
      header: () => <span className="sr-only">Actions</span>,
      cell: (info) => (
        <div className="flex justify-end gap-1">
          <Button asChild variant="ghost" size="sm">
            <Link to="/flags/$key" params={{ key: info.row.original.key }}>
              View
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-destructive"
            onClick={() =>
              remove.mutate(info.row.original.key, {
                onSuccess: () => toast.success("Flag deleted"),
                onError: () => toast.error("Failed to delete flag"),
              })
            }
          >
            Delete
          </Button>
        </div>
      ),
    }),
  ];

  const table = useReactTable({
    data: flags,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <Table>
      <TableHeader>
        {table.getHeaderGroups().map((hg) => (
          <TableRow key={hg.id}>
            {hg.headers.map((header) => (
              <TableHead key={header.id}>
                {header.isPlaceholder
                  ? null
                  : flexRender(
                      header.column.columnDef.header,
                      header.getContext(),
                    )}
              </TableHead>
            ))}
          </TableRow>
        ))}
      </TableHeader>
      <TableBody>
        {table.getRowModel().rows.map((row) => (
          <TableRow key={row.id}>
            {row.getVisibleCells().map((cell) => (
              <TableCell key={cell.id}>
                {flexRender(cell.column.columnDef.cell, cell.getContext())}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

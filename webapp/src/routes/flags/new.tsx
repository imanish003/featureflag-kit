import { createFileRoute } from "@tanstack/react-router";
import { CreateFlagForm } from "@/components/create-flag-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const Route = createFileRoute("/flags/new")({
  component: NewFlagPage,
});

function NewFlagPage() {
  return (
    <Card className="max-w-md">
      <CardHeader>
        <CardTitle>New flag</CardTitle>
      </CardHeader>
      <CardContent>
        <CreateFlagForm />
      </CardContent>
    </Card>
  );
}

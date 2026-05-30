import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { beforeEach, expect, test, vi } from "vitest";
import * as client from "../../../shared/client/index.gen";
import { CreateFlagForm } from "./create-flag-form";

vi.mock("../../../shared/client/index.gen", () => ({
  listFlags: vi.fn(),
  createFlag: vi.fn(),
  updateFlag: vi.fn(),
  deleteFlag: vi.fn(),
}));

const navigate = vi.fn();
vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => navigate,
}));

function renderForm() {
  const qc = new QueryClient();
  const ui = (children: ReactNode) => (
    <QueryClientProvider client={qc}>{children}</QueryClientProvider>
  );
  return render(ui(<CreateFlagForm />));
}

beforeEach(() => {
  vi.clearAllMocks();
});

test("rejects a non-kebab key with a validation message", async () => {
  const user = userEvent.setup();
  renderForm();

  await user.type(screen.getByLabelText("Key"), "Bad_Key");
  await user.tab();

  expect(
    await screen.findByText("Key must be lowercase-kebab-case"),
  ).toBeInTheDocument();
  expect(client.createFlag).not.toHaveBeenCalled();
});

test("submits a valid kebab key and navigates to the list", async () => {
  vi.mocked(client.createFlag).mockResolvedValue({
    key: "checkout-v2",
    enabled: false,
    created_at: "2026-05-30T00:00:00Z",
    deleted_at: null,
  });
  const user = userEvent.setup();
  renderForm();

  await user.type(screen.getByLabelText("Key"), "checkout-v2");
  await user.click(screen.getByRole("button", { name: /create flag/i }));

  await waitFor(() =>
    expect(client.createFlag).toHaveBeenCalledWith({
      key: "checkout-v2",
      enabled: false,
    }),
  );
  expect(navigate).toHaveBeenCalledWith({ to: "/flags" });
});

import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Alert } from "@/components/ui/alert";
import { Dialog } from "@/components/ui/dialog";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Tabs } from "@/components/ui/tabs";

describe("Core Accessible UI Primitives", () => {
  it("links FormField label to Input and announces validation errors with role=alert", () => {
    render(
      <FormField
        id="plot-title"
        label="Plot Title"
        required
        error="Plot title is required"
      >
        <Input id="plot-title" aria-invalid="true" />
      </FormField>,
    );

    const input = screen.getByLabelText(/Plot Title/i);
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("alert")).toHaveTextContent("Plot title is required");
  });

  it("closes Dialog when pressing Escape", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(
      <Dialog open onClose={onClose} title="Confirm Reset">
        <p>Reset drawn polygon?</p>
      </Dialog>,
    );

    expect(screen.getByRole("dialog", { name: "Confirm Reset" })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("supports keyboard navigation with ArrowRight in Tabs", async () => {
    const user = userEvent.setup();

    render(
      <Tabs
        ariaLabel="Plot sections"
        items={[
          { id: "details", label: "Details", content: <p>Details Panel</p> },
          { id: "map", label: "Map", content: <p>Map Panel</p> },
        ]}
      />,
    );

    const detailsTab = screen.getByRole("tab", { name: "Details" });
    detailsTab.focus();
    await user.keyboard("{ArrowRight}");

    expect(screen.getByRole("tab", { name: "Map" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByText("Map Panel")).toBeVisible();
  });

  it("calls onDismiss when Alert dismiss button is clicked", async () => {
    const user = userEvent.setup();
    const onDismiss = vi.fn();

    render(
      <Alert tone="warning" title="Notice" onDismiss={onDismiss}>
        Sample warning
      </Alert>,
    );

    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
});


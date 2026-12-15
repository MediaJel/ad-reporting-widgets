import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { BreakdownTable } from "./BreakdownTable";
import { createDemoProvider } from "../providers/demo";

const query = { startDate: "2026-12-01", endDate: "2026-12-15" } as const;

describe("BreakdownTable", () => {
  it("renders accessible columns and paginates rows", async () => {
    const user = userEvent.setup();
    render(<BreakdownTable provider={createDemoProvider({ clientId: "aster", latencyMs: 0 })} query={query} pageSize={2} />);
    expect(await screen.findByText("North Journal")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next page" })).toBeEnabled();
    expect(screen.getByText("Page 1 of 3")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Next page" }));
    expect(screen.getByText("Daily Scope")).toBeInTheDocument();
    expect(screen.getByText("Page 2 of 3")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Next page" }));
    expect(screen.getByText("Local Pulse")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next page" })).toBeDisabled();
  });

  it("sorts by label", async () => {
    const user = userEvent.setup();
    render(<BreakdownTable provider={createDemoProvider({ clientId: "aster", latencyMs: 0 })} query={query} pageSize={5} />);
    await screen.findByText("North Journal");
    const sortButton = screen.getAllByRole("button", { name: "Sort by Name" })[0];
    await user.click(sortButton);
    expect(screen.getAllByRole("columnheader", { name: "Name" })[0]).toHaveAttribute("aria-sort", "ascending");
    await user.click(sortButton);
    expect(screen.getAllByRole("columnheader", { name: "Name" })[0]).toHaveAttribute("aria-sort", "descending");
  });
});

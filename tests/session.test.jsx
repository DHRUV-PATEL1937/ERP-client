import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Providers, useAuth } from "../src/app/providers";
import { api } from "../src/lib/api";

vi.mock("../src/lib/api", () => ({ api: vi.fn(), setToken: vi.fn() }));
beforeEach(() => {
  const entries = new Map();
  vi.stubGlobal("localStorage", {
    getItem: key => entries.get(key) ?? null,
    setItem: (key, value) => entries.set(key, String(value)),
    removeItem: key => entries.delete(key),
    clear: () => entries.clear(),
  });
});

function Session() {
  const { session, logout } = useAuth();
  return <><span>{session?.user.email || "Signed out"}</span><button onClick={logout}>Sign out</button></>;
}

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.clearAllMocks();
  vi.unstubAllGlobals();
});

it("restores a saved staff session after reload and clears it on sign-out", async () => {
  localStorage.setItem("harvest-staff-session", "saved-token");
  api.mockResolvedValue({ data: { user: { email: "staff@example.test" } } });
  render(<Providers><Session /></Providers>);
  expect(await screen.findByText("staff@example.test")).toBeInTheDocument();
  expect(api).toHaveBeenCalledWith("/auth/me");
  fireEvent.click(screen.getByRole("button", { name: "Sign out" }));
  expect(await screen.findByText("Signed out")).toBeInTheDocument();
  expect(localStorage.getItem("harvest-staff-session")).toBeNull();
});

it("keeps a saved session when the backend is temporarily unavailable", async () => {
  localStorage.setItem("harvest-staff-session", "saved-token");
  api.mockRejectedValueOnce(new Error("Server unavailable"));
  render(<Providers><Session /></Providers>);
  expect(await screen.findByText("Server unavailable")).toBeInTheDocument();
  expect(localStorage.getItem("harvest-staff-session")).toBe("saved-token");
  api.mockResolvedValueOnce({ data: { user: { email: "staff@example.test" } } });
  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(await screen.findByText("staff@example.test")).toBeInTheDocument();
});

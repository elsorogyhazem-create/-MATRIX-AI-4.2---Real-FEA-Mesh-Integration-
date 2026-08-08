/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Regression test - AppErrorBoundary no longer performs a destructive
 * full-page reload as its automatic recovery mechanism.
 *
 * Previously: on first catching ANY error, componentDidCatch called
 * window.location.reload(). When this boundary wrapped the whole
 * <App/> (as it did in main.tsx), a reload reset every piece of React
 * state, including App's own currentTab - turning an isolated
 * component crash into "the app reloads and returns to Home." This test
 * proves the new behavior: one automatic in-app remount attempt, no
 * reload call, ever, from this component; and a real, visible recovery
 * UI (not an automatic reload) if the error persists.
 *
 * @vitest-environment jsdom
 */

import { describe, it, expect, vi, afterEach } from "vitest";
import React from "react";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import AppErrorBoundary from "../../shared/components/AppErrorBoundary";

function Bomb({ shouldThrow }: { shouldThrow: boolean }) {
  if (shouldThrow) throw new Error("Simulated crash");
  return <div>Real content rendered fine</div>;
}

describe("AppErrorBoundary — no destructive reload, real in-app recovery", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("never calls window.location.reload() automatically when catching an error", () => {
    const reloadSpy = vi.fn();
    Object.defineProperty(window, "location", {
      value: { ...window.location, reload: reloadSpy },
      writable: true,
    });

    const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    render(
      <AppErrorBoundary>
        <Bomb shouldThrow={true} />
      </AppErrorBoundary>
    );

    expect(reloadSpy).not.toHaveBeenCalled();
    consoleErrorSpy.mockRestore();
  });

  it("renders children normally when there is no error", () => {
    render(
      <AppErrorBoundary>
        <Bomb shouldThrow={false} />
      </AppErrorBoundary>
    );
    expect(screen.getByText("Real content rendered fine")).toBeTruthy();
  });

  it("shows a real, visible recovery UI with a user-initiated reload button when an error persists past the automatic retry — never a silent/automatic reload", () => {
    const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const reloadSpy = vi.fn();
    Object.defineProperty(window, "location", {
      value: { ...window.location, reload: reloadSpy },
      writable: true,
    });

    render(
      <AppErrorBoundary>
        <Bomb shouldThrow={true} />
      </AppErrorBoundary>
    );

    expect(screen.getByText(/Something went wrong/i)).toBeTruthy();
    expect(reloadSpy).not.toHaveBeenCalled();

    fireEvent.click(screen.getByText(/RELOAD APPLICATION/i));
    expect(reloadSpy).toHaveBeenCalledTimes(1);

    consoleErrorSpy.mockRestore();
  });
});

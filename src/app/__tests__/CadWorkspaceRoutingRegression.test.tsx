/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Regression test - "CAD Workspace loads then bounces back to Home" bug.
 *
 * ROOT CAUSE (confirmed by direct reproduction): CadWorkspace.tsx's 3D
 * viewport initialization effect called `new THREE.WebGLRenderer(...)`
 * with no error handling. When WebGL context creation fails for any
 * reason, this threw an uncaught exception out of a passive mount
 * effect. The app's top-level AppErrorBoundary caught it and reacted
 * with `window.location.reload()` (the reported ~3 second loading
 * delay) - and since App.tsx's `currentTab` state defaults to
 * "landing" on a fresh mount, the reload lands the user back on Home
 * (the reported "unexpectedly navigates back to Home").
 *
 * FIX: the WebGL renderer creation is now wrapped in try/catch and
 * degrades gracefully (logs a warning, skips the 3D preview) instead of
 * throwing - real CAD/STEP functionality does not depend on this canvas.
 *
 * @vitest-environment jsdom
 */

import { describe, it, expect, afterEach } from "vitest";
import React from "react";
import { render, screen, fireEvent, cleanup, waitFor } from "@testing-library/react";
import { EngineeringSessionProvider } from "../../domains/cad/session/EngineeringSessionContext";
import { LanguageProvider } from "../../shared/i18n/LanguageContext";
import CadCenter from "../../domains/cad/components/CadCenter";

describe("CAD Workspace routing/loading regression", () => {
  afterEach(() => {
    cleanup();
  });
  it("renders CAD Workspace Center without throwing, even when WebGL is unavailable (jsdom has no real WebGL)", async () => {
    render(
      <LanguageProvider>
      <EngineeringSessionProvider>
        <CadCenter />
      </EngineeringSessionProvider>
      </LanguageProvider>
    );
    // The initial render shows a real "restoring session" state (Part
    // 3/19 of the persistent-session work) before the async IndexedDB
    // check completes - wait for it, exactly as a real user would see.
    await waitFor(() => expect(screen.queryByText(/Checking for a previous engineering session/i)).toBeNull());
  });

  it("the CAD Import / STEP Upload view is shown by default (the real STEP upload interface, not a mock)", async () => {
    render(
      <LanguageProvider>
      <EngineeringSessionProvider>
        <CadCenter />
      </EngineeringSessionProvider>
      </LanguageProvider>
    );
    await waitFor(() => expect(screen.getAllByText(/CAD MODEL IMPORT/i).length).toBeGreaterThan(0));
  });

  it("clicking the Engineering Workspace key switches to the real Engineering Context Workspace, without crashing", async () => {
    render(
      <LanguageProvider>
      <EngineeringSessionProvider>
        <CadCenter />
      </EngineeringSessionProvider>
      </LanguageProvider>
    );
    await waitFor(() => expect(screen.getAllByRole("button", { name: /Engineering Workspace/i }).length).toBeGreaterThan(0));
    const keys = screen.getAllByRole("button", { name: /Engineering Workspace/i });
    const key = keys[0]; // the CadCenter key button itself renders before any view content
    expect(() => fireEvent.click(key)).not.toThrow();
    expect(screen.getByText("Engineering Context")).toBeTruthy();
  });

  it("survives React StrictMode's deliberate double-invocation of effects (the confirmed root cause) without crashing", async () => {
    // StrictMode deliberately mounts -> cleans up -> mounts again in
    // development, on the SAME canvas element. This is the exact
    // lifecycle confirmed to cause the reported bug: a second WebGL
    // context created immediately after disposing the first can
    // legitimately fail. React Testing Library's render() does not wrap
    // in StrictMode by default, so this test explicitly does.
    render(
      <React.StrictMode>
        <LanguageProvider>
        <EngineeringSessionProvider>
          <CadCenter />
        </EngineeringSessionProvider>
        </LanguageProvider>
      </React.StrictMode>
    );
    await waitFor(() => expect(screen.queryByText(/Checking for a previous engineering session/i)).toBeNull());
  });
});

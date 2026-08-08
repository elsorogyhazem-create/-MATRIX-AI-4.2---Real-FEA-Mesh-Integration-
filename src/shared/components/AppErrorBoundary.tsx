/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Component, ErrorInfo, ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  retryCount: number;
  remountKey: number;
}

const MAX_AUTO_RETRIES = 1;

/**
 * AppErrorBoundary
 *
 * Redesigned per a confirmed root-cause investigation: this boundary
 * previously reacted to ANY caught error with `window.location.reload()`
 * on first occurrence. When placed around the whole `<App />` (as it was
 * in main.tsx), a full reload resets every piece of in-memory React
 * state, including App's own `currentTab` — which is why an isolated
 * component crash (e.g. a transient WebGL/lifecycle failure in one
 * screen) manifested as "the whole app reloads and returns to Home."
 *
 * Fix:
 *   1. NO automatic page reload, ever, from this boundary.
 *   2. On the first error, attempt exactly ONE real in-app remount of
 *      the crashed subtree (a `key` change forces React to fully
 *      unmount and cleanly remount children, re-running their effects
 *      from scratch) — synchronous, no timers.
 *   3. If the SAME subtree throws again after that single retry (a
 *      genuine, persistent, non-transient error — not hidden), a real,
 *      visible recovery UI is shown with a user-initiated "Reload
 *      Application" button. Reload only ever happens from an explicit
 *      user click, never automatically.
 *   4. This boundary is intentionally placed at TWO levels in this app:
 *      once inside App.tsx around only the routed page content (so a
 *      recovery remount there does not affect App's own `currentTab`/
 *      navigation state at all), and once around the whole `<App/>` in
 *      main.tsx as a last-resort catch-all for errors outside routed
 *      content. Recovering at the inner level is what actually preserves
 *      SPA navigation state during a page-level crash.
 */
export class AppErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    retryCount: 0,
    remountKey: 0,
  };

  public static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("[AppErrorBoundary] Caught a runtime error:", error, errorInfo);

    if (this.state.retryCount < MAX_AUTO_RETRIES) {
      // Real in-app recovery: remount the crashed subtree fresh, without
      // touching anything above this boundary (no reload, no timer).
      this.setState((prev) => ({
        hasError: false,
        error: null,
        retryCount: prev.retryCount + 1,
        remountKey: prev.remountKey + 1,
      }));
    } else {
      // Retries exhausted — a genuine, persistent error. Do not hide it
      // and do not reload automatically.
      this.setState({ hasError: true, error });
    }
  }

  private handleManualReload = () => {
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-[#FAF8F3] space-y-4 font-sans select-none p-6 text-center">
          <p className="font-mono text-sm font-bold text-[#0B2D5C]">
            Something went wrong loading this screen.
          </p>
          <p className="font-mono text-[11px] text-[#4A5568] max-w-md">
            {this.state.error?.message || "An unexpected error occurred."}
          </p>
          <button
            onClick={this.handleManualReload}
            className="bg-[#C9992A] hover:bg-[#B3841E] text-[#0B2D5C] font-mono text-xs font-bold px-4 py-2 rounded-md cursor-pointer"
          >
            RELOAD APPLICATION
          </button>
        </div>
      );
    }

    return <React.Fragment key={this.state.remountKey}>{this.props.children}</React.Fragment>;
  }
}

export default AppErrorBoundary;


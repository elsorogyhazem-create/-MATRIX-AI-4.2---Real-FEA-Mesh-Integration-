/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";

/**
 * Enterprise Panel primitive.
 *
 * Wraps the existing `.glass-panel` utility class (defined in
 * src/app/index.css) so panel usage can be expressed as a component instead
 * of a raw className string. Visual output is identical to the existing
 * `.glass-panel` styling already used across workspace screens.
 *
 * Not yet adopted by any existing screen (Sprint 1 / Task 2 scope).
 */
export interface PanelProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function Panel({ children, className = "", ...rest }: PanelProps) {
  return (
    <div className={`glass-panel rounded-lg p-4 ${className}`} {...rest}>
      {children}
    </div>
  );
}

export default Panel;

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";

/**
 * Enterprise Card primitive.
 *
 * Styling mirrors the card pattern already in consistent use across the
 * platform (e.g. Dashboard.tsx metric cards): white surface, #D0D7DE
 * border, rounded-md, shadow-sm, with a brand-colored hover border.
 *
 * Not yet adopted by any existing screen (Sprint 1 / Task 2 scope) —
 * available as a foundation for future, separately-validated consolidation.
 */
export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  hoverable?: boolean;
}

export function Card({ children, hoverable = true, className = "", ...rest }: CardProps) {
  return (
    <div
      className={`bg-white border border-[#E3DFD3] p-4 rounded-md shadow-sm ${
        hoverable ? "hover:border-[#0B2D5C]/40 transition-colors" : ""
      } ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}

export default Card;

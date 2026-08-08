/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";

/**
 * Enterprise Table primitives.
 *
 * Provides a consistent wrapper, header, and row styling aligned with the
 * platform's existing border/typography conventions (#D0D7DE borders,
 * font-mono uppercase headers, #0F172A text).
 *
 * Not yet adopted by any existing screen (Sprint 1 / Task 2 scope).
 */

export function Table({ children, className = "", ...rest }: React.TableHTMLAttributes<HTMLTableElement>) {
  return (
    <div className="overflow-x-auto border border-[#D0D7DE] rounded-md">
      <table className={`w-full text-xs font-mono ${className}`} {...rest}>
        {children}
      </table>
    </div>
  );
}

export function TableHead({ children, className = "", ...rest }: React.HTMLAttributes<HTMLTableSectionElement>) {
  return (
    <thead
      className={`bg-[#F5F7FA] text-[10px] uppercase tracking-wider text-zinc-600 font-bold border-b border-[#D0D7DE] ${className}`}
      {...rest}
    >
      {children}
    </thead>
  );
}

export function TableRow({ children, className = "", ...rest }: React.HTMLAttributes<HTMLTableRowElement>) {
  return (
    <tr className={`border-b border-[#D0D7DE] last:border-0 hover:bg-[#F5F7FA]/60 ${className}`} {...rest}>
      {children}
    </tr>
  );
}

export function TableCell({ children, className = "", ...rest }: React.TdHTMLAttributes<HTMLTableCellElement>) {
  return (
    <td className={`px-3 py-2 text-[#0F172A] ${className}`} {...rest}>
      {children}
    </td>
  );
}

export default Table;

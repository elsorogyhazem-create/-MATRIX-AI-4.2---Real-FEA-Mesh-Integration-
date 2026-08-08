/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";

/**
 * Enterprise Button primitive.
 *
 * Updated for the Professional Engineering Redesign: `action` is now the
 * primary, most-prominent variant (dark golden-yellow with dark-blue
 * text, per the explicit UI/UX directive — "buttons must look
 * professional and clearly clickable," "avoid pale yellow," "increase
 * button text size"). `primary` (dark blue) remains for prominent but
 * non-CTA actions; `secondary`/`outline` are unchanged in role but
 * updated to the new dark-blue accent instead of the old bright cyan-blue.
 *
 * Still not adopted by most existing screens — each page currently
 * declares its own inline button styling (see docs/UI_REDESIGN_PROGRESS.md
 * for the per-page rollout status). Updating this shared primitive first
 * means every future adoption gets the new system correct immediately.
 */
export type ButtonVariant = "action" | "primary" | "secondary" | "outline";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  action:
    "bg-[#C9992A] text-[#0B2D5C] border border-[#C9992A] hover:bg-[#B3841E] hover:border-[#B3841E] shadow-xs",
  primary:
    "bg-[#0B2D5C] text-white border border-[#0B2D5C] hover:bg-[#0A2450] hover:border-[#0A2450]",
  secondary:
    "bg-[#FAF8F3] text-[#0B2D5C] border border-[#E3DFD3] hover:bg-white hover:border-[#0B2D5C]",
  outline:
    "bg-white text-[#0B2D5C] border border-[#E3DFD3] hover:bg-[#FAF8F3] hover:border-[#0B2D5C]",
};

export function Button({
  variant = "secondary",
  className = "",
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      className={`px-5 py-2.5 text-center rounded-md transition-all font-mono text-sm font-semibold cursor-pointer ${VARIANT_CLASSES[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

export default Button;

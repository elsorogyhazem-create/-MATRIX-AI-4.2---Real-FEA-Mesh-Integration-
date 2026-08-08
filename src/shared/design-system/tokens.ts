/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Enterprise Design Tokens — Centralized Reference
 *
 * This module is a typed, single-source-of-truth mirror of the CSS custom
 * properties declared in `src/app/index.css` under `@theme`. It exists so
 * that TypeScript/TSX code that needs a raw color, spacing, or radius value
 * (e.g., for inline styles, canvas/SVG/three.js drawing code, or chart
 * theming) has one place to read it from, instead of hardcoding hex values
 * inline.
 *
 * IMPORTANT — Sprint 1 / Task 2 scope:
 * This file formalizes values ALREADY in use across the platform. No
 * existing component has been modified to import from this module as part
 * of this task. Adoption is deferred to a future, separately-validated
 * migration step so that introducing the design-system foundation carries
 * zero risk of visual regression to the certified V3.6 baseline.
 */

export const colors = {
  // Core brand
  brandCyan: "#1565C0",
  brandBlue: "#1976D2",
  brandAmber: "#F9A825",
  brandGreen: "#2E7D32",

  // Core engineering surface palette
  engBg: "#F5F7FA",
  engNav: "#ECEFF1",
  engCard: "#ffffff",
  engPrimary: "#1565C0",
  engSecondary: "#1976D2",
  engBorder: "#D0D7DE",
  engTextPrimary: "#0F172A",
  engTextBody: "#000000",
  engSuccess: "#2E7D32",
  engWarning: "#F9A825",
  engError: "#C62828",

  // Extended palette (formalized from repository-wide usage audit)
  engNavy: "#0F4C81",
  engSlate: "#4A5568",
  engSlateDeep: "#243B53",
  engEmerald: "#10B981",
  engEmeraldLight: "#34D399",
  engMint: "#A7F3D0",
  engSky: "#38BDF8",
  engSkyDeep: "#0284C7",
  engCyanGlow: "#00e1f0",
  engCyanBright: "#00D2FF",
  engBlueDeep: "#0D47A1",
  engBlueMid: "#1E5FBF",
  engSlate100: "#CBD5E1",
  engSlate900: "#1E293B",
  engBgAlt: "#F8FAFC",
  engAmberAlt: "#F59E0B",

  // Professional Engineering Redesign — see index.css for full rationale.
  redesignBg: "#FAF8F3",
  redesignBgAlt: "#F4F1E9",
  redesignSurface: "#FFFFFF",
  redesignPrimary: "#0B2D5C",
  redesignPrimaryHover: "#0A2450",
  redesignTextSecondary: "#4A5568",
  redesignBorder: "#E3DFD3",
  redesignAction: "#C9992A",
  redesignActionHover: "#B3841E",
  redesignActionText: "#0B2D5C",
} as const;

export const spacing = {
  xs: "0.25rem",
  sm: "0.5rem",
  md: "1rem",
  lg: "1.5rem",
  xl: "2rem",
  xxl: "3rem",
} as const;

export const radius = {
  sm: "0.25rem",
  md: "0.5rem",
  lg: "0.75rem",
  xl: "1rem",
} as const;

export const typography = {
  fontSans:
    '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  fontMono:
    '"JetBrains Mono", SFMono-Regular, Consolas, "Liberation Mono", monospace',
} as const;

export type ColorToken = keyof typeof colors;
export type SpacingToken = keyof typeof spacing;
export type RadiusToken = keyof typeof radius;

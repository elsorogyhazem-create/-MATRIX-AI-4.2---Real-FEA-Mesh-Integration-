/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Enterprise Design System — Public Interface
 *
 * Sprint 1 / Task 2 deliverable. Centralizes design tokens and shared
 * primitives (Card, Panel, Button, Table) that formalize styling
 * conventions already used throughout the platform.
 *
 * NOTE: No existing screen imports from this module yet. Adoption is a
 * separate, future migration step so this foundation could be introduced
 * with zero risk to the certified V3.6 UI baseline.
 */

export * from "./tokens";
export { Card } from "./Card";
export type { CardProps } from "./Card";
export { Panel } from "./Panel";
export type { PanelProps } from "./Panel";
export { Button } from "./Button";
export type { ButtonProps, ButtonVariant } from "./Button";
export { Table, TableHead, TableRow, TableCell } from "./Table";

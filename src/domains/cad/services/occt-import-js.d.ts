/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Ambient type declarations for `occt-import-js`.
 *
 * This package ships no TypeScript types of its own (verified: no `.d.ts`
 * anywhere in its published contents). This file declares only the shape
 * this codebase actually uses, transcribed from the library's documented
 * result structure (see node_modules/occt-import-js/README.md, "Processing
 * the result" section) — not guessed.
 */
declare module "occt-import-js" {
  interface OcctMeshAttributeArray {
    array: number[];
  }

  interface OcctMesh {
    name: string;
    color?: [number, number, number];
    brep_faces?: { first: number; last: number; color: [number, number, number] | null }[];
    attributes: {
      position: OcctMeshAttributeArray;
      normal?: OcctMeshAttributeArray;
    };
    index: OcctMeshAttributeArray;
  }

  interface OcctReadResult {
    success: boolean;
    root?: {
      name: string;
      meshes: number[];
      children: unknown[];
    };
    meshes: OcctMesh[];
  }

  interface OcctReadParams {
    linearUnit?: "millimeter" | "centimeter" | "meter" | "inch" | "foot";
    linearDeflectionType?: "bounding_box_ratio" | "absolute_value";
    linearDeflection?: number;
    angularDeflection?: number;
  }

  interface OcctImportJsInstance {
    ReadStepFile(content: Uint8Array, params: OcctReadParams | null): OcctReadResult;
    ReadIgesFile(content: Uint8Array, params: OcctReadParams | null): OcctReadResult;
    ReadBrepFile(content: Uint8Array, params: OcctReadParams | null): OcctReadResult;
  }

  interface OcctImportJsModuleConfig {
    /** Overrides how the module resolves an internal asset path (e.g. its
     *  own .wasm binary) to an actual fetchable/readable location. */
    locateFile?: (path: string, scriptDirectory?: string) => string;
  }

  function occtimportjs(moduleConfig?: OcctImportJsModuleConfig): Promise<OcctImportJsInstance>;
  export = occtimportjs;
}

/**
 * Vite's `?url` asset-import suffix resolves a binary asset to its real,
 * fetchable URL string. This project doesn't otherwise reference
 * `vite/client`'s global ambient types, so this narrow declaration covers
 * only the exact specifier this file uses, rather than pulling in Vite's
 * full client type surface for the whole project.
 */
declare module "occt-import-js/dist/occt-import-js.wasm?url" {
  const wasmUrl: string;
  export default wasmUrl;
}

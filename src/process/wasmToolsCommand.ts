import { isAbsolute } from "node:path";

import { isExecutableFileSync } from "../filesystem/regularFileProbe.js";
import { HOST_PLATFORM } from "../platform/HostPlatform.js";
import {
  posixPathCandidates,
  windowsPathCandidates,
} from "../process/executableSearch.js";

/** Absolute path of the wasm-tools executable; overrides discovery. */
export const WASM_TOOLS_PATH_SETTING = "REA_WASM_TOOLS_PATH";
/**
 * Retired WABT tool directory. Older configurations may still set it; it is
 * accepted so they keep loading, and ignored.
 */
export const RETIRED_WABT_DIRECTORY_SETTING = "REA_WABT_BIN_DIRECTORY";

/**
 * Package-manager locations checked after PATH. An MCP client launched from
 * a desktop session often starts REA with a PATH that omits Homebrew, so a
 * `brew install wasm-tools` would otherwise stay invisible to it.
 */
export const WASM_TOOLS_WELL_KNOWN_PATHS: Readonly<
  Partial<Record<NodeJS.Platform, readonly string[]>>
> = {
  darwin: ["/opt/homebrew/bin/wasm-tools", "/usr/local/bin/wasm-tools"],
  linux: [
    "/home/linuxbrew/.linuxbrew/bin/wasm-tools",
    "/usr/local/bin/wasm-tools",
  ],
};

/** Where the wasm-tools executable for the next inspection comes from. */
export type WasmToolsSelection =
  | {
      readonly status: "selected";
      readonly path: string;
      readonly source: "setting" | "PATH" | "well-known";
    }
  /** The setting is present but not an absolute path. */
  | { readonly status: "invalid-setting"; readonly configured: string }
  | { readonly status: "missing"; readonly checked: readonly string[] };

/**
 * Select wasm-tools: an explicit `REA_WASM_TOOLS_PATH` wins and is checked
 * when it runs; otherwise the first executable `wasm-tools` on the captured
 * PATH, then the well-known package-manager locations. Relative PATH entries
 * are skipped, since the inspection runs from a private directory. This
 * performs only file-status probes and never runs the program.
 */
export const selectWasmToolsCommand = (
  environment: Readonly<NodeJS.ProcessEnv>,
  platform: NodeJS.Platform = HOST_PLATFORM.platform,
  isExecutable: (path: string) => boolean = isExecutableFileSync,
): WasmToolsSelection => {
  const configured = environment[WASM_TOOLS_PATH_SETTING];
  if (configured !== undefined)
    return isAbsolute(configured)
      ? { status: "selected", path: configured, source: "setting" }
      : { status: "invalid-setting", configured };
  const checked: string[] = [];
  const candidates: Iterable<{ readonly path: string }> =
    platform === "win32"
      ? (() => {
          const found = windowsPathCandidates("wasm-tools", environment, {
            relativeEntries: "skip",
          });
          return found.ok ? found.value : [];
        })()
      : posixPathCandidates("wasm-tools", environment.PATH ?? "/usr/bin:/bin", {
          relativeEntries: "skip",
        });
  for (const { path } of candidates) {
    checked.push(path);
    if (isExecutable(path)) return { status: "selected", path, source: "PATH" };
  }
  for (const path of WASM_TOOLS_WELL_KNOWN_PATHS[platform] ?? []) {
    if (checked.includes(path)) continue;
    checked.push(path);
    if (isExecutable(path))
      return { status: "selected", path, source: "well-known" };
  }
  return { status: "missing", checked };
};

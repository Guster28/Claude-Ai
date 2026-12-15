import { satisfies, valid } from "semver";
import {
  WASM_TOOLS_ACCEPTED_RANGE,
  WASM_TOOLS_RELEASE_LINE,
  WASM_TOOLS_VERSION,
  wasmToolsBannerRelease,
} from "../domain/wasm/wasmArtifact.js";

export const WASM_TOOLS_PROVIDER_IDENTITY = {
  id: "wasm-tools-artifact",
  name: "REA wasm-tools artifact adapter",
  version: `wasm-tools@${WASM_TOOLS_VERSION}`,
} as const;

/** Admission of the banner reported by one discovered or configured wasm-tools. */
export type WasmToolsVersionAdmission =
  | { readonly status: "verified"; readonly version: string }
  | {
      readonly status: "compatible";
      readonly version: string;
      readonly limitation: string;
    }
  | { readonly status: "unsupported"; readonly message: string };

/**
 * Release warning for inspections that did not reach a report. Successful
 * reports carry the same text through the admission limitation, so a failure
 * never drops the compatible-release disclaimer that a success would state.
 */
export const wasmToolsReleaseLimitation = (version: string): string =>
  `This inspection uses wasm-tools ${version}. REA verified the subcommand arguments and output parsing against ${WASM_TOOLS_VERSION}; other releases in ${WASM_TOOLS_ACCEPTED_RANGE} are admitted, the observed banner is reported, and output that no longer parses fails instead of producing different facts.`;

/** Classify one `wasm-tools --version` banner against the accepted release range. */
export const admitWasmToolsVersion = (
  banner: string,
): WasmToolsVersionAdmission => {
  const release = wasmToolsBannerRelease(banner);
  if (
    release === undefined ||
    valid(release) !== release ||
    !satisfies(release, WASM_TOOLS_ACCEPTED_RANGE)
  )
    return {
      status: "unsupported",
      message: `Unsupported wasm-tools version ${release ?? (banner.trim() === "" ? "banner" : JSON.stringify(banner.trim()))}; accepted releases are ${WASM_TOOLS_RELEASE_LINE}`,
    };
  if (release === WASM_TOOLS_VERSION)
    return { status: "verified", version: release };
  return {
    status: "compatible",
    version: release,
    limitation: wasmToolsReleaseLimitation(release),
  };
};

/**
 * How REA invokes wasm-tools for one inspection. The provider owns these
 * arguments and their order; the domain records only what ran (the tool,
 * release, and arguments in each report's tool profile).
 */

/**
 * Core-module feature profile. Every proposal wasm-tools knows is enabled
 * except the component model: `inspect_wasm_artifact` covers core modules, so
 * a component is rejected by validation with its retained diagnostic.
 */
export const WASM_TOOLS_FEATURES = "all,-component-model";

/** The exact subcommands, in execution order, of one wasm-tools inspection. */
export const WASM_TOOLS_COMMAND_ARGUMENTS = [
  [
    "validate",
    "--features",
    WASM_TOOLS_FEATURES,
    "--color",
    "never",
    "module.wasm",
  ],
  [
    "validate",
    "--features",
    WASM_TOOLS_FEATURES,
    "--validate-custom",
    "--color",
    "never",
    "module.wasm",
  ],
  ["objdump", "--color", "never", "module.wasm"],
  [
    "print",
    "--features",
    WASM_TOOLS_FEATURES,
    "--color",
    "never",
    "module.wasm",
  ],
  [
    "print",
    "--features",
    WASM_TOOLS_FEATURES,
    "--skeleton",
    "--color",
    "never",
    "module.wasm",
  ],
] as const;

// A single inspection can include native admission plus six wasm-tools commands.
// The aggregate verifier covers every fixture category and its failure paths.
export const WASM_TOOLS_OPERATION_TIMEOUT_MS = 4 * 60_000;
export const WASM_TOOLS_WORKFLOW_TIMEOUT_MS = 15 * 60_000;

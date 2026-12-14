import type { AnalysisSettingsReader } from "../domain/analysisSettings.js";
import { WasmArtifactService } from "../application/wasm/WasmArtifactService.js";
import { WasmToolsArtifactProvider } from "../wasm/WasmToolsArtifactProvider.js";
import { INSPECT_WASM_ARTIFACT_CONTRACT } from "../contracts/wasm/wasmToolContracts.js";
/** Compose the discovered or configured wasm-tools without acquisition or import-time I/O. */
export const createWasmArtifactService = (
  environment: Readonly<NodeJS.ProcessEnv> = process.env,
  settings?: AnalysisSettingsReader,
): WasmArtifactService =>
  new WasmArtifactService(new WasmToolsArtifactProvider(environment), settings);

/**
 * Internal static descriptor for one named domain operation and its lifetime.
 * CLI/MCP share this binding; the service keeps failed resource ownership so
 * close can be retried. Construction performs no acquisition or target I/O.
 */
export const wasmArtifactModule = {
  contract: INSPECT_WASM_ARTIFACT_CONTRACT,
  create(
    environment: Readonly<NodeJS.ProcessEnv>,
    injected?: WasmArtifactService,
    settings?: AnalysisSettingsReader,
  ): Pick<WasmArtifactService, "inspect" | "close"> {
    const service =
      injected ?? createWasmArtifactService(environment, settings);
    return {
      inspect: service.inspect.bind(service),
      close: service.close.bind(service),
    };
  },
} as const;

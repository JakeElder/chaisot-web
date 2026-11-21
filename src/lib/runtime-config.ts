import {
  createRuntimeConfigFromEnv,
  type RuntimeConfigClient,
} from "@infra/kv/runtime-config";

import { config } from "./config";
import { Logger } from "./log";
import { runtimeConfigKeys } from "./runtime-config-keys";

// Vite reloads app modules but not preloads; retain the started client.
const globalForRuntimeConfig = globalThis as typeof globalThis & {
  __chaisotWebRuntimeConfig?: RuntimeConfigClient<typeof runtimeConfigKeys>;
};

export const runtimeConfig =
  (globalForRuntimeConfig.__chaisotWebRuntimeConfig ??=
    createRuntimeConfigFromEnv({
      env: config,
      keys: runtimeConfigKeys,
      log: Logger,
    }));

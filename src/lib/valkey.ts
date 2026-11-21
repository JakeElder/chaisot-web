import { Valkey } from "iovalkey";

import { config } from "./config";
import { Logger } from "./log";

/** Vite reloads app modules but not preloads; globalThis retains the command
 * client so module reloads do not churn connections. */
const globalForValkey = globalThis as typeof globalThis & {
  __chaisotWebAppValkey?: Valkey;
};

/** Shared command client for the chart-owned chaisot-web Valkey. */
export const appValkey = (): Valkey =>
  (globalForValkey.__chaisotWebAppValkey ??= new Valkey(config.APP_VALKEY_DSN, {
    lazyConnect: true,
    connectTimeout: 1_000,
    commandTimeout: 2_000,
    maxRetriesPerRequest: 2,
  }).on("error", (err: Error) => {
    Logger.event("valkey.client.failed", { err: String(err) });
  }));

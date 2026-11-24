import { metrics } from "@opentelemetry/api";
import { sql } from "drizzle-orm";

import { Counter } from "./counter";
import { appDb, type Db } from "./db";
import { appState } from "./db/schema";
import { Logger } from "./log";

const HIT_COUNT_STATE_ID = "hit_count";
const MIRROR_INTERVAL_MS = 60_000;

let latest: number | undefined;
let started = false;

export const syncCounterMirror = async (db: Db): Promise<number> => {
  const hitCount = await Counter.get();
  await db
    .insert(appState)
    .values({ id: HIT_COUNT_STATE_ID, value: hitCount })
    .onConflictDoUpdate({
      target: appState.id,
      set: { value: sql`excluded.value` },
    });
  latest = hitCount;
  return hitCount;
};

export const startCounterMirror = (db: Db = appDb): void => {
  if (started) {
    return;
  }
  started = true;
  metrics
    .getMeter("chaisot-web")
    .createObservableGauge("chaisot.hit_count", { unit: "1" })
    .addCallback((result) => {
      if (latest !== undefined) {
        result.observe(latest);
      }
    });
  let running = false;
  const run = async (): Promise<void> => {
    if (running) {
      return;
    }
    running = true;
    try {
      await syncCounterMirror(db);
    } catch (err) {
      Logger.event("counter.mirror.failed", {
        operation: "counter.mirror",
        err: String(err),
      });
    } finally {
      running = false;
    }
  };
  void run();
  setInterval(() => void run(), MIRROR_INTERVAL_MS).unref();
};

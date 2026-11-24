import { beforeEach, describe, expect, mock, test } from "bun:test";
import type { SQL } from "drizzle-orm";
import { PgDialect } from "drizzle-orm/pg-core";

import type { Db } from "../src/lib/db";

let hitCount = 0;
let failRead = false;

mock.module("../src/lib/db", () => ({ appDb: null }));
mock.module("../src/lib/counter", () => ({
  Counter: {
    get: async () => {
      if (failRead) {
        throw new Error("test counter read failure");
      }
      return hitCount;
    },
  },
}));
mock.module("../src/lib/log", () => ({
  Logger: { event: () => undefined },
}));

const { syncCounterMirror } = await import("../src/lib/counter-mirror");

let inserted: unknown;
let conflict: { set: { value: SQL } } | undefined;
const db = {
  insert: () => ({
    values: (values: unknown) => {
      inserted = values;
      return {
        onConflictDoUpdate: (argument: { set: { value: SQL } }) => {
          conflict = argument;
          return Promise.resolve();
        },
      };
    },
  }),
} as unknown as Db;

beforeEach(() => {
  hitCount = 0;
  failRead = false;
  inserted = undefined;
  conflict = undefined;
});

describe("counter mirror", () => {
  test("upserts the absolute Valkey hit total", async () => {
    hitCount = 41;
    await expect(syncCounterMirror(db)).resolves.toBe(41);
    expect(inserted).toEqual({ id: "hit_count", value: 41 });
    expect(new PgDialect().sqlToQuery(conflict!.set.value).sql).toBe(
      "excluded.value",
    );
  });

  test("does not write after a read failure", async () => {
    failRead = true;
    await expect(syncCounterMirror(db)).rejects.toThrow(
      "test counter read failure",
    );
    expect(inserted).toBeUndefined();
    expect(conflict).toBeUndefined();
  });
});

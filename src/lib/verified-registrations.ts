import { isNotNull, sql } from "drizzle-orm";

import type { Db } from "./db";
import { emailAddresses } from "./db/schema";
import { databaseError } from "./errors";

export const verifiedRegistrationCountSql = sql`(SELECT count(*) AS count FROM ${emailAddresses} WHERE ${isNotNull(emailAddresses.verifiedAt)})`;

export const countVerifiedRegistrations = async (db: Db): Promise<number> => {
  try {
    const result = await db.execute<{ count: number | string }>(
      verifiedRegistrationCountSql,
    );
    return Number(result.rows[0]?.count ?? 0);
  } catch (err) {
    throw databaseError("verified-registrations.count", err);
  }
};

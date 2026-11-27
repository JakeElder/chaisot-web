CREATE INDEX "email_addresses_verified_at_idx"
  ON "email_addresses" ("verified_at")
  WHERE "verified_at" IS NOT NULL;
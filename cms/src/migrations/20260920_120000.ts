import { MigrateDownArgs, MigrateUpArgs, sql } from "@payloadcms/db-postgres";

// Payload 3.90 uses this timestamp to throttle password-reset requests.
// Additive and nullable so the previous release remains rollback-compatible.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "reset_password_requested_at" timestamp(3) with time zone;
  `);
}

export async function down({}: MigrateDownArgs): Promise<void> {
  // Preserve reset-throttling state during rollback; old releases ignore it.
}

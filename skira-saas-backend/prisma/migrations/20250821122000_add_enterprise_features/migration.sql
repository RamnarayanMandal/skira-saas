-- CreateEnum
CREATE TYPE "ChangeType" AS ENUM ('INSERT', 'UPDATE', 'DELETE', 'SOFT_DELETE');

-- CreateTable
CREATE TABLE "audit_changes" (
    "id" TEXT NOT NULL,
    "audit_log_id" TEXT NOT NULL,
    "field_name" TEXT NOT NULL,
    "old_value" JSONB,
    "new_value" JSONB,
    "change_type" "ChangeType" NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_changes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "table_history" (
    "id" TEXT NOT NULL,
    "table_name" TEXT NOT NULL,
    "record_id" TEXT NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "action" TEXT NOT NULL,
    "data" JSONB NOT NULL,
    "changed_by" TEXT NOT NULL,
    "changed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ip_address" TEXT,
    "user_agent" TEXT,
    "metadata" JSONB NOT NULL DEFAULT '{}',

    CONSTRAINT "table_history_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_config" (
    "id" TEXT NOT NULL,
    "table_name" TEXT NOT NULL,
    "is_enabled" BOOLEAN NOT NULL DEFAULT true,
    "track_fields" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "exclude_fields" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "retention_days" INTEGER NOT NULL DEFAULT 2555,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "audit_config_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "audit_changes_audit_log_id_idx" ON "audit_changes"("audit_log_id");

-- CreateIndex
CREATE INDEX "audit_changes_field_name_idx" ON "audit_changes"("field_name");

-- CreateIndex
CREATE INDEX "audit_changes_change_type_idx" ON "audit_changes"("change_type");

-- CreateIndex
CREATE UNIQUE INDEX "table_history_table_name_record_id_version_key" ON "table_history"("table_name", "record_id", "version");

-- CreateIndex
CREATE INDEX "table_history_table_name_record_id_idx" ON "table_history"("table_name", "record_id");

-- CreateIndex
CREATE INDEX "table_history_changed_by_idx" ON "table_history"("changed_by");

-- CreateIndex
CREATE INDEX "table_history_changed_at_idx" ON "table_history"("changed_at");

-- CreateIndex
CREATE UNIQUE INDEX "audit_config_table_name_key" ON "audit_config"("table_name");

-- AddForeignKey
ALTER TABLE "audit_changes" ADD CONSTRAINT "audit_changes_audit_log_id_fkey" FOREIGN KEY ("audit_log_id") REFERENCES "audit_logs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

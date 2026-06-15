-- AlterTable
ALTER TABLE "public"."notification_templates" ADD COLUMN     "external_id" TEXT,
ADD COLUMN     "metadata" JSONB NOT NULL DEFAULT '{}';

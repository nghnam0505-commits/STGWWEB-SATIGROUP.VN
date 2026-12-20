import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_rfq_requests_type" AS ENUM('quote', 'boq', 'contact');
  CREATE TYPE "public"."enum_rfq_requests_status" AS ENUM('new', 'processing', 'quoted', 'won', 'lost', 'spam');
  CREATE TABLE "rfq_requests_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"product_id" uuid,
  	"model" varchar NOT NULL,
  	"quantity" numeric DEFAULT 1,
  	"note" varchar
  );
  
  CREATE TABLE "rfq_requests" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"code" varchar,
  	"type" "enum_rfq_requests_type" DEFAULT 'quote' NOT NULL,
  	"name" varchar NOT NULL,
  	"company" varchar,
  	"phone" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"tax_code" varchar,
  	"province" varchar,
  	"consent_at" timestamp(3) with time zone,
  	"message" varchar,
  	"solution_id" uuid,
  	"source_url" varchar,
  	"internal_notes" varchar,
  	"quoted_amount" numeric,
  	"status" "enum_rfq_requests_status" DEFAULT 'new' NOT NULL,
  	"assigned_to_id" uuid,
  	"first_handled_at" timestamp(3) with time zone,
  	"notified_at" timestamp(3) with time zone,
  	"ip_hash" varchar,
  	"user_agent" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "rfq_requests_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" uuid NOT NULL,
  	"path" varchar NOT NULL,
  	"rfq_files_id" uuid
  );
  
  CREATE TABLE "rfq_files" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"assigned_to_id" uuid,
  	"_objectkey" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "rfq_requests_id" uuid;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "rfq_files_id" uuid;
  ALTER TABLE "rfq_requests_items" ADD CONSTRAINT "rfq_requests_items_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "rfq_requests_items" ADD CONSTRAINT "rfq_requests_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rfq_requests"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rfq_requests" ADD CONSTRAINT "rfq_requests_solution_id_solutions_id_fk" FOREIGN KEY ("solution_id") REFERENCES "public"."solutions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "rfq_requests" ADD CONSTRAINT "rfq_requests_assigned_to_id_users_id_fk" FOREIGN KEY ("assigned_to_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "rfq_requests_rels" ADD CONSTRAINT "rfq_requests_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."rfq_requests"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rfq_requests_rels" ADD CONSTRAINT "rfq_requests_rels_rfq_files_fk" FOREIGN KEY ("rfq_files_id") REFERENCES "public"."rfq_files"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rfq_files" ADD CONSTRAINT "rfq_files_assigned_to_id_users_id_fk" FOREIGN KEY ("assigned_to_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "rfq_requests_items_order_idx" ON "rfq_requests_items" USING btree ("_order");
  CREATE INDEX "rfq_requests_items_parent_id_idx" ON "rfq_requests_items" USING btree ("_parent_id");
  CREATE INDEX "rfq_requests_items_product_idx" ON "rfq_requests_items" USING btree ("product_id");
  CREATE UNIQUE INDEX "rfq_requests_code_idx" ON "rfq_requests" USING btree ("code");
  CREATE INDEX "rfq_requests_phone_idx" ON "rfq_requests" USING btree ("phone");
  CREATE INDEX "rfq_requests_email_idx" ON "rfq_requests" USING btree ("email");
  CREATE INDEX "rfq_requests_solution_idx" ON "rfq_requests" USING btree ("solution_id");
  CREATE INDEX "rfq_requests_status_idx" ON "rfq_requests" USING btree ("status");
  CREATE INDEX "rfq_requests_assigned_to_idx" ON "rfq_requests" USING btree ("assigned_to_id");
  CREATE INDEX "rfq_requests_ip_hash_idx" ON "rfq_requests" USING btree ("ip_hash");
  CREATE INDEX "rfq_requests_updated_at_idx" ON "rfq_requests" USING btree ("updated_at");
  CREATE INDEX "rfq_requests_created_at_idx" ON "rfq_requests" USING btree ("created_at");
  CREATE INDEX "rfq_requests_rels_order_idx" ON "rfq_requests_rels" USING btree ("order");
  CREATE INDEX "rfq_requests_rels_parent_idx" ON "rfq_requests_rels" USING btree ("parent_id");
  CREATE INDEX "rfq_requests_rels_path_idx" ON "rfq_requests_rels" USING btree ("path");
  CREATE INDEX "rfq_requests_rels_rfq_files_id_idx" ON "rfq_requests_rels" USING btree ("rfq_files_id");
  CREATE INDEX "rfq_files_assigned_to_idx" ON "rfq_files" USING btree ("assigned_to_id");
  CREATE INDEX "rfq_files_updated_at_idx" ON "rfq_files" USING btree ("updated_at");
  CREATE INDEX "rfq_files_created_at_idx" ON "rfq_files" USING btree ("created_at");
  CREATE UNIQUE INDEX "rfq_files_filename_idx" ON "rfq_files" USING btree ("filename");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_rfq_requests_fk" FOREIGN KEY ("rfq_requests_id") REFERENCES "public"."rfq_requests"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_rfq_files_fk" FOREIGN KEY ("rfq_files_id") REFERENCES "public"."rfq_files"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_rfq_requests_id_idx" ON "payload_locked_documents_rels" USING btree ("rfq_requests_id");
  CREATE INDEX "payload_locked_documents_rels_rfq_files_id_idx" ON "payload_locked_documents_rels" USING btree ("rfq_files_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "rfq_requests_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "rfq_requests" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "rfq_requests_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "rfq_files" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "rfq_requests_items" CASCADE;
  DROP TABLE "rfq_requests" CASCADE;
  DROP TABLE "rfq_requests_rels" CASCADE;
  DROP TABLE "rfq_files" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_rfq_requests_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_rfq_files_fk";
  
  DROP INDEX "payload_locked_documents_rels_rfq_requests_id_idx";
  DROP INDEX "payload_locked_documents_rels_rfq_files_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "rfq_requests_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "rfq_files_id";
  DROP TYPE "public"."enum_rfq_requests_type";
  DROP TYPE "public"."enum_rfq_requests_status";`)
}

import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "pages_gallery" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" uuid NOT NULL
  );
  
  CREATE TABLE "pages_gallery_locales" (
  	"caption" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "site_settings_clients" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"logo_id" uuid,
  	"website" varchar
  );
  
  ALTER TABLE "site_settings" ALTER COLUMN "legal_name" SET DEFAULT 'Công ty Cổ phần Sati Group';
  ALTER TABLE "pages" ADD COLUMN "cover_id" uuid;
  ALTER TABLE "pages_gallery" ADD CONSTRAINT "pages_gallery_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_gallery" ADD CONSTRAINT "pages_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_gallery_locales" ADD CONSTRAINT "pages_gallery_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_gallery"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_clients" ADD CONSTRAINT "site_settings_clients_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_settings_clients" ADD CONSTRAINT "site_settings_clients_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_gallery_order_idx" ON "pages_gallery" USING btree ("_order");
  CREATE INDEX "pages_gallery_parent_id_idx" ON "pages_gallery" USING btree ("_parent_id");
  CREATE INDEX "pages_gallery_image_idx" ON "pages_gallery" USING btree ("image_id");
  CREATE UNIQUE INDEX "pages_gallery_locales_locale_parent_id_unique" ON "pages_gallery_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_gallery_locales_parent_id_idx" ON "pages_gallery_locales" USING btree ("_parent_id");
  CREATE INDEX "site_settings_clients_order_idx" ON "site_settings_clients" USING btree ("_order");
  CREATE INDEX "site_settings_clients_parent_id_idx" ON "site_settings_clients" USING btree ("_parent_id");
  CREATE INDEX "site_settings_clients_logo_idx" ON "site_settings_clients" USING btree ("logo_id");
  ALTER TABLE "pages" ADD CONSTRAINT "pages_cover_id_media_id_fk" FOREIGN KEY ("cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "pages_cover_idx" ON "pages" USING btree ("cover_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_gallery" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_gallery_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_settings_clients" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "pages_gallery" CASCADE;
  DROP TABLE "pages_gallery_locales" CASCADE;
  DROP TABLE "site_settings_clients" CASCADE;
  ALTER TABLE "pages" DROP CONSTRAINT "pages_cover_id_media_id_fk";
  
  DROP INDEX "pages_cover_idx";
  ALTER TABLE "site_settings" ALTER COLUMN "legal_name" SET DEFAULT 'Công ty Cổ phần SatiGroup';
  ALTER TABLE "pages" DROP COLUMN "cover_id";`)
}

-- ============================================================================
-- Al Noor Istiak Portfolio — Supabase PostgreSQL Schema, RLS & Seed Data
-- Run this script in Supabase Dashboard -> SQL Editor
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Site Settings (Singleton row id = 1)
CREATE TABLE IF NOT EXISTS public.site_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  full_name TEXT NOT NULL DEFAULT 'Al Noor Istiak',
  role_title TEXT NOT NULL DEFAULT 'Azure Big Data, Cloud, DevOps & MLOps Engineer',
  tagline TEXT NOT NULL DEFAULT 'Architecting petabyte-scale lakehouses, zero-downtime Kubernetes control planes, and automated MLOps pipelines on Microsoft Azure.',
  email TEXT NOT NULL DEFAULT 'contact@alnooristiak.dev',
  location TEXT NOT NULL DEFAULT 'Dhaka, Bangladesh (Remote Worldwide)',
  profile_image_url TEXT NOT NULL DEFAULT '',
  profile_image_alt TEXT NOT NULL DEFAULT 'Al Noor Istiak - Azure Big Data, Cloud, DevOps & MLOps Engineer',
  social_links JSONB NOT NULL DEFAULT '{
    "linkedin": "https://www.linkedin.com/in/al-noor-istiak",
    "github": "https://github.com/al-noor-istiak",
    "figma": "https://www.figma.com/@alnooristiak",
    "facebook": "https://www.facebook.com/alnooristiak",
    "instagram": "https://www.instagram.com/alnooristiak",
    "x": "https://x.com/alnooristiak"
  }'::jsonb,
  theme_config JSONB NOT NULL DEFAULT '{
    "primaryColor": "#0078D4",
    "accentColor": "#10B981",
    "backgroundColor": "#090D16",
    "surfaceColor": "#111827",
    "defaultMode": "dark",
    "sansFont": "Inter",
    "monoFont": "JetBrains Mono"
  }'::jsonb,
  require_2fa BOOLEAN NOT NULL DEFAULT FALSE,
  resume_url TEXT NOT NULL DEFAULT '',
  resume_label TEXT NOT NULL DEFAULT 'Download Resume (PDF)',
  show_resume BOOLEAN NOT NULL DEFAULT TRUE,
  gallery_mode TEXT NOT NULL DEFAULT 'bento_pure' CHECK (gallery_mode IN ('bento_pure', 'lab_captions')),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Idempotent column upgrades for existing deployments
ALTER TABLE public.site_settings ADD COLUMN IF NOT EXISTS resume_url TEXT NOT NULL DEFAULT '';
ALTER TABLE public.site_settings ADD COLUMN IF NOT EXISTS resume_label TEXT NOT NULL DEFAULT 'Download Resume (PDF)';
ALTER TABLE public.site_settings ADD COLUMN IF NOT EXISTS show_resume BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE public.site_settings ADD COLUMN IF NOT EXISTS gallery_mode TEXT NOT NULL DEFAULT 'bento_pure';

-- 2. Editable Rich Text CMS Sections (Tiptap HTML + JSON)
CREATE TABLE IF NOT EXISTS public.cms_sections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  section_key TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  content_html TEXT NOT NULL,
  content_json JSONB,
  sort_order INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Interactive React Flow System Architecture & Data Pipeline Nodes
CREATE TABLE IF NOT EXISTS public.pipeline_nodes (
  id TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  service_name TEXT NOT NULL,
  category TEXT NOT NULL,
  position_x DOUBLE PRECISION NOT NULL DEFAULT 0,
  position_y DOUBLE PRECISION NOT NULL DEFAULT 0,
  description_html TEXT NOT NULL,
  metrics JSONB NOT NULL DEFAULT '[]'::jsonb,
  code_snippet TEXT NOT NULL DEFAULT '',
  code_language TEXT NOT NULL DEFAULT 'python',
  sort_order INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Engineering Projects & Case Studies
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  summary_html TEXT NOT NULL,
  architecture_stack TEXT[] NOT NULL DEFAULT '{}',
  metrics_badge TEXT NOT NULL DEFAULT '',
  repo_url TEXT NOT NULL DEFAULT '',
  live_url TEXT NOT NULL DEFAULT '',
  cover_image_url TEXT NOT NULL DEFAULT '',
  images JSONB NOT NULL DEFAULT '[]'::jsonb,
  featured BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS cover_image_url TEXT NOT NULL DEFAULT '';
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS images JSONB NOT NULL DEFAULT '[]'::jsonb;

-- 5. Photo & Lab Gallery (SEO-optimized with mandatory alt, caption, category)
CREATE TABLE IF NOT EXISTS public.gallery_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  image_url TEXT NOT NULL,
  storage_path TEXT NOT NULL DEFAULT '',
  provider TEXT NOT NULL DEFAULT 'supabase' CHECK (provider IN ('supabase', 'cloudinary', 'external')),
  title TEXT NOT NULL,
  alt_text TEXT NOT NULL CHECK (char_length(trim(alt_text)) >= 3),
  caption TEXT NOT NULL CHECK (char_length(trim(caption)) >= 3),
  category TEXT NOT NULL CHECK (char_length(trim(category)) >= 2),
  width INTEGER NOT NULL DEFAULT 1200,
  height INTEGER NOT NULL DEFAULT 800,
  is_profile_featured BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Newsletter Subscribers
CREATE TABLE IF NOT EXISTS public.newsletter_subscribers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL DEFAULT '',
  source TEXT NOT NULL DEFAULT 'portfolio',
  subscribed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Lightweight Visitor Geolocation & Device Analytics
CREATE TABLE IF NOT EXISTS public.visitor_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  path TEXT NOT NULL,
  country TEXT NOT NULL DEFAULT 'Unknown',
  city TEXT NOT NULL DEFAULT 'Unknown',
  region TEXT NOT NULL DEFAULT '',
  device_type TEXT NOT NULL DEFAULT 'desktop',
  browser TEXT NOT NULL DEFAULT 'Unknown',
  os TEXT NOT NULL DEFAULT 'Unknown',
  referrer TEXT NOT NULL DEFAULT 'Direct',
  ip_hash TEXT NOT NULL DEFAULT '',
  visited_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Dynamic Social Links (Hero, Footer, CLI & Schema.org sameAs)
CREATE TABLE IF NOT EXISTS public.social_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  platform TEXT NOT NULL,
  handle TEXT NOT NULL DEFAULT '',
  url TEXT NOT NULL,
  icon_name TEXT NOT NULL DEFAULT 'Globe',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Direct Contact Message Inbox
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL,
  traffic_source TEXT NOT NULL DEFAULT 'Direct',
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.contact_messages ADD COLUMN IF NOT EXISTS traffic_source TEXT DEFAULT 'Direct';

-- 10. Categorized Skills & Tech Stack Matrix
CREATE TABLE IF NOT EXISTS public.skill_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_key TEXT NOT NULL UNIQUE,
  category_name TEXT NOT NULL,
  skills JSONB NOT NULL DEFAULT '[]'::jsonb,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. Credentials, Education & Leadership
CREATE TABLE IF NOT EXISTS public.credentials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kind TEXT NOT NULL DEFAULT 'education' CHECK (kind IN ('education', 'certification', 'leadership')),
  title TEXT NOT NULL,
  organization TEXT NOT NULL,
  period TEXT NOT NULL DEFAULT '',
  highlight TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. Role-Based Admin Access Control & Team Management
CREATE TABLE IF NOT EXISTS public.admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL DEFAULT 'editor' CHECK (role IN ('root', 'admin', 'editor')),
  added_by TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_visitor_logs_visited_at ON public.visitor_logs (visited_at DESC);
CREATE INDEX IF NOT EXISTS idx_visitor_logs_country ON public.visitor_logs (country);
CREATE INDEX IF NOT EXISTS idx_gallery_images_category ON public.gallery_images (category);
CREATE INDEX IF NOT EXISTS idx_cms_sections_key ON public.cms_sections (section_key);
CREATE INDEX IF NOT EXISTS idx_social_links_order ON public.social_links (display_order ASC);
CREATE INDEX IF NOT EXISTS idx_contact_messages_created_at ON public.contact_messages (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_skill_categories_order ON public.skill_categories (sort_order ASC);
CREATE INDEX IF NOT EXISTS idx_credentials_order ON public.credentials (sort_order ASC);

-- ============================================================================
-- Updated-At Trigger
-- ============================================================================
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_site_settings_updated_at ON public.site_settings;
CREATE TRIGGER trg_site_settings_updated_at BEFORE UPDATE ON public.site_settings
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_cms_sections_updated_at ON public.cms_sections;
CREATE TRIGGER trg_cms_sections_updated_at BEFORE UPDATE ON public.cms_sections
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_pipeline_nodes_updated_at ON public.pipeline_nodes;
CREATE TRIGGER trg_pipeline_nodes_updated_at BEFORE UPDATE ON public.pipeline_nodes
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_projects_updated_at ON public.projects;
CREATE TRIGGER trg_projects_updated_at BEFORE UPDATE ON public.projects
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_gallery_images_updated_at ON public.gallery_images;
CREATE TRIGGER trg_gallery_images_updated_at BEFORE UPDATE ON public.gallery_images
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_skill_categories_updated_at ON public.skill_categories;
CREATE TRIGGER trg_skill_categories_updated_at BEFORE UPDATE ON public.skill_categories
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_credentials_updated_at ON public.credentials;
CREATE TRIGGER trg_credentials_updated_at BEFORE UPDATE ON public.credentials
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Immutable Root Admin Protection (alnooristiak@gmail.com)
CREATE OR REPLACE FUNCTION public.protect_root_admin()
RETURNS TRIGGER AS $$
BEGIN
  IF LOWER(OLD.email) = 'alnooristiak@gmail.com' THEN
    IF TG_OP = 'DELETE' THEN
      RAISE EXCEPTION 'Root owner alnooristiak@gmail.com cannot be deleted.';
    END IF;
    IF LOWER(NEW.email) <> 'alnooristiak@gmail.com' OR NEW.role <> 'root' THEN
      RAISE EXCEPTION 'Root owner alnooristiak@gmail.com email and role are immutable.';
    END IF;
  END IF;
  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_protect_root_admin ON public.admin_users;
CREATE TRIGGER trg_protect_root_admin
BEFORE UPDATE OR DELETE ON public.admin_users
FOR EACH ROW EXECUTE FUNCTION public.protect_root_admin();

-- Security Definer Helper to Avoid Recursive RLS on admin_users
CREATE OR REPLACE FUNCTION public.current_admin_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT CASE
    WHEN LOWER(COALESCE(auth.jwt() ->> 'email', '')) = 'alnooristiak@gmail.com' THEN 'root'
    ELSE (
      SELECT role FROM public.admin_users
      WHERE LOWER(email) = LOWER(COALESCE(auth.jwt() ->> 'email', ''))
      LIMIT 1
    )
  END;
$$;

-- ============================================================================
-- Row Level Security (RLS)
-- ============================================================================
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cms_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pipeline_nodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.visitor_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skill_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.credentials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- Public Read Policies for Portfolio Content
CREATE POLICY "Public read site_settings" ON public.site_settings FOR SELECT USING (true);
CREATE POLICY "Public read cms_sections" ON public.cms_sections FOR SELECT USING (true);
CREATE POLICY "Public read pipeline_nodes" ON public.pipeline_nodes FOR SELECT USING (true);
CREATE POLICY "Public read projects" ON public.projects FOR SELECT USING (true);
CREATE POLICY "Public read gallery_images" ON public.gallery_images FOR SELECT USING (true);
CREATE POLICY "Public read social_links" ON public.social_links FOR SELECT USING (true);
CREATE POLICY "Public read skill_categories" ON public.skill_categories FOR SELECT USING (true);
CREATE POLICY "Public read credentials" ON public.credentials FOR SELECT USING (true);

-- Authenticated Admin Full Access on Portfolio Tables
CREATE POLICY "Admin write site_settings" ON public.site_settings FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin write cms_sections" ON public.cms_sections FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin write pipeline_nodes" ON public.pipeline_nodes FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin write projects" ON public.projects FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin write gallery_images" ON public.gallery_images FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin write social_links" ON public.social_links FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin write skill_categories" ON public.skill_categories FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin write credentials" ON public.credentials FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Contact Messages: Public insert, Admin read/update/delete
CREATE POLICY "Public insert contact_messages" ON public.contact_messages FOR INSERT WITH CHECK (true);
CREATE POLICY "Admin read contact_messages" ON public.contact_messages FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin update contact_messages" ON public.contact_messages FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin delete contact_messages" ON public.contact_messages FOR DELETE TO authenticated USING (true);

-- Admin Users RBAC Policies
CREATE POLICY "Active admins read admin_users"
ON public.admin_users FOR SELECT TO authenticated
USING (public.current_admin_role() IN ('root', 'admin', 'editor'));

CREATE POLICY "Root and admins insert non-root admin_users"
ON public.admin_users FOR INSERT TO authenticated
WITH CHECK (
  public.current_admin_role() IN ('root', 'admin')
  AND LOWER(email) <> 'alnooristiak@gmail.com'
  AND (role = 'editor' OR public.current_admin_role() = 'root')
);

CREATE POLICY "Root and admins update non-root admin_users"
ON public.admin_users FOR UPDATE TO authenticated
USING (
  LOWER(email) <> 'alnooristiak@gmail.com'
  AND (
    public.current_admin_role() = 'root'
    OR (public.current_admin_role() = 'admin' AND role = 'editor')
  )
)
WITH CHECK (
  LOWER(email) <> 'alnooristiak@gmail.com'
  AND (
    public.current_admin_role() = 'root'
    OR (public.current_admin_role() = 'admin' AND role = 'editor')
  )
);

CREATE POLICY "Root and admins delete non-root admin_users"
ON public.admin_users FOR DELETE TO authenticated
USING (
  LOWER(email) <> 'alnooristiak@gmail.com'
  AND (
    public.current_admin_role() = 'root'
    OR (public.current_admin_role() = 'admin' AND role = 'editor')
  )
);

-- Newsletter: Public insert, Admin read/delete
CREATE POLICY "Public insert newsletter_subscribers" ON public.newsletter_subscribers FOR INSERT WITH CHECK (true);
CREATE POLICY "Admin read newsletter_subscribers" ON public.newsletter_subscribers FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin delete newsletter_subscribers" ON public.newsletter_subscribers FOR DELETE TO authenticated USING (true);

-- Visitor Logs: Public/Edge insert (via anon or service role), Admin read
CREATE POLICY "Public insert visitor_logs" ON public.visitor_logs FOR INSERT WITH CHECK (true);
CREATE POLICY "Admin read visitor_logs" ON public.visitor_logs FOR SELECT TO authenticated USING (true);

-- ============================================================================
-- Supabase Storage Bucket for Portfolio Media
-- ============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('portfolio-media', 'portfolio-media', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public view portfolio-media"
ON storage.objects FOR SELECT
USING (bucket_id = 'portfolio-media');

CREATE POLICY "Authenticated upload portfolio-media"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'portfolio-media');

CREATE POLICY "Authenticated update portfolio-media"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'portfolio-media');

CREATE POLICY "Authenticated delete portfolio-media"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'portfolio-media');

-- ============================================================================
-- Seed Data
-- ============================================================================
INSERT INTO public.site_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.cms_sections (section_key, title, content_html, sort_order) VALUES
(
  'hero_bio',
  'Control Plane Overview',
  '<p>I am <strong>Al Noor Istiak</strong>, an <mark>Azure Big Data, Cloud, DevOps &amp; MLOps Engineer</mark> specializing in resilient Lakehouse architectures, Terraform-automated cloud infrastructure, and production ML serving pipelines.</p>',
  1
),
(
  'about_narrative',
  'Engineering Telemetry & Architecture Philosophy',
  '<p>My work bridges <u>distributed data engineering</u> and <u>cloud-native platform automation</u>. From orchestrating <strong>Azure Data Factory</strong> and <strong>Databricks Delta Lake</strong> jobs to enforcing GitOps via <strong>Azure DevOps</strong>, <strong>GitHub Actions</strong>, and <strong>Kubernetes (AKS)</strong>, every system is built with observability, cost-efficiency, and <em>zero-downtime</em> SLAs in mind.</p>',
  2
),
(
  'pipeline_summary',
  'Medallion Lakehouse & MLOps Topology',
  '<p>Click any node in the live topology below to inspect throughput SLAs, Azure resource configurations, and production PySpark / Terraform / MLflow snippets.</p>',
  3
),
(
  'contact_note',
  'Deploy Collaboration Channel',
  '<p>Open for <strong>Cloud Architecture Consulting</strong>, <strong>Big Data Platform Modernization</strong>, and <strong>MLOps Advisory</strong>. Subscribe to receive engineering write-ups or reach out directly.</p>',
  4
)
ON CONFLICT (section_key) DO NOTHING;

INSERT INTO public.pipeline_nodes (id, label, service_name, category, position_x, position_y, description_html, metrics, code_snippet, code_language, sort_order) VALUES
(
  'ingestion',
  'Data Ingestion',
  'Azure Event Hubs & Kafka',
  'Streaming & CDC',
  40,
  120,
  '<p>High-throughput telemetry &amp; CDC ingestion layer capturing IoT, transactional SQL, and application event streams with schema registry validation.</p>',
  '[{"label":"Throughput","value":"1.4M events/min","status":"healthy"},{"label":"P99 Latency","value":"42 ms","status":"healthy"},{"label":"Partitions","value":"32","status":"info"}]'::jsonb,
  E'from azure.eventhub import EventHubProducerClient, EventData\n\nproducer = EventHubProducerClient.from_connection_string(\n    conn_str=EVENTHUB_CONN, eventhub_name="telemetry-stream"\n)\nwith producer:\n    batch = producer.create_batch()\n    batch.add(EventData(\x27{"node":"aks-prod-01","cpu":0.42}\x27))\n    producer.send_batch(batch)',
  'python',
  1
),
(
  'adf',
  'Azure Data Factory',
  'ADF Orchestration & IR',
  'Control & ETL',
  290,
  120,
  '<p>Metadata-driven ELT pipelines with Self-Hosted Integration Runtimes, dynamic parameterization, and automated retry policies.</p>',
  '[{"label":"Daily Pipelines","value":"480+ runs","status":"healthy"},{"label":"Success SLA","value":"99.94%","status":"healthy"},{"label":"Avg Trigger","value":"1.2 s","status":"info"}]'::jsonb,
  E'{\n  "name": "pl_ingest_bronze_delta",\n  "properties": {\n    "activities": [{\n      "name": "CopyToADLS_Gen2",\n      "type": "Copy",\n      "policy": { "retry": 3, "timeout": "0.01:00:00" }\n    }]\n  }\n}',
  'json',
  2
),
(
  'adls',
  'ADLS Gen2 Lakehouse',
  'Azure Data Lake Storage Gen2',
  'Medallion Storage',
  540,
  120,
  '<p>Hierarchical namespace storage organized into <strong>Bronze / Silver / Gold</strong> Delta Lake zones with Z-Order clustering and lifecycle tiering.</p>',
  '[{"label":"Managed Data","value":"185 TB","status":"info"},{"label":"Compression","value":"4.8x ZSTD","status":"healthy"},{"label":"Redundancy","value":"ZRS","status":"healthy"}]'::jsonb,
  E'resource "azurerm_storage_data_lake_gen2_filesystem" "lakehouse" {\n  name               = "medallion-gold"\n  storage_account_id = azurerm_storage_account.adls.id\n  properties = {\n    tier = "hot-analytical"\n  }\n}',
  'hcl',
  3
),
(
  'databricks',
  'Azure Databricks',
  'Spark + Unity Catalog',
  'Distributed Compute',
  790,
  120,
  '<p>Photon-accelerated PySpark transformations, Delta Live Tables (DLT), and fine-grained governance via Unity Catalog.</p>',
  '[{"label":"Cluster Efficiency","value":"91.8%","status":"healthy"},{"label":"Batch Window","value":"11m 20s","status":"healthy"},{"label":"Photon Speedup","value":"3.6x","status":"info"}]'::jsonb,
  E'import dlt\nfrom pyspark.sql import functions as F\n\n@dlt.table(comment="Cleaned Silver Telemetry")\n@dlt.expect_or_drop("valid_timestamp", "event_ts IS NOT NULL")\ndef silver_telemetry():\n    return dlt.read_stream("bronze_telemetry").withColumn("day", F.to_date("event_ts"))',
  'python',
  4
),
(
  'mlops',
  'MLOps & AKS Serving',
  'Azure ML + MLflow + AKS',
  'Model Lifecycle',
  1040,
  120,
  '<p>Automated feature store hydration, MLflow experiment tracking, drift detection, and canary model deployment onto Azure Kubernetes Service.</p>',
  '[{"label":"Inference P95","value":"18 ms","status":"healthy"},{"label":"Model Drift","value":"0.012 PSI","status":"healthy"},{"label":"Canary Rollout","value":"Blue/Green","status":"info"}]'::jsonb,
  E'mlflow.set_tracking_uri("databricks")\nwith mlflow.start_run(run_name="churn-lgbm-prod"):\n    mlflow.log_metric("roc_auc", 0.948)\n    mlflow.lightgbm.log_model(model, "model", registered_model_name="prod.churn_v3")',
  'python',
  5
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.projects (slug, title, summary_html, architecture_stack, metrics_badge, repo_url, live_url, cover_image_url, images, featured, sort_order) VALUES
(
  'azure-medallion-lakehouse-terraform',
  'Enterprise Azure Medallion Lakehouse via Terraform',
  '<p>Automated provisioning of <strong>ADLS Gen2</strong>, <strong>Azure Data Factory</strong>, and <strong>Databricks Unity Catalog</strong> across dev/stage/prod with Private Endpoints and Key Vault RBAC.</p>',
  ARRAY['Azure', 'Terraform', 'Databricks', 'ADLS Gen2', 'ADF', 'Delta Lake'],
  '62% Faster Provisioning',
  'https://github.com/al-noor-istiak',
  '',
  '/images/lab-lakehouse-blueprint.svg',
  '[{"url":"/images/lab-lakehouse-blueprint.svg","alt":"Azure Medallion Lakehouse Architecture Diagram"},{"url":"/images/lab-grafana-cluster.svg","alt":"Lakehouse Cluster Observability Metrics"}]'::jsonb,
  TRUE,
  1
),
(
  'aks-mlops-canary-platform',
  'Zero-Downtime MLOps Inference Platform on AKS',
  '<p>End-to-end <strong>MLflow</strong> + <strong>Azure ML</strong> + <strong>ArgoCD</strong> pipeline with Prometheus/Grafana drift dashboards and automated canary traffic shifting.</p>',
  ARRAY['AKS', 'MLflow', 'Prometheus', 'Grafana', 'ArgoCD', 'Python'],
  '99.98% Inference SLA',
  'https://github.com/al-noor-istiak',
  '',
  '/images/lab-grafana-cluster.svg',
  '[{"url":"/images/lab-grafana-cluster.svg","alt":"AKS MLOps Grafana Telemetry Dashboard"},{"url":"/images/lab-lakehouse-blueprint.svg","alt":"MLOps Feature Store Pipeline Topology"}]'::jsonb,
  TRUE,
  2
),
(
  'realtime-kafka-eventhubs-cdc',
  'Real-Time Event Hubs Streaming & Anomaly Engine',
  '<p>Sub-second streaming ingestion from distributed transactional databases into <strong>Delta Live Tables</strong> with automated schema evolution and alerting.</p>',
  ARRAY['Event Hubs', 'PySpark', 'Delta Live Tables', 'Kafka', 'Azure Monitor'],
  '1.4M Events/Min',
  'https://github.com/al-noor-istiak',
  '',
  '/images/lab-lakehouse-blueprint.svg',
  '[{"url":"/images/lab-lakehouse-blueprint.svg","alt":"Event Hubs Streaming Delta Live Tables Flow"},{"url":"/images/lab-grafana-cluster.svg","alt":"Streaming Latency Monitoring Dashboard"}]'::jsonb,
  TRUE,
  3
)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.social_links (platform, handle, url, icon_name, is_active, display_order)
SELECT v.platform, v.handle, v.url, v.icon_name, v.is_active, v.display_order
FROM (VALUES
  ('LinkedIn', 'in/al-noor-istiak', 'https://www.linkedin.com/in/al-noor-istiak', 'Linkedin', TRUE, 1),
  ('GitHub', '@al-noor-istiak', 'https://github.com/al-noor-istiak', 'Github', TRUE, 2),
  ('Figma', '@alnooristiak', 'https://www.figma.com/@alnooristiak', 'Figma', TRUE, 3),
  ('X', '@alnooristiak', 'https://x.com/alnooristiak', 'Twitter', TRUE, 4),
  ('Instagram', '@alnooristiak', 'https://www.instagram.com/alnooristiak', 'Instagram', TRUE, 5),
  ('Facebook', 'alnooristiak', 'https://www.facebook.com/alnooristiak', 'Facebook', TRUE, 6)
) AS v(platform, handle, url, icon_name, is_active, display_order)
WHERE NOT EXISTS (SELECT 1 FROM public.social_links);

INSERT INTO public.skill_categories (category_key, category_name, skills, sort_order) VALUES
(
  'data-engineering-cloud',
  'Data Engineering & Cloud',
  '[{"name":"Azure Data Factory (ADF)","tag":"Core"},{"name":"ADLS Gen2","tag":"Lakehouse"},{"name":"Azure Databricks","tag":"Spark"},{"name":"Delta Lake","tag":"ACID"},{"name":"Unity Catalog","tag":"Governance"},{"name":"Medallion Architecture (Bronze/Silver/Gold)","tag":"Pattern"},{"name":"ETL/ELT Pipelines","tag":"Orchestration"}]'::jsonb,
  1
),
(
  'programming-databases',
  'Programming & Databases',
  '[{"name":"Python","tag":"Core"},{"name":"PySpark","tag":"Distributed"},{"name":"SQL","tag":"Core"},{"name":"Spark SQL","tag":"Analytics"},{"name":"Azure SQL Database","tag":"RDBMS"},{"name":"Data Modeling","tag":"Schema"},{"name":"Schema Validation","tag":"Quality"}]'::jsonb,
  2
),
(
  'devops-os-vcs',
  'DevOps, OS & Version Control',
  '[{"name":"Linux","tag":"OS"},{"name":"Git","tag":"VCS"},{"name":"GitHub","tag":"Platform"},{"name":"GitHub Actions (CI/CD)","tag":"Automation"},{"name":"Docker","tag":"Containers"},{"name":"Terraform","tag":"IaC"}]'::jsonb,
  3
),
(
  'automation-operations',
  'Automation & Operations',
  '[{"name":"Google Apps Script","tag":"Scripting"},{"name":"Google Sheets & Forms Automation","tag":"Workflows"},{"name":"Microsoft 365","tag":"Enterprise"},{"name":"SOP & Compliance Reporting","tag":"Operations"}]'::jsonb,
  4
)
ON CONFLICT (category_key) DO NOTHING;

INSERT INTO public.credentials (kind, title, organization, period, highlight, sort_order)
SELECT v.kind, v.title, v.organization, v.period, v.highlight, v.sort_order
FROM (VALUES
  ('education', 'B.Sc. in Computer Science & Engineering (CSE)', 'Northern University Bangladesh (NUB), Dhaka', 'Ongoing · Expected May 2027', 'Undergraduate', 1),
  ('education', 'Diploma in Engineering in Computer Technology', 'National Polytechnic College, Chattogram', '2019–2023', 'CGPA: 3.67/4.00', 2),
  ('education', 'Secondary School Certificate (SSC) — Science', 'C. C. C. High School, Chattogram', '2018', 'Science', 3),
  ('certification', 'Strategic HR: Mastering Talent Management', 'LEAD Academy', '2026', 'Certification', 4),
  ('leadership', 'Class Representative (CR), Dept. of CSE', 'Northern University Bangladesh', 'Jan 2026 – Present', 'Leadership', 5)
) AS v(kind, title, organization, period, highlight, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM public.credentials);

-- Seed Immutable Root Owner
INSERT INTO public.admin_users (email, role, added_by)
VALUES ('alnooristiak@gmail.com', 'root', 'system')
ON CONFLICT (email) DO UPDATE SET role = 'root';

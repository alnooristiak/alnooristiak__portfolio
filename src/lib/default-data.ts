import type {
  CmsSection,
  CredentialRecord,
  GalleryImage,
  PipelineNodeRecord,
  ProjectRecord,
  SiteSettings,
  SkillCategoryRecord,
  SocialLinkRecord,
} from "@/types/database";

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  id: 1,
  full_name: "Al Noor Istiak",
  role_title: "Azure Big Data, Cloud, DevOps & MLOps Engineer",
  tagline:
    "Architecting petabyte-scale lakehouses, zero-downtime Kubernetes control planes, and automated MLOps pipelines on Microsoft Azure.",
  email: "contact@alnooristiak.dev",
  location: "Dhaka, Bangladesh · Remote Worldwide",
  profile_image_url: "/images/al-noor-istiak-avatar.svg",
  profile_image_alt:
    "Al Noor Istiak — Azure Big Data, Cloud, DevOps, and MLOps Engineer",
  social_links: {
    linkedin: "https://www.linkedin.com/in/al-noor-istiak",
    github: "https://github.com/al-noor-istiak",
    figma: "https://www.figma.com/@alnooristiak",
    facebook: "https://www.facebook.com/alnooristiak",
    instagram: "https://www.instagram.com/alnooristiak",
    x: "https://x.com/alnooristiak",
  },
  theme_config: {
    primaryColor: "#0078D4",
    accentColor: "#10B981",
    backgroundColor: "#090D16",
    surfaceColor: "#111827",
    defaultMode: "dark",
    sansFont: "Inter",
    monoFont: "JetBrains Mono",
  },
  require_2fa: false,
  resume_url: "",
  resume_label: "Download Resume (PDF)",
  show_resume: true,
  gallery_mode: "bento_pure",
};

export const DEFAULT_CMS_SECTIONS: CmsSection[] = [
  {
    id: "default-hero-bio",
    section_key: "hero_bio",
    title: "Control Plane Overview",
    content_html:
      "<p>I am <strong>Al Noor Istiak</strong>, an <mark>Azure Big Data, Cloud, DevOps &amp; MLOps Engineer</mark> specializing in resilient Medallion Lakehouse architectures, Terraform-automated cloud infrastructure, and production ML serving pipelines.</p>",
    sort_order: 1,
  },
  {
    id: "default-about-narrative",
    section_key: "about_narrative",
    title: "Engineering Telemetry & Architecture Philosophy",
    content_html:
      "<p>My work bridges <u>distributed data engineering</u> and <u>cloud-native platform automation</u>. From orchestrating <strong>Azure Data Factory</strong> and <strong>Databricks Delta Lake</strong> jobs to enforcing GitOps via <strong>Azure DevOps</strong>, <strong>GitHub Actions</strong>, and <strong>Kubernetes (AKS)</strong>, every system is engineered with observability, cost-governance, and <em>zero-downtime</em> SLAs in mind.</p>",
    sort_order: 2,
  },
  {
    id: "default-pipeline-summary",
    section_key: "pipeline_summary",
    title: "Medallion Lakehouse & MLOps Topology",
    content_html:
      "<p>Select any stage in the interactive Azure pipeline topology below to inspect service telemetry, latency SLAs, and production PySpark / Terraform / MLflow snippets.</p>",
    sort_order: 3,
  },
  {
    id: "default-contact-note",
    section_key: "contact_note",
    title: "Deploy Collaboration Channel",
    content_html:
      "<p>Available for <strong>Azure Cloud Architecture Consulting</strong>, <strong>Big Data Lakehouse Modernization</strong>, and <strong>MLOps Platform Engineering</strong>. Subscribe to receive architecture deep-dives or initiate a direct channel.</p>",
    sort_order: 4,
  },
];

export const DEFAULT_PIPELINE_NODES: PipelineNodeRecord[] = [
  {
    id: "ingestion",
    label: "Data Ingestion",
    service_name: "Azure Event Hubs & Kafka",
    category: "Streaming & CDC",
    position_x: 30,
    position_y: 110,
    description_html:
      "<p>High-throughput telemetry &amp; CDC ingestion layer capturing IoT, transactional SQL, and application event streams with Avro schema validation.</p>",
    metrics: [
      { label: "Throughput", value: "1.4M events/min", status: "healthy" },
      { label: "P99 Latency", value: "42 ms", status: "healthy" },
      { label: "Partitions", value: "32", status: "info" },
    ],
    code_snippet: `from azure.eventhub import EventHubProducerClient, EventData

producer = EventHubProducerClient.from_connection_string(
    conn_str=EVENTHUB_CONN, eventhub_name="telemetry-stream"
)
with producer:
    batch = producer.create_batch()
    batch.add(EventData('{"cluster":"aks-prod-01","cpu":0.42}'))
    producer.send_batch(batch)`,
    code_language: "python",
    sort_order: 1,
  },
  {
    id: "adf",
    label: "Azure Data Factory",
    service_name: "ADF Orchestration & IR",
    category: "Control & ELT",
    position_x: 280,
    position_y: 110,
    description_html:
      "<p>Metadata-driven ELT pipelines powered by Self-Hosted Integration Runtimes, dynamic parameterization, and automated retry policies.</p>",
    metrics: [
      { label: "Daily Pipelines", value: "480+ runs", status: "healthy" },
      { label: "Success SLA", value: "99.94%", status: "healthy" },
      { label: "Avg Trigger", value: "1.2 s", status: "info" },
    ],
    code_snippet: `{
  "name": "pl_ingest_bronze_delta",
  "properties": {
    "activities": [{
      "name": "CopyToADLS_Gen2",
      "type": "Copy",
      "policy": { "retry": 3, "timeout": "0.01:00:00" }
    }]
  }
}`,
    code_language: "json",
    sort_order: 2,
  },
  {
    id: "adls",
    label: "ADLS Gen2 Lakehouse",
    service_name: "Azure Data Lake Storage Gen2",
    category: "Medallion Storage",
    position_x: 530,
    position_y: 110,
    description_html:
      "<p>Hierarchical namespace storage partitioned across <strong>Bronze / Silver / Gold</strong> Delta Lake zones with Z-Order clustering and lifecycle tiering.</p>",
    metrics: [
      { label: "Managed Data", value: "185 TB", status: "info" },
      { label: "Compression", value: "4.8x ZSTD", status: "healthy" },
      { label: "Redundancy", value: "ZRS", status: "healthy" },
    ],
    code_snippet: `resource "azurerm_storage_data_lake_gen2_filesystem" "lakehouse" {
  name               = "medallion-gold"
  storage_account_id = azurerm_storage_account.adls.id
  properties = {
    tier = "hot-analytical"
  }
}`,
    code_language: "hcl",
    sort_order: 3,
  },
  {
    id: "databricks",
    label: "Azure Databricks",
    service_name: "Spark + Unity Catalog",
    category: "Distributed Compute",
    position_x: 780,
    position_y: 110,
    description_html:
      "<p>Photon-accelerated PySpark transformations, Delta Live Tables (DLT), and fine-grained RBAC governance via Unity Catalog.</p>",
    metrics: [
      { label: "Cluster Efficiency", value: "91.8%", status: "healthy" },
      { label: "Batch Window", value: "11m 20s", status: "healthy" },
      { label: "Photon Speedup", value: "3.6x", status: "info" },
    ],
    code_snippet: `import dlt
from pyspark.sql import functions as F

@dlt.table(comment="Cleaned Silver Telemetry")
@dlt.expect_or_drop("valid_timestamp", "event_ts IS NOT NULL")
def silver_telemetry():
    return dlt.read_stream("bronze_telemetry").withColumn("day", F.to_date("event_ts"))`,
    code_language: "python",
    sort_order: 4,
  },
  {
    id: "mlops",
    label: "MLOps & AKS Serving",
    service_name: "Azure ML + MLflow + AKS",
    category: "Model Lifecycle",
    position_x: 1030,
    position_y: 110,
    description_html:
      "<p>Automated feature store hydration, MLflow experiment tracking, drift detection, and blue/green canary inference on Azure Kubernetes Service.</p>",
    metrics: [
      { label: "Inference P95", value: "18 ms", status: "healthy" },
      { label: "Model Drift", value: "0.012 PSI", status: "healthy" },
      { label: "Rollout", value: "Canary 10%", status: "info" },
    ],
    code_snippet: `mlflow.set_tracking_uri("databricks")
with mlflow.start_run(run_name="churn-lgbm-prod"):
    mlflow.log_metric("roc_auc", 0.948)
    mlflow.lightgbm.log_model(model, "model", registered_model_name="prod.churn_v3")`,
    code_language: "python",
    sort_order: 5,
  },
];

export const DEFAULT_PROJECTS: ProjectRecord[] = [
  {
    id: "proj-1",
    slug: "azure-medallion-lakehouse-terraform",
    title: "Enterprise Azure Medallion Lakehouse via Terraform",
    summary_html:
      "<p>Automated provisioning of <strong>ADLS Gen2</strong>, <strong>Azure Data Factory</strong>, and <strong>Databricks Unity Catalog</strong> across dev/stage/prod with Private Endpoints and Key Vault RBAC.</p>",
    architecture_stack: ["Azure", "Terraform", "Databricks", "ADLS Gen2", "ADF", "Delta Lake"],
    metrics_badge: "62% Faster Provisioning",
    repo_url: "https://github.com/al-noor-istiak",
    live_url: "",
    cover_image_url: "/images/lab-lakehouse-blueprint.svg",
    images: [
      {
        url: "/images/lab-lakehouse-blueprint.svg",
        alt: "Azure Medallion Lakehouse Architecture Diagram",
      },
      {
        url: "/images/lab-grafana-cluster.svg",
        alt: "Lakehouse Cluster Observability Metrics",
      },
    ],
    featured: true,
    sort_order: 1,
  },
  {
    id: "proj-2",
    slug: "aks-mlops-canary-platform",
    title: "Zero-Downtime MLOps Inference Platform on AKS",
    summary_html:
      "<p>End-to-end <strong>MLflow</strong> + <strong>Azure ML</strong> + <strong>ArgoCD</strong> pipeline with Prometheus/Grafana drift dashboards and automated canary traffic shifting.</p>",
    architecture_stack: ["AKS", "MLflow", "Prometheus", "Grafana", "ArgoCD", "Python"],
    metrics_badge: "99.98% Inference SLA",
    repo_url: "https://github.com/al-noor-istiak",
    live_url: "",
    cover_image_url: "/images/lab-grafana-cluster.svg",
    images: [
      {
        url: "/images/lab-grafana-cluster.svg",
        alt: "AKS MLOps Grafana Telemetry Dashboard",
      },
      {
        url: "/images/lab-lakehouse-blueprint.svg",
        alt: "MLOps Feature Store Pipeline Topology",
      },
    ],
    featured: true,
    sort_order: 2,
  },
  {
    id: "proj-3",
    slug: "realtime-kafka-eventhubs-cdc",
    title: "Real-Time Event Hubs Streaming & Anomaly Engine",
    summary_html:
      "<p>Sub-second streaming ingestion from distributed transactional databases into <strong>Delta Live Tables</strong> with automated schema evolution and alerting.</p>",
    architecture_stack: ["Event Hubs", "PySpark", "Delta Live Tables", "Kafka", "Azure Monitor"],
    metrics_badge: "1.4M Events/Min",
    repo_url: "https://github.com/al-noor-istiak",
    live_url: "",
    cover_image_url: "/images/lab-lakehouse-blueprint.svg",
    images: [
      {
        url: "/images/lab-lakehouse-blueprint.svg",
        alt: "Event Hubs Streaming Delta Live Tables Flow",
      },
      {
        url: "/images/lab-grafana-cluster.svg",
        alt: "Streaming Latency Monitoring Dashboard",
      },
    ],
    featured: true,
    sort_order: 3,
  },
];

export const DEFAULT_GALLERY_IMAGES: GalleryImage[] = [
  {
    id: "gal-1",
    slug: "al-noor-istiak-azure-architect-portrait",
    image_url: "/images/al-noor-istiak-avatar.svg",
    storage_path: "",
    provider: "external",
    title: "Al Noor Istiak — Engineering Profile",
    alt_text:
      "Al Noor Istiak, Azure Big Data, Cloud, DevOps, and MLOps Engineer profile badge",
    caption: "Al Noor Istiak — Cloud Control Plane & Lakehouse Architect",
    category: "Profile",
    width: 800,
    height: 800,
    is_profile_featured: true,
    sort_order: 1,
  },
  {
    id: "gal-2",
    slug: "azure-medallion-lakehouse-blueprint",
    image_url: "/images/lab-lakehouse-blueprint.svg",
    storage_path: "",
    provider: "external",
    title: "Medallion Lakehouse Blueprint",
    alt_text:
      "Al Noor Istiak Azure Medallion Lakehouse Architecture Diagram with ADF, ADLS Gen2, and Databricks",
    caption: "Production Bronze-Silver-Gold Lakehouse topology on Azure Databricks",
    category: "Architecture",
    width: 1200,
    height: 750,
    is_profile_featured: false,
    sort_order: 2,
  },
  {
    id: "gal-3",
    slug: "aks-grafana-observability-lab",
    image_url: "/images/lab-grafana-cluster.svg",
    storage_path: "",
    provider: "external",
    title: "AKS & Grafana Telemetry Lab",
    alt_text:
      "Al Noor Istiak Azure Kubernetes Service and Grafana MLOps observability dashboard lab",
    caption: "Prometheus & Grafana cluster telemetry monitoring AKS MLOps inference pods",
    category: "Cloud Labs",
    width: 1200,
    height: 750,
    is_profile_featured: false,
    sort_order: 3,
  },
];

export const DEFAULT_SOCIAL_LINKS: SocialLinkRecord[] = [
  {
    id: "social-linkedin",
    platform: "LinkedIn",
    handle: "in/al-noor-istiak",
    url: "https://www.linkedin.com/in/al-noor-istiak",
    icon_name: "Linkedin",
    is_active: true,
    display_order: 1,
  },
  {
    id: "social-github",
    platform: "GitHub",
    handle: "@al-noor-istiak",
    url: "https://github.com/al-noor-istiak",
    icon_name: "Github",
    is_active: true,
    display_order: 2,
  },
  {
    id: "social-figma",
    platform: "Figma",
    handle: "@alnooristiak",
    url: "https://www.figma.com/@alnooristiak",
    icon_name: "Figma",
    is_active: true,
    display_order: 3,
  },
  {
    id: "social-x",
    platform: "X",
    handle: "@alnooristiak",
    url: "https://x.com/alnooristiak",
    icon_name: "Twitter",
    is_active: true,
    display_order: 4,
  },
  {
    id: "social-instagram",
    platform: "Instagram",
    handle: "@alnooristiak",
    url: "https://www.instagram.com/alnooristiak",
    icon_name: "Instagram",
    is_active: true,
    display_order: 5,
  },
  {
    id: "social-facebook",
    platform: "Facebook",
    handle: "alnooristiak",
    url: "https://www.facebook.com/alnooristiak",
    icon_name: "Facebook",
    is_active: true,
    display_order: 6,
  },
];

export const DEFAULT_SKILL_CATEGORIES: SkillCategoryRecord[] = [
  {
    id: "skill-cat-1",
    category_key: "data-engineering-cloud",
    category_name: "Data Engineering & Cloud",
    skills: [
      { name: "Azure Data Factory (ADF)", tag: "Core" },
      { name: "ADLS Gen2", tag: "Lakehouse" },
      { name: "Azure Databricks", tag: "Spark" },
      { name: "Delta Lake", tag: "ACID" },
      { name: "Unity Catalog", tag: "Governance" },
      { name: "Medallion Architecture (Bronze/Silver/Gold)", tag: "Pattern" },
      { name: "ETL/ELT Pipelines", tag: "Orchestration" },
    ],
    sort_order: 1,
  },
  {
    id: "skill-cat-2",
    category_key: "programming-databases",
    category_name: "Programming & Databases",
    skills: [
      { name: "Python", tag: "Core" },
      { name: "PySpark", tag: "Distributed" },
      { name: "SQL", tag: "Core" },
      { name: "Spark SQL", tag: "Analytics" },
      { name: "Azure SQL Database", tag: "RDBMS" },
      { name: "Data Modeling", tag: "Schema" },
      { name: "Schema Validation", tag: "Quality" },
    ],
    sort_order: 2,
  },
  {
    id: "skill-cat-3",
    category_key: "devops-os-vcs",
    category_name: "DevOps, OS & Version Control",
    skills: [
      { name: "Linux", tag: "OS" },
      { name: "Git", tag: "VCS" },
      { name: "GitHub", tag: "Platform" },
      { name: "GitHub Actions (CI/CD)", tag: "Automation" },
      { name: "Docker", tag: "Containers" },
      { name: "Terraform", tag: "IaC" },
    ],
    sort_order: 3,
  },
  {
    id: "skill-cat-4",
    category_key: "automation-operations",
    category_name: "Automation & Operations",
    skills: [
      { name: "Google Apps Script", tag: "Scripting" },
      { name: "Google Sheets & Forms Automation", tag: "Workflows" },
      { name: "Microsoft 365", tag: "Enterprise" },
      { name: "SOP & Compliance Reporting", tag: "Operations" },
    ],
    sort_order: 4,
  },
];

export const DEFAULT_CREDENTIALS: CredentialRecord[] = [
  {
    id: "cred-1",
    kind: "education",
    title: "B.Sc. in Computer Science & Engineering (CSE)",
    organization: "Northern University Bangladesh (NUB), Dhaka",
    period: "Ongoing · Expected May 2027",
    highlight: "Undergraduate",
    sort_order: 1,
  },
  {
    id: "cred-2",
    kind: "education",
    title: "Diploma in Engineering in Computer Technology",
    organization: "National Polytechnic College, Chattogram",
    period: "2019–2023",
    highlight: "CGPA: 3.67/4.00",
    sort_order: 2,
  },
  {
    id: "cred-3",
    kind: "education",
    title: "Secondary School Certificate (SSC) — Science",
    organization: "C. C. C. High School, Chattogram",
    period: "2018",
    highlight: "Science",
    sort_order: 3,
  },
  {
    id: "cred-4",
    kind: "certification",
    title: "Strategic HR: Mastering Talent Management",
    organization: "LEAD Academy",
    period: "2026",
    highlight: "Certification",
    sort_order: 4,
  },
  {
    id: "cred-5",
    kind: "leadership",
    title: "Class Representative (CR), Dept. of CSE",
    organization: "Northern University Bangladesh",
    period: "Jan 2026 – Present",
    highlight: "Leadership",
    sort_order: 5,
  },
];

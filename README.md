# Al Noor Istiak — Azure Cloud Control Plane & MLOps Portfolio

Production-grade portfolio and CMS built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **React Flow**, **Tiptap**, and **Supabase**, optimized for free-tier hosting on **Vercel**.

## Features Implemented
- **Azure Cloud Control Plane & Grafana Observability UI**: Dark/light theme modes, live cluster telemetry cards, monospace accents, and fast image/bundle optimization.
- **Interactive System Architecture & Data Pipeline (`@xyflow/react`)**: Clickable pipeline nodes (`Data Ingestion`, `Azure Data Factory`, `ADLS Gen2`, `Azure Databricks`, `MLOps & AKS Serving`) with live metrics and copyable PySpark/Terraform/MLflow snippets.
- **CLI / Terminal Mode (`Ctrl+K`)**: Interactive command shell supporting `whoami`, `projects`, `skills`, `pipeline`, `gallery`, `socials`, `theme dark|light`, `clear`, and `exit`.
- **Photo & Lab Gallery**: Masonry grid with semantic `<figure>`/`<figcaption>`, category filters, keyboard-accessible lightbox, and one-click direct SEO image link sharing (`/#image-<slug>`).
- **Technical SEO & Google Image Ranking**: Dynamic Schema.org `Person`, `WebSite`, and `ImageGallery` JSON-LD in `<head>` with `sameAs` links, dynamic `opengraph-image`, Twitter Cards, canonical URLs, `sitemap.ts`, and `robots.ts`.
- **Admin Dashboard (`/admin`)**:
  - Supabase Email/Password Auth, Forgot/Reset Password flow, and toggleable **Two-Factor Authentication (2FA TOTP)**.
  - **Tiptap Rich Text CMS** (Bold, Italic, Underline, Strikethrough, Highlight, Links) for site sections, pipeline nodes, and projects.
  - **Image & Gallery Manager** (Supabase Storage `portfolio-media` or Cloudinary) with mandatory SEO `alt_text`, `caption`, and `category`.
  - **Global Theme & Font Customizer** with live color pickers and `next/font/google` font selectors persisted in Supabase.
  - **Audience & Geolocation Analytics** with newsletter CSV export and non-blocking Vercel Edge geolocation logging via Next.js Middleware.

## Quick Setup
1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Configure Supabase**:
   - Create a free-tier project at [supabase.com](https://supabase.com).
   - Open **SQL Editor** and run `supabase/schema.sql`.
   - Create an admin user in **Authentication → Users**.
3. **Configure Environment Variables**:
   - Copy `.env.example` to `.env.local` and fill in `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. **Run locally / Deploy to Vercel**:
   ```bash
   npm run dev
   ```
   Push to GitHub and import into Vercel (Hobby free tier). Add the environment variables in Vercel Project Settings.

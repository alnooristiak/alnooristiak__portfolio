import { redirect } from "next/navigation";
import { getPortfolioData } from "@/lib/data";
import {
  createServerSupabaseClient,
  isServerSupabaseConfigured,
} from "@/lib/supabase/server";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import type {
  ContactMessage,
  NewsletterSubscriber,
  VisitorLog,
} from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const bundle = await getPortfolioData();
  let userEmail = "";
  let subscribers: NewsletterSubscriber[] = [];
  let contactMessages: ContactMessage[] = [];
  let visitorLogs: VisitorLog[] = [];

  if (isServerSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      redirect("/admin/login");
    }

    userEmail = user.email || "";

    const [subsRes, msgsRes, logsRes] = await Promise.all([
      supabase
        .from("newsletter_subscribers")
        .select("*")
        .order("subscribed_at", { ascending: false }),
      supabase
        .from("contact_messages")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("visitor_logs")
        .select("*")
        .order("visited_at", { ascending: false })
        .limit(150),
    ]);

    subscribers = (subsRes.data as NewsletterSubscriber[]) || [];
    contactMessages = (msgsRes.data as ContactMessage[]) || [];
    visitorLogs = (logsRes.data as VisitorLog[]) || [];
  }

  return (
    <AdminDashboardClient
      userEmail={userEmail}
      supabaseConnected={bundle.supabaseConnected}
      initialSettings={bundle.settings}
      initialSections={bundle.sectionList}
      initialPipelineNodes={bundle.pipelineNodes}
      initialProjects={bundle.projects}
      initialGallery={bundle.galleryImages}
      initialSocialLinks={bundle.socialLinks}
      initialSkillCategories={bundle.skillCategories}
      initialCredentials={bundle.credentials}
      initialSubscribers={subscribers}
      initialContactMessages={contactMessages}
      initialVisitorLogs={visitorLogs}
    />
  );
}

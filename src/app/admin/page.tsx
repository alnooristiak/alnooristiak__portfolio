import { redirect } from "next/navigation";
import { getPortfolioData } from "@/lib/data";
import {
  createServerSupabaseClient,
  isServerSupabaseConfigured,
} from "@/lib/supabase/server";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import { UnauthorizedAdminView } from "@/components/admin/UnauthorizedAdminView";
import type {
  AdminRole,
  AdminUserRecord,
  ContactMessage,
  NewsletterSubscriber,
  VisitorLog,
} from "@/types/database";

export const dynamic = "force-dynamic";

const ROOT_ADMIN_EMAIL = "alnooristiak@gmail.com";

const DEFAULT_ROOT_ADMIN: AdminUserRecord = {
  id: "root-owner-default",
  email: ROOT_ADMIN_EMAIL,
  role: "root",
  added_by: "system",
  created_at: new Date().toISOString(),
};

export default async function AdminPage() {
  const bundle = await getPortfolioData();
  let userEmail = "";
  let currentAdminRole: AdminRole = "root";
  let adminUsers: AdminUserRecord[] = [DEFAULT_ROOT_ADMIN];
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

    userEmail = (user.email || "").trim().toLowerCase();

    // Check role in admin_users (always treat ROOT_ADMIN_EMAIL as root even before table seed)
    const { data: adminsData } = await supabase
      .from("admin_users")
      .select("*")
      .order("created_at", { ascending: true });

    const fetchedAdmins = (adminsData as AdminUserRecord[]) || [];
    const matchedAdmin = fetchedAdmins.find(
      (a) => a.email.trim().toLowerCase() === userEmail
    );

    if (userEmail === ROOT_ADMIN_EMAIL) {
      currentAdminRole = "root";
    } else if (matchedAdmin) {
      currentAdminRole = matchedAdmin.role;
    } else {
      return <UnauthorizedAdminView email={userEmail || "unknown"} />;
    }

    const hasRootInList = fetchedAdmins.some(
      (a) => a.email.trim().toLowerCase() === ROOT_ADMIN_EMAIL
    );
    adminUsers = hasRootInList
      ? fetchedAdmins
      : [DEFAULT_ROOT_ADMIN, ...fetchedAdmins];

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
      currentAdminRole={currentAdminRole}
      supabaseConnected={bundle.supabaseConnected}
      initialSettings={bundle.settings}
      initialSections={bundle.sectionList}
      initialPipelineNodes={bundle.pipelineNodes}
      initialProjects={bundle.projects}
      initialGallery={bundle.galleryImages}
      initialSocialLinks={bundle.socialLinks}
      initialSkillCategories={bundle.skillCategories}
      initialCredentials={bundle.credentials}
      initialAdminUsers={adminUsers}
      initialSubscribers={subscribers}
      initialContactMessages={contactMessages}
      initialVisitorLogs={visitorLogs}
    />
  );
}

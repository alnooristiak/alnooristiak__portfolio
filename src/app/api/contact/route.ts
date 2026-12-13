import { NextResponse } from "next/server";
import {
  createServerSupabaseClient,
  isServerSupabaseConfigured,
} from "@/lib/supabase/server";
import { classifyTrafficSource } from "@/lib/traffic-source";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body?.name || "").trim().slice(0, 120);
    const email = String(body?.email || "").trim().toLowerCase();
    const subject = String(body?.subject || "").trim().slice(0, 180);
    const message = String(body?.message || "").trim().slice(0, 4000);
    const rawTrafficSource = String(body?.traffic_source || "").trim();
    const traffic_source = rawTrafficSource
      ? classifyTrafficSource(rawTrafficSource, "")
      : classifyTrafficSource(request.headers.get("referer") || "", "");

    if (name.length < 2) {
      return NextResponse.json(
        { error: "Please enter your name (at least 2 characters)." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    if (message.length < 5) {
      return NextResponse.json(
        { error: "Please write a message (at least 5 characters)." },
        { status: 400 }
      );
    }

    if (!isServerSupabaseConfigured()) {
      return NextResponse.json(
        {
          error:
            "Supabase is not configured yet. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
        },
        { status: 503 }
      );
    }

    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.from("contact_messages").insert({
      name,
      email,
      subject: subject || "Portfolio Direct Inquiry",
      message,
      traffic_source,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({
      message:
        "Message transmitted to Al Noor Istiak's Admin Inbox. Expect a reply soon!",
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}

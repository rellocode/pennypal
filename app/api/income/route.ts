import { NextRequest, NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";

const DEMO_USER_ID = "demo-user";

export async function POST(req: NextRequest) {
  try {
    const supabase = await createServerSupabase();
    const body = await req.json();

    const amount = Number(body.amount);
    const date = String(body.date || new Date().toISOString().slice(0, 10));
    const description = String(body.description || "");

    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
    }

    const { data, error } = await supabase
      .from("income")
      .insert([{ user_id: DEMO_USER_ID, amount, date, description }])
      .select()
      .single();

    if (error) {
      console.error("income POST error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true, income: data });
  } catch (e: any) {
    console.error("income POST crash:", e);
    return NextResponse.json({ error: e?.message || "Server error" }, { status: 500 });
  }
}

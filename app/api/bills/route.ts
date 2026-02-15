import { NextRequest, NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";

const DEMO_USER_ID = "demo-user";

export async function POST(req: NextRequest) {
  try {
    const supabase = await createServerSupabase();
    const body = await req.json();

    const name = String(body.name || "Bill");
    const amount = Number(body.amount);
    const due_date = String(body.due_date || new Date().toISOString().slice(0, 10));

    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
    }

    const { data, error } = await supabase
      .from("bills")
      .insert([{ user_id: DEMO_USER_ID, name, amount, due_date }])
      .select()
      .single();

    if (error) {
      console.error("bills POST error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true, bill: data });
  } catch (e: any) {
    console.error("bills POST crash:", e);
    return NextResponse.json({ error: e?.message || "Server error" }, { status: 500 });
  }
}

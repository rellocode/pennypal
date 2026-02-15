import { NextRequest, NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";

const DEMO_USER_ID = "demo-user";

export async function POST(req: NextRequest) {
  try {
    const supabase = await createServerSupabase();
    const body = await req.json();

    const amount = Number(body.amount);
    const category = String(body.category || "Other");
    const date = String(body.date || new Date().toISOString().slice(0, 10));
    const description = String(body.description || "");

    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
    }

    const { data, error } = await supabase
      .from("spends")
      .insert([
        {
          user_id: DEMO_USER_ID,
          amount,
          category,
          date,
          description,
        },
      ])
      .select()
      .single();

    if (error) {
      console.error("spends POST error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true, spend: data });
  } catch (e: any) {
    console.error("spends POST crash:", e);
    return NextResponse.json({ error: e?.message || "Server error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const supabase = await createServerSupabase();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Missing id" }, { status: 400 });
    }

    const { error } = await supabase
      .from("spends")
      .delete()
      .eq("id", id)
      .eq("user_id", DEMO_USER_ID);

    if (error) {
      console.error("spends DELETE error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (e: any) {
    console.error("spends DELETE crash:", e);
    return NextResponse.json({ error: e?.message || "Server error" }, { status: 500 });
  }
}

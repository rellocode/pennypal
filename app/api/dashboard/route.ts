import { NextRequest, NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const DEMO_USER_ID = "demo-user";

function startOfWeek(d = new Date()) {
  const x = new Date(d);
  const day = x.getDay(); // 0 Sun
  const diff = (day + 6) % 7; // Monday start
  x.setDate(x.getDate() - diff);
  x.setHours(0, 0, 0, 0);
  return x;
}

export async function GET(req: NextRequest) {
  try {
    const supabase = await createServerSupabase();
    const now = new Date();
    const weekStart = startOfWeek(now).toISOString().slice(0, 10);

    // 1. Spends this week (for totals)
    const { data: weekSpends, error: weekErr } = await supabase
      .from("spends")
      .select("amount,category,date")
      .eq("user_id", DEMO_USER_ID)
      .gte("date", weekStart);

    if (weekErr) {
      console.error("dashboard weekErr:", weekErr);
      return NextResponse.json({ error: weekErr.message }, { status: 500 });
    }

    // 2. Income this week (for totals)
    const { data: weekIncome, error: incErr } = await supabase
      .from("income")
      .select("amount,date")
      .eq("user_id", DEMO_USER_ID)
      .gte("date", weekStart);

    if (incErr) {
      console.error("dashboard incErr:", incErr);
      return NextResponse.json({ error: incErr.message }, { status: 500 });
    }

    // 5. Recent Activity (Unified)
    const { data: recentSpends } = await supabase
      .from("spends")
      .select("id, amount, category, description, date, created_at")
      .eq("user_id", DEMO_USER_ID)
      .order("created_at", { ascending: false })
      .limit(10);

    const { data: recentIncome } = await supabase
      .from("income")
      .select("id, amount, description, date, created_at")
      .eq("user_id", DEMO_USER_ID)
      .order("created_at", { ascending: false })
      .limit(10);

    // Normalize and Combine
    const activities: any[] = [];

    (recentSpends || []).forEach((s: any) => activities.push({
      id: s.id,
      type: 'expense',
      amount: Number(s.amount),
      category: s.category || 'Spend',
      description: s.description || s.category || 'Spend',
      date: s.date,
      created_at: s.created_at
    }));

    (recentIncome || []).forEach((i: any) => activities.push({
      id: i.id,
      type: 'income',
      amount: Number(i.amount),
      category: 'Income',
      description: i.description || 'Income',
      date: i.date,
      created_at: i.created_at
    }));

    // Sort by created_at desc
    activities.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    const recentActivity = activities.slice(0, 15);

    const today = new Date().toISOString().slice(0, 10);
    const { data: upcomingBills, error: billsErr } = await supabase
      .from("bills")
      .select("*")
      .eq("user_id", DEMO_USER_ID)
      .gte("due_date", today)
      .order("due_date", { ascending: true })
      .limit(5);

    if (billsErr) {
      console.error("dashboard billsErr:", billsErr);
      return NextResponse.json({ error: billsErr.message }, { status: 500 });
    }

    // totals
    let outTotal = 0;
    const spendByCategory: Record<string, number> = {};
    for (const s of weekSpends || []) {
      const amt = Number(s.amount || 0);
      outTotal += amt;
      const cat = String(s.category || "Other");
      spendByCategory[cat] = (spendByCategory[cat] || 0) + amt;
    }

    let inTotal = 0;
    for (const i of weekIncome || []) inTotal += Number(i.amount || 0);

    const categories = Object.entries(spendByCategory).map(([name, total]) => ({ name, total }));
    const safeToSpendValue = Math.max(0, inTotal - outTotal);

    const payload = {
      safeToSpend: { value: safeToSpendValue },
      thisWeek: { inTotal, outTotal, categories },
      upcomingBills: upcomingBills || [],
      recentActivity, // Unified list
      trust: { updatedAt: new Date().toISOString() },
    };

    // IMPORTANT: prevent caching
    return new NextResponse(JSON.stringify(payload), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
        Pragma: "no-cache",
        Expires: "0",
      },
    });
  } catch (e: any) {
    console.error("dashboard crash:", e);
    return NextResponse.json({ error: e?.message || "Server error" }, { status: 500 });
  }
}

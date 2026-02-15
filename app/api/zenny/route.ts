import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

function isoDate(d: Date) {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function parseDateLoose(input: string): string {
  const now = new Date();
  const x = (input || '').trim().toLowerCase();

  if (!x) return isoDate(now);
  if (x === 'today') return isoDate(now);
  if (x === 'tomorrow') {
    const d = new Date(now);
    d.setDate(d.getDate() + 1);
    return isoDate(d);
  }

  // loose matches
  const dayMatch = x.match(/\b(sun|mon|tue|wed|thu|fri|sat)/);
  if (dayMatch) {
    // simple logic: next occurrence
    const days = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
    const target = days.findIndex(d => d.startsWith(dayMatch[1]));
    if (target !== -1) {
      const todayDay = now.getDay();
      let diff = (target - todayDay + 7) % 7;
      if (diff === 0) diff = 7; // next week if today
      const d = new Date(now);
      d.setDate(d.getDate() + diff);
      return isoDate(d);
    }
  }

  return isoDate(now);
}

function extractAmount(lower: string): number | null {
  const m = lower.match(/\$?\s*(\d+(\.\d{1,2})?)/);
  if (!m) return null;
  const val = parseFloat(m[1]);
  return isNaN(val) ? null : val;
}

function guessCategory(lower: string): string {
  if (/\b(coffee|boba|lunch|dinner|breakfast|food|starbucks|chipotle|burger|pizza|drink)\b/.test(lower)) return 'Food';
  if (/\b(uber|lyft|gas|bus|train|metro|transport|parking|flight)\b/.test(lower)) return 'Transport';
  if (/\b(movie|concert|bar|party|fun|game|netflix|spotify|hulu)\b/.test(lower)) return 'Fun';
  if (/\b(amazon|shop|shopping|clothes|shoes|target|walmart)\b/.test(lower)) return 'Shopping';
  return 'Other';
}

function regexClassify(text: string) {
  const lower = (text || '').toLowerCase().trim();
  const amount = extractAmount(lower);
  const today = isoDate(new Date());

  // 1) INCOME
  if (/\b(paycheck|salary|income|deposit|stipend|got\s*paid|refund|bonus)\b/.test(lower) && amount !== null) {
    return {
      action: 'add_income',
      kind: 'income',
      payload: { amount, description: text, date: today },
      speakText: `Nice! +$${amount} income.`
    };
  }

  // 2) BILL
  if (/\b(rent|bill|due|internet|wifi|phone|subscription|insurance|utility|electric|water|gas)\b/.test(lower) && amount !== null) {
    const due_date = parseDateLoose(lower);
    return {
      action: 'add_bill',
      kind: 'bill',
      payload: { name: 'Bill', amount, due_date }, // 'name' will be refined by user or generic
      speakText: `Got it. Bill for $${amount}.`
    };
  }

  // 3) SPEND (default if amount exists)
  if (amount !== null) {
    const category = guessCategory(lower);
    return {
      action: 'log_spend',
      kind: 'expense',
      payload: { amount, category, description: text, date: today },
      speakText: `Okay, $${amount} for ${category}.`
    };
  }

  // 4) Question / Unknown
  return {
    action: 'question',
    kind: 'question',
    speakText: "Try: \"coffee 5\", \"paycheck 600\", or \"rent 800\"."
  };
}

// Simple Tip RAG (Mock or DB)
async function fetchTips(supabase: any, query: string) {
  // simplified: just return a random tip from DB
  const { data } = await supabase.from('tips').select('content').limit(3);
  if (!data || !data.length) return ["Save 20% of your income!"];
  return data.map((t: any) => t.content);
}

export async function POST(req: NextRequest) {
  try {
    const { transcript, timeframe } = await req.json();
    const clean = (transcript || '').trim();

    if (!clean) {
      return NextResponse.json({ action: 'question', speakText: "I'm listening..." });
    }

    // 1. Regex Classify
    const result = regexClassify(clean);

    // 2. If it's a question, try to fetch tips
    if (result.action === 'question') {
      const supabase = await createServerSupabase();
      const tips = await fetchTips(supabase, clean);
      return NextResponse.json({ ...result, tips });
    }

    return NextResponse.json(result);

  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Error processing' }, { status: 500 });
  }
}

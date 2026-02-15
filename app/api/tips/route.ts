import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

const DEMO_USER_ID = "demo-user";

export async function POST(req: NextRequest) {
    try {
        const supabase = await createServerSupabase();

        // 1. Fetch recent activity (last 30 days) to analyze
        const today = new Date();
        const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();

        // Spends
        const { data: spends } = await supabase
            .from('spends')
            .select('*')
            .eq('user_id', DEMO_USER_ID)
            .gte('date', thirtyDaysAgo);

        // Income
        const { data: income } = await supabase
            .from('income')
            .select('*')
            .eq('user_id', DEMO_USER_ID)
            .gte('date', thirtyDaysAgo);

        // 2. Simple Analysis
        let totalSpent = 0;
        let totalIncome = 0;
        const categoryTotals: Record<string, number> = {};

        (spends || []).forEach((s: any) => {
            const amt = Number(s.amount);
            totalSpent += amt;
            const cat = s.category || 'Other';
            categoryTotals[cat] = (categoryTotals[cat] || 0) + amt;
        });

        (income || []).forEach((i: any) => {
            totalIncome += Number(i.amount);
        });

        const sortedCats = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);
        const topCategory = sortedCats[0]; // [name, amount]

        // 3. Generate Smart Tip
        let tip = "Track every penny to see where your money goes!"; // default

        if (totalSpent > totalIncome && totalIncome > 0) {
            tip = `Warning: You've spent $${Math.round(totalSpent - totalIncome)} more than you earned this month. Try cutting back on ${topCategory ? topCategory[0] : 'extras'}.`;
        } else if (topCategory && topCategory[1] > totalSpent * 0.4) {
            tip = `Whoa! ${Math.round((topCategory[1] / totalSpent) * 100)}% of your spending is on ${topCategory[0]}. Can you reduce that?`;
        } else if (totalIncome > totalSpent * 2) {
            tip = "Great job saving! You have a healthy surplus. Consider investing the extra cash.";
        } else if (spends?.length === 0) {
            tip = "Start by adding your first expense. Say 'Coffee 5' to Zenny!";
        } else {
            const genericTips = [
                "The 50/30/20 rule: 50% needs, 30% wants, 20% savings.",
                "Cooking at home saves ~$200/month compared to eating out.",
                "Cancel subscriptions you haven't used in a month.",
                "Save $5 a day and you'll have nearly $2,000 in a year!"
            ];
            tip = genericTips[Math.floor(Math.random() * genericTips.length)];
        }

        return NextResponse.json({ tip });

    } catch (e) {
        return NextResponse.json({ tip: "Save consistently to reach your goals!" });
    }
}

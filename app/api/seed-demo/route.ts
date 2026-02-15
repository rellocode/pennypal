import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase/server';
import { today } from '@/lib/date';

export async function POST(request: NextRequest) {
    const supabase = await createServerSupabase();
    const { data: { user: authUser } } = await supabase.auth.getUser();
    const user = authUser || { id: '00000000-0000-0000-0000-000000000000' };

    const userId = user.id;

    // Clear existing to make demo clean
    await Promise.all([
        supabase.from('spends').delete().eq('user_id', userId),
        supabase.from('income').delete().eq('user_id', userId),
        supabase.from('bills').delete().eq('user_id', userId),
    ]);

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    const future = new Date();
    future.setDate(future.getDate() + 4);
    const futureStr = future.toISOString().split('T')[0];

    const demoData = {
        income: [
            { user_id: userId, amount: 2500, date: today(), description: 'Monthly Paycheck 💰' }
        ],
        spends: [
            { user_id: userId, amount: 12.50, category: 'Food', date: today(), description: 'Chipotle Lunch' },
            { user_id: userId, amount: 45.00, category: 'Transport', date: yesterdayStr, description: 'Gas refill' },
            { user_id: userId, amount: 9.99, category: 'Fun', date: yesterdayStr, description: 'Netflix' },
            { user_id: userId, amount: 65.20, category: 'Shopping', date: today(), description: 'Amazon tools' },
            { user_id: userId, amount: 5.50, category: 'Food', date: today(), description: 'Starbucks' },
        ],
        bills: [
            { user_id: userId, name: 'Rent', amount: 1200, due_date: futureStr },
            { user_id: userId, name: 'Internet', amount: 80, due_date: futureStr },
        ]
    };

    try {
        await Promise.all([
            supabase.from('income').insert(demoData.income),
            supabase.from('spends').insert(demoData.spends),
            supabase.from('bills').insert(demoData.bills),
        ]);

        return NextResponse.json({ ok: true });
    } catch (err: any) {
        console.error('Seed demo error:', err);
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}

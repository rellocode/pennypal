import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

export async function POST(request: NextRequest) {
    const supabase = await createServerSupabase();
    const { data: { user: authUser } } = await supabase.auth.getUser();
    const userId = authUser?.id || '00000000-0000-0000-0000-000000000000';

    const adminSb = createAdminClient();

    // 1. Wipe existing
    await adminSb.from('spends').delete().eq('user_id', userId);
    await adminSb.from('income').delete().eq('user_id', userId);
    await adminSb.from('bills').delete().eq('user_id', userId);

    const todayStr = new Date().toISOString().split('T')[0];

    // 2. Seed Spends
    await adminSb.from('spends').insert([
        { user_id: userId, amount: 5.50, category: 'Food', description: 'Afternoon Coffee', date: todayStr },
        { user_id: userId, amount: 12.99, category: 'Fun', description: 'Movie Rental', date: todayStr },
        { user_id: userId, amount: 25.00, category: 'Transport', description: 'Uber home', date: todayStr },
    ]);

    // 3. Seed Income
    await adminSb.from('income').insert([
        { user_id: userId, amount: 200.00, description: 'Freelance gig', date: todayStr }
    ]);

    // 4. Seed Bill
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 7);
    await adminSb.from('bills').insert([
        { user_id: userId, name: 'Internet', amount: 80.00, due_date: futureDate.toISOString().split('T')[0] }
    ]);

    return NextResponse.json({ ok: true });
}

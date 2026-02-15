import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> } // Standard Next 15 pattern, awaiting params
) {
    try {
        const { id } = await params; // Await params in Next.js 15
        const supabase = await createServerSupabase();
        const { data: { user } } = await supabase.auth.getUser();
        const userId = user?.id || '00000000-0000-0000-0000-000000000000';

        if (!id) return NextResponse.json({ error: 'Missing ID' }, { status: 400 });

        const adminSb = createAdminClient();
        const { error } = await adminSb
            .from('spends')
            .delete()
            .eq('id', id)
            .eq('user_id', userId);

        if (error) return NextResponse.json({ error: error.message }, { status: 400 });

        return NextResponse.json({ ok: true });
    } catch (err: any) {
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}

'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Coffee, ShoppingBag, Car, Film, Package, ArrowDown, ArrowUp, Calendar } from 'lucide-react';
import { useState } from 'react';

interface ActivityItem {
    id: string;
    type: 'spend' | 'income' | 'bill';
    description: string;
    amount: number;
    date: string;
    category?: string;
}

interface RecentActivityProps {
    items: ActivityItem[]; // Combined list
    onDelete: (id: string, type: string) => void;
}

export default function RecentActivity({ items, onDelete }: RecentActivityProps) {
    const [deletingId, setDeletingId] = useState<string | null>(null);

    const handleDelete = async (item: ActivityItem) => {
        if (!confirm("Delete this?")) return;
        setDeletingId(item.id);

        // API Call
        let url = '';
        if (item.type === 'spend') url = `/api/spends`; // DELETE method expects API checks
        if (item.type === 'income') url = `/api/income`;
        if (item.type === 'bill') url = `/api/bills`;

        try {
            // Using dynamic route for spends (as requested by user)
            if (item.type === 'spend') {
                await fetch(`/api/spends/${item.id}`, { method: 'DELETE' });
            } else {
                // For others, we might still use query param if we didn't make dynamic routes?
                // Or we can assume we only really delete spends for now as per user request #6.
                // But let's try to be consistent. If I didn't make /api/income/[id], I should use query.
                // I only made /api/spends/[id]. 
                await fetch(`${url}?id=${item.id}`, { method: 'DELETE' });
            }

            onDelete(item.id, item.type);
        } catch (e) {
            alert("Failed to delete");
        } finally {
            setDeletingId(null);
        }
    };

    const getIcon = (item: ActivityItem) => {
        if (item.type === 'income') return { icon: ArrowUp, color: 'text-emerald-500', bg: 'bg-emerald-50' };
        if (item.type === 'bill') return { icon: Calendar, color: 'text-amber-500', bg: 'bg-amber-50' };

        // Spends
        const catFn = (c: string) => {
            if (c === 'Food') return Coffee;
            if (c === 'Shopping') return ShoppingBag;
            if (c === 'Transport') return Car;
            if (c === 'Fun') return Film;
            return Package;
        };
        return { icon: catFn(item.category || ''), color: 'text-indigo-500', bg: 'bg-indigo-50' };
    };

    if (items.length === 0) return null;

    return (
        <div className="w-full mb-8">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Recent Activity</h3>

            <div className="space-y-3">
                <AnimatePresence>
                    {items.map((item) => {
                        const style = getIcon(item);
                        const Icon = style.icon;

                        return (
                            <motion.div
                                key={item.id}
                                layout
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="flex items-center justify-between bg-white p-4 rounded-2xl shadow-sm border border-gray-50 group"
                            >
                                <div className="flex items-center gap-3">
                                    <div className={`p-2 rounded-xl ${style.bg} ${style.color}`}>
                                        <Icon size={16} />
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-gray-800">{item.description || item.category || 'Item'}</p>
                                        <p className="text-[10px] text-gray-400">{item.date}</p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    <span className={`text-sm font-bold ${item.type === 'income' ? 'text-emerald-500' : 'text-gray-800'}`}>
                                        {item.type === 'income' ? '+' : '-'}${item.amount}
                                    </span>
                                    <button
                                        onClick={() => handleDelete(item)}
                                        className="opacity-0 group-hover:opacity-100 p-1.5 rounded-full hover:bg-red-50 text-red-400 transition-all font-bold"
                                        title="Delete"
                                    >
                                        &minus;
                                    </button>
                                </div>
                            </motion.div>
                        );
                    })}
                </AnimatePresence>
            </div>
        </div>
    );
}

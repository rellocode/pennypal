'use client';

import { motion } from 'framer-motion';

interface Category {
  name: string;
  spent: number;
  budget: number;
  pct: number;
  emoji?: string;
  total?: number;
}

interface ThisWeekCardProps {
  categories: Category[];
  loading?: boolean;
}

const BAR_COLORS: Record<string, string> = {
  Food: 'bg-emerald-500',
  Fun: 'bg-orange-400',
  Transport: 'bg-blue-500',
  Shopping: 'bg-pink-500',
  Other: 'bg-gray-400',
};

export default function ThisWeekCard({ categories, income = 0, spend = 0, loading }: ThisWeekCardProps & { income?: number; spend?: number }) {
  if (loading) {
    return (
      <div className="bg-white rounded-2xl p-4 shadow-md border border-gray-100 animate-pulse">
        <div className="h-4 w-24 bg-gray-200 rounded mb-4" />
        <div className="h-8 bg-gray-100 rounded mb-3" />
        <div className="h-8 bg-gray-100 rounded" />
      </div>
    );
  }

  const categoryEmojis: Record<string, string> = {
    Food: '🍔',
    Fun: '🎟️',
    Transport: '🚗',
    Shopping: '🛍️',
    Other: '📦',
  };

  const categoryColors: Record<string, string> = {
    Food: 'bg-emerald-500',
    Transport: 'bg-blue-500',
    Fun: 'bg-orange-400',
    Shopping: 'bg-pink-500',
    Other: 'bg-gray-400',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="bg-white rounded-2xl p-4 shadow-md border border-gray-100 flex flex-col h-full relative z-10 transition-all duration-300 hover:-translate-y-0.5 group overflow-hidden"
    >
      <div className="flex justify-between items-baseline mb-4">
        <h3 className="text-[#4A2D6B] text-xs font-bold tracking-wider uppercase opacity-80">
          This Week
        </h3>
        {/* Net Badge */}
        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${income >= spend ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-500'}`}>
          {income >= spend ? '+' : ''}${Math.round(income - spend)}
        </span>
      </div>

      {/* Mini Summary */}
      <div className="flex gap-2 mb-4">
        <div className="flex-1 bg-emerald-50 rounded-xl p-2 text-center">
          <p className="text-[10px] text-emerald-400 font-bold uppercase">In</p>
          <p className="text-sm font-black text-emerald-600">${income}</p>
        </div>
        <div className="flex-1 bg-red-50 rounded-xl p-2 text-center">
          <p className="text-[10px] text-red-400 font-bold uppercase">Out</p>
          <p className="text-sm font-black text-red-600">${spend}</p>
        </div>
      </div>

      <div className="space-y-4 flex-1">
        {categories.map((cat, index) => (
          <div key={cat.name} className="space-y-2">
            <div className="flex justify-between items-center relative z-10">
              <span className="text-[#4A2D6B]/80 text-sm font-medium flex items-center gap-1.5">
                {cat.name} <span className="text-base">{categoryEmojis[cat.name] || cat.emoji || '📦'}</span>
              </span>
              <div className="text-right">
                <span className="text-[#1a1a2e] font-bold text-sm">${cat.spent}</span>
                <span className="text-[#7B6B8A] font-normal text-xs"> / ${cat.budget}</span>
              </div>
            </div>
            {/* Progress Bar */}
            <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(cat.pct, 100)}%` }}
                transition={{ duration: 0.8, delay: 0.3 + index * 0.1, ease: 'easeOut' }}
                className={`h-full rounded-full animate-liquid-fill ${cat.pct >= 90
                  ? 'bg-red-400'
                  : categoryColors[cat.name] || 'bg-[#22C55E]'
                  }`}
                style={
                  {
                    '--target-width': `${Math.min(cat.pct, 100)}%`,
                  } as React.CSSProperties
                }
              />
            </div>
          </div>
        ))}

        {categories.length === 0 && (
          <p className="text-sm text-gray-400 text-center py-2">
            No spending this week yet
          </p>
        )}
      </div>
    </motion.div>
  );
}

'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Info } from 'lucide-react';

interface HeroCardProps {
  data: any;
  onTimeframeChange: (tf: string) => void;
  loading?: boolean;
  nextBill?: any;
}

export default function HeroCard({ data, onTimeframeChange, loading, nextBill }: HeroCardProps) {
  const [showMath, setShowMath] = useState(false);

  const amount = data?.amount ?? 0;
  const breakdown = data?.breakdown || [];

  return (
    <div className="w-full px-1">
      <div className="bg-white rounded-[32px] p-6 shadow-xl shadow-indigo-100/50 border border-indigo-50 relative overflow-hidden">

        {/* Top Label */}
        <div className="flex justify-between items-start mb-2">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Safe to Spend</p>
          <button
            onClick={() => setShowMath(true)}
            className="text-[10px] font-bold text-indigo-400 hover:text-indigo-600 flex items-center gap-1 bg-indigo-50 px-2 py-1 rounded-full transition-colors"
          >
            <Info size={10} />
            Math
          </button>
        </div>

        {/* Big Number */}
        <div className="flex items-baseline gap-1 mb-1">
          <span className={`text-4xl font-black tracking-tighter ${amount < 0 ? 'text-red-500' :
              amount < 100 ? 'text-yellow-500' : 'text-emerald-500'
            }`}>
            ${loading ? '...' : amount}
          </span>
          {amount === 0 && !loading && (
            <span className="text-[10px] text-red-400 font-medium ml-2 bg-red-50 px-2 py-1 rounded-lg">
              Add paycheck 🔓
            </span>
          )}
        </div>

        {/* Subtitle / Next Bill */}
        <div className="min-h-[20px]">
          {nextBill ? (
            <p className="text-xs text-gray-500 font-medium">
              After {nextBill.name} (${nextBill.amount}) • {nextBill.daysLeft} days left
            </p>
          ) : (
            <p className="text-xs text-gray-400 font-medium">No bills due soon 🎉</p>
          )}
        </div>

        {/* Math Modal */}
        <AnimatePresence>
          {showMath && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="absolute inset-0 z-20 bg-white/95 backdrop-blur-sm p-6 flex flex-col justify-center"
            >
              <button
                onClick={(e) => { e.stopPropagation(); setShowMath(false); }}
                className="absolute top-4 right-4 bg-gray-100 p-2 rounded-full text-gray-500 hover:bg-gray-200"
              >
                <X size={16} />
              </button>

              <h3 className="text-sm font-bold text-gray-900 mb-4">The Math 🤓</h3>
              <div className="space-y-2">
                {breakdown.map((row: any, i: number) => (
                  <div key={i} className="flex justify-between text-xs border-b border-dashed border-gray-100 pb-1 last:border-0">
                    <span className="text-gray-500">{row.label}</span>
                    <span className={`font-mono font-bold ${row.value < 0 ? 'text-red-400' : 'text-gray-800'}`}>
                      {row.value < 0 ? '-' : ''}${Math.abs(row.value)}
                    </span>
                  </div>
                ))}
                <div className="pt-2 flex justify-between text-sm font-black border-t border-gray-200 mt-2">
                  <span className="text-indigo-600">Safe to Spend</span>
                  <span className="text-indigo-600">${amount}</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

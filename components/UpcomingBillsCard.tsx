'use client';

import { motion } from 'framer-motion';

interface Bill {
  name: string;
  amount: number;
  dueDate: string;
  daysLeft: number;
  autopay: boolean;
}

interface UpcomingBillsCardProps {
  bills: Bill[];
  loading?: boolean;
  onAddBill?: () => void;
}

export default function UpcomingBillsCard({ bills, loading, onAddBill }: UpcomingBillsCardProps) {
  if (loading) {
    return (
      <div className="bg-white rounded-2xl p-4 shadow-md border border-gray-100 animate-pulse">
        <div className="h-4 w-32 bg-gray-200 rounded mb-4" />
        <div className="space-y-3">
          <div className="h-6 bg-gray-100 rounded" />
          <div className="h-6 bg-gray-100 rounded" />
          <div className="h-6 bg-gray-100 rounded" />
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="bg-white rounded-2xl p-4 shadow-md border border-gray-100 flex flex-col h-full relative z-10 transition-all duration-300 hover:-translate-y-0.5 group overflow-hidden"
    >
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-[#4A2D6B] text-xs font-bold tracking-wider uppercase opacity-80">
          Upcoming Bills
        </h3>
        {onAddBill && (
          <button
            onClick={onAddBill}
            className="text-xs bg-indigo-50 text-indigo-600 px-2 py-1 rounded-lg font-bold hover:bg-indigo-100 transition-colors"
          >
            + Add
          </button>
        )}
      </div>

      <div className="flex flex-col gap-3 relative z-10">
        {bills.map((bill, i) => (
          <div key={i} className="flex justify-between items-center">
            <span className="text-[#4A2D6B] text-sm font-medium">{bill.name}</span>
            <div className="flex items-center gap-2">
              <span className="text-[#1a1a2e] font-bold text-sm">${bill.amount}</span>
              <span
                className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${bill.daysLeft <= 5
                  ? 'bg-orange-50 text-orange-600 border border-orange-100'
                  : 'bg-gray-100 text-[#7B6B8A]'
                  }`}
              >
                {bill.daysLeft} days
              </span>
            </div>
          </div>
        ))}

        {bills.length === 0 && (
          <p className="text-sm text-gray-400 text-center py-2">
            No upcoming bills
          </p>
        )}
      </div>
    </motion.div>
  );
}

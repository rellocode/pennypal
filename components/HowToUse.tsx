'use client';
import { useState } from 'react';
import { ChevronDown, ChevronUp, Zap, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function HowToUse() {
    const [isOpen, setIsOpen] = useState(true);

    return (
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-indigo-50">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex w-full justify-between items-center"
            >
                <div className="flex items-center gap-2">
                    <div className="bg-indigo-100 p-1.5 rounded-full text-indigo-600">
                        <HelpCircle size={14} />
                    </div>
                    <h3 className="text-sm font-bold text-gray-800">How to use PennyPal?</h3>
                </div>
                {isOpen ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                    >
                        <div className="pt-4 space-y-3">
                            <div className="flex items-start gap-3 bg-gray-50 p-3 rounded-xl border border-gray-100">
                                <span className="text-lg">🎤</span>
                                <div>
                                    <p className="text-xs font-bold text-gray-700 uppercase mb-1">Log a Spend</p>
                                    <p className="text-sm text-gray-600">"Coffee $5"</p>
                                    <p className="text-sm text-gray-600">"Uber 20 dollars"</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3 bg-emerald-50 p-3 rounded-xl border border-emerald-100">
                                <span className="text-lg">💰</span>
                                <div>
                                    <p className="text-xs font-bold text-emerald-700 uppercase mb-1">Add Income</p>
                                    <p className="text-sm text-gray-600">"Paycheck 600"</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3 bg-orange-50 p-3 rounded-xl border border-orange-100">
                                <span className="text-lg">📅</span>
                                <div>
                                    <p className="text-xs font-bold text-orange-700 uppercase mb-1">Track Bills</p>
                                    <p className="text-sm text-gray-600">"Rent 800 Friday"</p>
                                    <p className="text-sm text-gray-600">"Netflix 15 due 20th"</p>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

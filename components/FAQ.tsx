'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

const faqs = [
    {
        q: "How do I add a transaction?",
        a: "Just tap the Zenny fox icon and say 'coffee 5' or 'paycheck 2000'. You can also type it!"
    },
    {
        q: "Is my data private?",
        a: "Yes! Currently running in demo mode, but your data is tied to your session."
    },
    {
        q: "Can I edit categories?",
        a: "When you add a spend, you can tap to edit the category before confirming."
    }
];

export default function FAQ() {
    const [openIndex, setOpenIndex] = useState<number | null>(null);

    const toggle = (i: number) => {
        setOpenIndex(openIndex === i ? null : i);
    };

    return (
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-50">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">
                FAQ
            </h3>
            <div className="space-y-3">
                {faqs.map((item, i) => (
                    <div key={i} className="border-b border-gray-50 last:border-0 pb-3 last:pb-0">
                        <button
                            onClick={() => toggle(i)}
                            className="w-full flex justify-between items-center text-left"
                        >
                            <span className="text-sm font-bold text-gray-700">{item.q}</span>
                            <ChevronDown
                                className={`w-4 h-4 text-gray-400 transition-transform ${openIndex === i ? 'rotate-180' : ''}`}
                            />
                        </button>
                        <AnimatePresence>
                            {openIndex === i && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    className="overflow-hidden"
                                >
                                    <p className="text-xs text-gray-500 mt-2 leading-relaxed">
                                        {item.a}
                                    </p>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                ))}
            </div>
        </div>
    );
}

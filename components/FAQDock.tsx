'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HelpCircle, X } from 'lucide-react';

const FAQ = [
    { q: 'How do you calculate “safe to spend”?', a: 'Income − spends − bills due soon − a small buffer. Tap “Show me the math” for the breakdown.' },
    { q: 'Do you auto-save my voice logs?', a: 'No. I show what I heard first — you can confirm or fix it before saving.' },
    { q: 'What can I say?', a: '“Log 12 boba”, “Rent 800 Friday”, “Income 200”, “Why am I broke?”' },
    { q: 'Is my bank connected?', a: 'Hackathon version uses manual logging. Portfolio version can add bank sync + automation.' },
];

export default function FAQDock() {
    const [open, setOpen] = useState(false);

    return (
        <>
            <button
                onClick={() => setOpen(true)}
                className="fixed bottom-5 right-5 z-40 w-12 h-12 rounded-full bg-white/70 backdrop-blur border border-gray-100 shadow-md flex items-center justify-center"
                aria-label="Open FAQ"
            >
                <HelpCircle className="w-5 h-5 text-indigo-700" />
            </button>

            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 12 }}
                        className="fixed bottom-20 right-5 z-50 w-[320px] rounded-2xl bg-white shadow-2xl border border-gray-100 p-4"
                    >
                        <div className="flex items-center justify-between mb-2">
                            <p className="text-sm font-semibold text-gray-800">FAQ</p>
                            <button onClick={() => setOpen(false)} className="p-1 rounded-full hover:bg-gray-100">
                                <X className="w-4 h-4 text-gray-500" />
                            </button>
                        </div>

                        <div className="space-y-3">
                            {FAQ.map((f, i) => (
                                <div key={i}>
                                    <p className="text-xs font-semibold text-gray-800">{f.q}</p>
                                    <p className="text-xs text-gray-500 mt-0.5">{f.a}</p>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}

'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, MessageSquare, Mic, Lightbulb, Check } from 'lucide-react';

export default function QuickGuide() {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const dismissed = localStorage.getItem('pennypal_guide_dismissed');
        if (!dismissed) {
            setIsVisible(true);
        }
    }, []);

    const dismiss = () => {
        localStorage.setItem('pennypal_guide_dismissed', 'true');
        setIsVisible(false);
    };

    if (!isVisible) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white rounded-2xl p-5 shadow-lg border border-indigo-100 mb-6 relative overflow-hidden"
            >
                {/* Decorative background sparkle */}
                <div className="absolute -top-4 -right-4 text-indigo-50 opacity-20">
                    <Sparkles size={80} />
                </div>

                <div className="relative z-10">
                    <h3 className="text-[#1a1a2e] text-sm font-bold flex items-center gap-2 mb-3">
                        How to use PennyPal 🦊
                    </h3>

                    <div className="space-y-4">
                        <div className="flex items-start gap-3">
                            <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
                                <Mic size={14} />
                            </div>
                            <div>
                                <p className="text-[11px] font-bold text-gray-900 uppercase tracking-wider mb-0.5">🎙 Say it</p>
                                <p className="text-xs text-gray-600 italic">“coffee 5”</p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <div className="p-2 bg-purple-50 rounded-lg text-purple-600">
                                <MessageSquare size={14} />
                            </div>
                            <div>
                                <p className="text-[11px] font-bold text-gray-900 uppercase tracking-wider mb-0.5">⌨️ Type it</p>
                                <p className="text-xs text-gray-600 italic">“rent 800 Friday”</p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <div className="p-2 bg-amber-50 rounded-lg text-amber-600">
                                <Lightbulb size={14} />
                            </div>
                            <div>
                                <p className="text-[11px] font-bold text-gray-900 uppercase tracking-wider mb-0.5">💡 Ask it</p>
                                <p className="text-xs text-gray-600 italic">“how do I save money?”</p>
                            </div>
                        </div>
                    </div>

                    <button
                        onClick={dismiss}
                        className="w-full mt-5 bg-indigo-600 text-white text-xs font-bold py-2 rounded-xl flex items-center justify-center gap-2 hover:bg-indigo-700 transition-colors shadow-sm active:scale-95"
                    >
                        <Check size={14} />
                        Got it!
                    </button>
                </div>
            </motion.div>
        </AnimatePresence>
    );
}

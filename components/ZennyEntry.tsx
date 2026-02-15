'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ZennyVoice from './ZennyVoice';
import ZennyType from './ZennyType';
import { ZennyFoxAvatar } from './ZennyFoxAvatar';
import { X } from 'lucide-react';

export default function ZennyEntry({
    timeframe,
    onAction,
}: {
    timeframe: string;
    onAction: () => void;
}) {
    const [open, setOpen] = useState(false);

    return (
        <>
            <motion.button
                onClick={() => setOpen(true)}
                className="relative w-12 h-12 rounded-full bg-white/70 backdrop-blur border border-gray-100 shadow-md flex items-center justify-center"
                whileTap={{ scale: 0.95 }}
                aria-label="Open Zenny"
            >
                <ZennyFoxAvatar size="sm" className="w-8 h-8" />
            </motion.button>

            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="fixed inset-0 z-[60] flex items-end justify-center p-4"
                    >
                        <div className="absolute inset-0 bg-black/20" onClick={() => setOpen(false)} />
                        <div className="relative w-full max-w-[420px] rounded-2xl bg-white shadow-2xl border border-gray-100 p-4">
                            <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-2">
                                    <span className="text-sm font-semibold text-gray-800">Zenny</span>
                                    <span className="text-xs text-gray-400">money bestie</span>
                                </div>
                                <button onClick={() => setOpen(false)} className="p-1 rounded-full hover:bg-gray-100">
                                    <X className="w-4 h-4 text-gray-500" />
                                </button>
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                                <div className="rounded-xl border border-gray-100 p-3">
                                    <p className="text-sm font-semibold text-gray-800">Speak</p>
                                    <p className="text-xs text-gray-500 mt-1">“Log 12 boba”</p>
                                    <div className="mt-3">
                                        <ZennyVoice timeframe={timeframe} onAction={onAction} />
                                    </div>
                                </div>

                                <div className="rounded-xl border border-gray-100 p-3">
                                    <p className="text-sm font-semibold text-gray-800">Type</p>
                                    <p className="text-xs text-gray-500 mt-1">Fast edit + confirm</p>
                                    <div className="mt-3">
                                        <ZennyType timeframe={timeframe} onAction={onAction} />
                                    </div>
                                </div>
                            </div>

                            <p className="text-[11px] text-gray-400 mt-3">
                                Tip: I’ll always show you what I’m saving before it hits your history.
                            </p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}

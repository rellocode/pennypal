'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ZennyFoxAvatar } from './ZennyFoxAvatar';

export default function Onboarding() {
    const [show, setShow] = useState(false);
    const [step, setStep] = useState(1);

    useEffect(() => {
        const seen = localStorage.getItem('seen_onboarding');
        if (!seen) {
            const timer = setTimeout(() => setShow(true), 1500);
            return () => clearTimeout(timer);
        }
    }, []);

    const next = () => {
        if (step < 3) setStep(step + 1);
        else {
            localStorage.setItem('seen_onboarding', 'true');
            setShow(false);
        }
    };

    if (!show) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-sm flex items-center justify-center p-6"
            >
                <motion.div
                    initial={{ scale: 0.9, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    className="bg-white rounded-3xl shadow-2xl p-8 max-w-sm w-full relative overflow-hidden text-center"
                >
                    {/* Zenny Avatar */}
                    <div className="flex justify-center mb-6">
                        <ZennyFoxAvatar size="lg" className="w-20 h-20" />
                    </div>

                    <AnimatePresence mode="wait">
                        {step === 1 && (
                            <motion.div
                                key="step1"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                            >
                                <h2 className="text-xl font-bold text-indigo-900 mb-2">Hey! I'm Zenny 🦊</h2>
                                <p className="text-gray-600 text-sm">
                                    Think of me as your money bestie. I'm here to help you stay safe between paydays.
                                </p>
                            </motion.div>
                        )}

                        {step === 2 && (
                            <motion.div
                                key="step2"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                            >
                                <h2 className="text-xl font-bold text-indigo-900 mb-2">How it works 🕹️</h2>
                                <div className="text-left space-y-3 mt-4">
                                    <div className="flex items-start gap-3">
                                        <span className="bg-indigo-100 text-indigo-700 text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center shrink-0">1</span>
                                        <p className="text-xs text-gray-600">Talk or type your expenses (coffee, bills, whatever).</p>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <span className="bg-indigo-100 text-indigo-700 text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center shrink-0">2</span>
                                        <p className="text-xs text-gray-600">I confirm what I heard before saving it.</p>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <span className="bg-indigo-100 text-indigo-700 text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center shrink-0">3</span>
                                        <p className="text-xs text-gray-600">I explain the math behind your "Safe to Spend" amount.</p>
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        {step === 3 && (
                            <motion.div
                                key="step3"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                            >
                                <h2 className="text-xl font-bold text-indigo-900 mb-2">Ready? 💸</h2>
                                <p className="text-gray-600 text-sm">
                                    Let's get that bag and keep it. Tap "LFG" to start!
                                </p>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <button
                        onClick={next}
                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-6 rounded-2xl mt-8 transition-all active:scale-95"
                    >
                        {step === 3 ? 'LFG!' : 'Next'}
                    </button>

                    {/* Progress Dots */}
                    <div className="flex justify-center gap-1.5 mt-6">
                        {[1, 2, 3].map((s) => (
                            <div
                                key={s}
                                className={`h-1.5 rounded-full transition-all ${step === s ? 'w-4 bg-indigo-500' : 'w-1.5 bg-indigo-200'}`}
                            />
                        ))}
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}

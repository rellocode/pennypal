'use client';

import { useEffect, useState } from 'react';
import { ZennyFoxAvatar } from './ZennyFoxAvatar';

type ZennyBubbleProps = {
  storageKey?: string;
  forceShow?: boolean;
};

export default function ZennyBubble({
  storageKey = 'pennypal_zennybubble_dismissed',
  forceShow = false,
}: ZennyBubbleProps) {
  const [hidden, setHidden] = useState(false);
  const [showTips, setShowTips] = useState(false);

  useEffect(() => {
    if (forceShow) {
      setHidden(false);
      setShowTips(true);
    }
  }, [forceShow]);

  useEffect(() => {
    if (!forceShow) { // Only check storage if not forced
      try {
        if (localStorage.getItem(storageKey) === '1') setHidden(true);
      } catch { }
    }
  }, [storageKey, forceShow]);

  if (hidden && !forceShow) return null;

  return (
    <div className="relative z-10 mt-8 mb-4 max-w-[95%] self-start animate-in fade-in slide-in-from-bottom-3 duration-700">
      <div className="flex items-end gap-3">
        {/* Avatar */}
        <div className="relative">
          <div className="w-10 h-10 rounded-full bg-[#E8D5F5] flex items-center justify-center flex-shrink-0 shadow-md border-2 border-white/50 overflow-hidden">
            <ZennyFoxAvatar size="sm" className="w-8 h-8 mt-1" />
          </div>
        </div>

        {/* Bubble */}
        <div className="bg-white rounded-2xl rounded-bl-none p-4 shadow-md border border-gray-100 relative group transition-transform hover:scale-[1.01]">
          {!showTips ? (
            <>
              <p className="text-[#4A2D6B] text-sm font-medium leading-snug">
                Want to keep fun spending under $25 this week?
              </p>
              <p className="text-[#7B6B8A] text-xs mt-1">
                I can suggest 2 easy swaps.
              </p>

              <div className="flex gap-2 mt-3">
                <button
                  onClick={() => setShowTips(true)}
                  className="bg-[#4F46E5] text-white text-xs font-medium px-4 py-1.5 rounded-lg hover:bg-[#4338CA] active:scale-95 transition-all"
                >
                  Sure
                </button>
                <button
                  onClick={() => {
                    setHidden(true);
                    localStorage.setItem(storageKey, '1');
                  }}
                  className="bg-gray-100 text-[#7B6B8A] text-xs font-medium px-4 py-1.5 rounded-lg hover:bg-gray-200"
                >
                  Not now
                </button>
              </div>
            </>
          ) : (
            <>
              <p className="text-[#4A2D6B] text-sm font-bold leading-snug mb-2">
                Zenny's Savings Swaps 💡
              </p>
              <div className="space-y-2">
                <div className="flex items-start gap-2 bg-indigo-50 p-2 rounded-lg">
                  <span className="text-sm">☕</span>
                  <p className="text-[11px] text-indigo-900 leading-tight">Brew at home for 3 days. Save <b>$18</b>!</p>
                </div>
                <div className="flex items-start gap-2 bg-indigo-50 p-2 rounded-lg">
                  <span className="text-sm">🍳</span>
                  <p className="text-[11px] text-indigo-900 leading-tight">Skip Uber Eats, make pasta. Save <b>$20</b>!</p>
                </div>
              </div>
              <button
                onClick={() => setShowTips(false)}
                className="text-[#9B6FD4] text-[10px] font-bold mt-3 hover:text-indigo-600 uppercase tracking-wider"
              >
                ← Back
              </button>
            </>
          )}

          {/* Tail */}
          <div className="absolute -bottom-[6px] -left-[6px] w-4 h-4 bg-white transform rotate-45 rounded-sm z-[-1] border-b border-l border-gray-100"></div>
        </div>
      </div>
    </div>
  );
}

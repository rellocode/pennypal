'use client';

import { useState } from 'react';
import ZennyVoice from './ZennyVoice';
import { useRouter } from 'next/navigation';

interface HeaderProps {
  updatedAt?: string;
  onZennyAction?: () => void;
  timeframe?: string; // passed to voice
  onGetTip?: () => void;
  onOptimisticUpdate?: (action: any, payload: any) => void;
}

export default function Header({ updatedAt, onZennyAction, timeframe = 'thisWeek', onGetTip, onOptimisticUpdate }: HeaderProps) {
  const router = useRouter();

  return (
    <header className="px-5 py-4 flex items-center justify-between sticky top-0 z-50 bg-[#F9F7FC]/80 backdrop-blur-md border-b border-indigo-50/50">
      {/* LEFT: App Title + Tip Button (Now on Left as per Project Name convention) */}
      <div className="flex items-center gap-3">
        <div className="text-left">
          <h2 className="text-xl font-black text-indigo-900 tracking-tight">PennyPal.</h2>
          {updatedAt && (
            <p className="text-[9px] text-gray-400 font-medium">
              updated {new Date(updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </p>
          )}
        </div>
        <button
          onClick={onGetTip}
          className="bg-white border border-indigo-100 shadow-sm rounded-full px-3 py-1.5 text-xs font-bold text-indigo-600 hover:bg-indigo-50 transition-colors flex items-center gap-1.5"
        >
          <span>💡</span> <span className="hidden sm:inline">Tip</span>
        </button>
      </div>

      {/* RIGHT: Zenny (Voice) + Name */}
      <div className="flex items-center gap-3 flex-row-reverse text-right">
        <ZennyVoice timeframe={timeframe} onAction={onZennyAction || (() => { })} onOptimisticUpdate={onOptimisticUpdate} />
        <div>
          <h1 className="text-lg font-bold text-indigo-900 leading-none">Zenny</h1>
          <p className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest">Money Bestie</p>
        </div>
      </div>
    </header>
  );
}

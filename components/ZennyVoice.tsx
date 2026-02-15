'use client';

import { useCallback, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Loader2, X } from 'lucide-react';
import { ZennyFoxAvatar } from './ZennyFoxAvatar';

type VoiceState = 'idle' | 'listening' | 'processing' | 'speaking';
type Tab = 'speak' | 'type';

interface ZennyVoiceProps {
  timeframe: string;
  onAction: () => void; // refresh dashboard
  onOptimisticUpdate?: (action: ZennyAction, payload: any) => void;
}

type ZennyAction = 'log_spend' | 'add_income' | 'add_bill' | 'question' | 'unknown';
type ZennyKind = 'expense' | 'income' | 'bill' | 'question';

interface ZennyResponse {
  action: ZennyAction;
  kind?: ZennyKind;
  speakText: string;
  payload?: any;
  tips?: string[];
}

function todayISO() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export default function ZennyVoice({ timeframe, onAction, onOptimisticUpdate }: ZennyVoiceProps) {
  const [state, setState] = useState<VoiceState>('idle');
  const [showPanel, setShowPanel] = useState(false);

  const [tab, setTab] = useState<Tab>('speak');
  const [typed, setTyped] = useState('');
  const [transcript, setTranscript] = useState('');

  const [response, setResponse] = useState<ZennyResponse | null>(null);

  // Confirm/edit sheet
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [draft, setDraft] = useState<any>(null); // editable payload
  const [draftAction, setDraftAction] = useState<ZennyAction>('unknown');

  // Use "any" for the ref to avoid conflict with global types if they drift,
  // but strictly we expect SpeechRecognition.
  const recognitionRef = useRef<any>(null);

  const speak = useCallback((text: string) => {
    if (!text || typeof window === 'undefined') return;
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    // Don't set state='speaking' to avoid UI stuck feeling. Just speak in background.
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 1.0;
    u.pitch = 1.1;
    // u.onend = () => setState('idle'); // No longer needed
    // u.onerror = () => setState('idle'); // No longer needed
    window.speechSynthesis.speak(u);
  }, []);

  const openPanel = useCallback(() => {
    setShowPanel(true);
    setResponse(null);
    setTranscript('');
    setTyped('');
    setConfirmOpen(false);
    setDraft(null);
    setDraftAction('unknown');
  }, []);

  const startListening = useCallback(() => {
    if (typeof window === 'undefined') return;

    // browser support check
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      alert('Speech recognition not supported. Try Chrome or Safari.');
      return;
    }

    openPanel();
    setTab('speak');

    const rec = new SR();
    rec.continuous = false;
    rec.interimResults = true;
    rec.lang = 'en-US';

    // SILENCE DETECTION
    const silenceTimer = setTimeout(() => {
      if (state === 'listening' && !transcript) {
        rec.stop();
        setState('idle');
        setTab('type'); // Switch to type
        alert("I didn't hear anything. Try typing!");
      }
    }, 6000); // 6 seconds silence timeout

    rec.onstart = () => setState('listening');

    rec.onresult = (event: any) => {
      clearTimeout(silenceTimer); // We heard something!
      const result = Array.from(event.results).map((r: any) => r[0].transcript).join('');
      setTranscript(result);
    };

    rec.onerror = (event: any) => {
      if (event?.error === 'no-speech') {
        // Just silence, reset to idle without alert
        setState('idle');
        return;
      }
      console.error('Speech error:', event?.error);
      setState('idle');
    };

    rec.onend = () => {
      // do nothing — user taps mic again to stop/submit
      if (state === 'listening') setState('idle');
    };

    recognitionRef.current = rec;
    rec.start();
  }, [openPanel, state]);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
  }, []);

  const runZenny = useCallback(async (text: string) => {
    const clean = text.trim();
    if (!clean) return;

    setState('processing');
    setResponse(null);

    try {
      const res = await fetch('/api/zenny', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript: clean, timeframe }),
      });

      const data: ZennyResponse = await res.json();
      setResponse(data);

      // If it’s a log/add action, open confirm sheet with editable payload
      if ((data.action === 'log_spend' || data.action === 'add_income' || data.action === 'add_bill') && data.payload) {
        setDraftAction(data.action);
        // normalize defaults
        if (data.action === 'log_spend') {
          setDraft({
            amount: data.payload.amount ?? 0,
            category: data.payload.category ?? 'Other',
            date: data.payload.date ?? todayISO(),
            description: data.payload.description ?? clean,
          });
        } else if (data.action === 'add_income') {
          setDraft({
            amount: data.payload.amount ?? 0,
            date: data.payload.date ?? todayISO(),
            description: data.payload.description ?? clean,
          });
        } else if (data.action === 'add_bill') {
          setDraft({
            name: data.payload.name ?? 'Bill',
            amount: data.payload.amount ?? 0,
            due_date: data.payload.due_date ?? todayISO(),
          });
        }
        setConfirmOpen(true);
        setState('idle'); // Essential to enable buttons!
      } else {
        // questions/tips
        speak(data.speakText);
        setState('idle');
      }
    } catch (e) {
      console.error(e);
      setResponse({ action: 'unknown', speakText: 'Something broke. Try again.' });
      setState('idle');
    }
  }, [timeframe, speak]);

  const submitTyped = useCallback(() => {
    openPanel();
    setTab('type');
    if (typed.trim()) runZenny(typed);
  }, [openPanel, typed, runZenny]);

  const handleMicClick = () => {
    if (state === 'listening') {
      stopListening();
      const t = transcript.trim();
      if (t) runZenny(t);
      else setState('idle');
    } else if (state === 'idle' || state === 'speaking') {
      // Allow interrupting speech
      window.speechSynthesis?.cancel();
      startListening();
    }
  };

  const closeAll = () => {
    setShowPanel(false);
    recognitionRef.current?.abort?.();
    window.speechSynthesis?.cancel();
    setState('idle');
    setConfirmOpen(false);
  };

  // ✅ CONFIRM & SAVE LOGIC (FIRE AND FORGET)
  const confirmSave = useCallback(() => {
    if (!draftAction || !draft) return;

    console.log("Confirming save...", draftAction, draft);

    // 1. Optimistic Update
    if (onOptimisticUpdate) {
      onOptimisticUpdate(draftAction, draft);
    }

    // 2. Capture payload for async
    const currentAction = draftAction;
    const currentDraft = { ...draft };

    // 3. Close UI immediately
    setConfirmOpen(false);
    setShowPanel(false); // <--- ADDED: Close the big panel too!
    setDraft(null);
    setTranscript('');
    setTyped('');
    setState('idle');

    // 4. Async Save (Don't await)
    (async () => {
      try {
        let endpoint = '';
        let payload: any = {};

        if (currentAction === 'log_spend') {
          endpoint = '/api/spends';
          payload = {
            amount: Number(currentDraft.amount),
            category: String(currentDraft.category || 'Other'),
            date: String(currentDraft.date || todayISO()),
            description: String(currentDraft.description || ''),
          };
        } else if (currentAction === 'add_income') {
          endpoint = '/api/income';
          payload = {
            amount: Number(currentDraft.amount),
            date: String(currentDraft.date || todayISO()),
            description: String(currentDraft.description || ''),
          };
        } else if (currentAction === 'add_bill') {
          endpoint = '/api/bills';
          payload = {
            name: String(currentDraft.name || 'Bill'),
            amount: Number(currentDraft.amount),
            due_date: String(currentDraft.due_date || todayISO()),
          };
        }

        console.log("Background saving...", endpoint);
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (!res.ok) throw new Error('Failed');

        console.log("Background save success");

        // Final consistency check
        setTimeout(() => onAction(), 1000);

        // Speak
        const msg =
          currentAction === 'add_income'
            ? `Saved +$${payload.amount} income.`
            : currentAction === 'add_bill'
              ? `Saved ${payload.name} bill.`
              : `Saved -$${payload.amount} spend.`;
        speak(msg);

      } catch (e) {
        console.error("Background save failed", e);
        speak("I couldn't save that to the database, but I've noted it temporarily.");
      }
    })();

  }, [draftAction, draft, onAction, onOptimisticUpdate, speak, todayISO]);

  return (
    <>
      {/* Mic button (top-left, inside header) */}
      <motion.button
        onClick={handleMicClick}
        disabled={state === 'processing'}
        className={`relative w-12 h-12 rounded-full shadow-lg flex items-center justify-center transition-all
          ${state === 'listening'
            ? 'bg-red-500'
            : state === 'processing'
              ? 'bg-gray-400'
              : 'bg-[#F5F0FF] hover:bg-[#EEF2FF] border border-[#E8D5F5]'}
        `}
        whileTap={{ scale: 0.92 }}
        title="Talk to Zenny"
      >
        {/* Pulse / waves when listening */}
        {state === 'listening' && (
          <>
            <motion.span
              className="absolute inset-0 rounded-full bg-red-400"
              animate={{ scale: [1, 1.55, 1], opacity: [0.55, 0, 0.55] }}
              transition={{ duration: 1.2, repeat: Infinity }}
            />
            <motion.span
              className="absolute inset-0 rounded-full bg-red-400"
              animate={{ scale: [1, 1.9, 1], opacity: [0.3, 0, 0.3] }}
              transition={{ duration: 1.2, repeat: Infinity, delay: 0.2 }}
            />
          </>
        )}

        {state === 'processing' ? (
          <Loader2 className="w-5 h-5 text-white animate-spin" />
        ) : (
          <ZennyFoxAvatar size="sm" className="w-7 h-7" isListening={state === 'listening'} />
        )}
      </motion.button>

      <AnimatePresence>
        {showPanel && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeAll}
              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] max-w-[360px] bg-white rounded-3xl shadow-2xl border border-gray-100 p-5 z-50 flex flex-col gap-4"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-gray-800">Zenny</span>
                  {state === 'listening' && <span className="text-xs text-red-500 font-medium animate-pulse">Listening…</span>}
                  {state === 'processing' && <span className="text-xs text-indigo-500 font-medium">Thinking…</span>}
                  {state === 'speaking' && <span className="text-xs text-emerald-500 font-medium">Speaking…</span>}
                </div>
                <button onClick={closeAll} className="p-1 rounded-full hover:bg-gray-100">
                  <X className="w-4 h-4 text-gray-400" />
                </button>
              </div>

              {/* Tabs */}
              <div className="flex gap-2 mb-3">
                <button
                  onClick={() => { setTab('speak'); }}
                  className={`flex-1 text-xs font-semibold rounded-xl py-2 ${tab === 'speak' ? 'bg-indigo-50 text-indigo-700' : 'bg-gray-50 text-gray-500'}`}
                >
                  Speak
                </button>
                <button
                  onClick={() => { setTab('type'); }}
                  className={`flex-1 text-xs font-semibold rounded-xl py-2 ${tab === 'type' ? 'bg-indigo-50 text-indigo-700' : 'bg-gray-50 text-gray-500'}`}
                >
                  Type
                </button>
              </div>

              {/* Speak instructions */}
              {tab === 'speak' && (
                <div className="text-xs text-gray-500 mb-3">
                  Tap the fox, say: <span className="font-semibold text-gray-700">“coffee 5”</span> or <span className="font-semibold text-gray-700">“paycheck 600”</span>.
                </div>
              )}

              {/* Type input */}
              {tab === 'type' && (
                <div className="flex gap-2 mb-3">
                  <input
                    value={typed}
                    onChange={(e) => setTyped(e.target.value)}
                    placeholder='Try "coffee 5" or "rent 800 Friday"'
                    className="flex-1 rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-100"
                  />
                  <button
                    onClick={submitTyped}
                    className="px-3 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold"
                  >
                    Go
                  </button>
                </div>
              )}

              {/* Transcript */}
              {transcript && (
                <div className="bg-gray-50 rounded-xl px-3 py-2 mb-3">
                  <p className="text-[11px] text-gray-400 mb-0.5">You said:</p>
                  <p className="text-sm text-gray-700">{transcript}</p>
                </div>
              )}

              {/* Response */}
              {response && (
                <div className="bg-indigo-50 rounded-xl px-3 py-2">
                  <p className="text-sm text-indigo-800">{response.speakText}</p>
                </div>
              )}

              {/* Tips */}
              {response?.tips?.length ? (
                <div className="mt-3 bg-gray-50 rounded-xl p-3">
                  <p className="text-xs font-bold text-gray-600 mb-2">Tips</p>
                  {response.tips.map((t, i) => (
                    <p key={i} className="text-xs text-gray-600 mt-1">• {t}</p>
                  ))}
                  <button
                    onClick={() => speak(response.tips!.join(' '))}
                    className="mt-2 text-xs font-semibold text-indigo-700 underline"
                  >
                    Read out loud
                  </button>
                </div>
              ) : null}

              {/* Confirm sheet */}
              <AnimatePresence>
                {confirmOpen && draft && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    className="mt-4 border border-gray-100 rounded-2xl p-3 bg-white"
                  >
                    <p className="text-xs font-bold text-gray-700 mb-2">Confirm & edit</p>

                    {/* Expense */}
                    {draftAction === 'log_spend' && (
                      <div className="space-y-2">
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="number"
                            value={draft.amount}
                            onChange={(e) => setDraft((d: any) => ({ ...d, amount: e.target.value }))}
                            className="rounded-xl border border-gray-200 px-3 py-2 text-sm"
                            placeholder="Amount"
                          />
                          <select
                            value={draft.category}
                            onChange={(e) => setDraft((d: any) => ({ ...d, category: e.target.value }))}
                            className="rounded-xl border border-gray-200 px-3 py-2 text-sm"
                          >
                            <option>Food</option>
                            <option>Transport</option>
                            <option>Fun</option>
                            <option>Shopping</option>
                            <option>Other</option>
                          </select>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="date"
                            value={draft.date}
                            onChange={(e) => setDraft((d: any) => ({ ...d, date: e.target.value }))}
                            className="rounded-xl border border-gray-200 px-3 py-2 text-sm"
                          />
                          <input
                            value={draft.description}
                            onChange={(e) => setDraft((d: any) => ({ ...d, description: e.target.value }))}
                            className="rounded-xl border border-gray-200 px-3 py-2 text-sm"
                            placeholder="Description"
                          />
                        </div>
                      </div>
                    )}

                    {/* Income */}
                    {draftAction === 'add_income' && (
                      <div className="space-y-2">
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="number"
                            value={draft.amount}
                            onChange={(e) => setDraft((d: any) => ({ ...d, amount: e.target.value }))}
                            className="rounded-xl border border-gray-200 px-3 py-2 text-sm"
                            placeholder="Amount"
                          />
                          <input
                            type="date"
                            value={draft.date}
                            onChange={(e) => setDraft((d: any) => ({ ...d, date: e.target.value }))}
                            className="rounded-xl border border-gray-200 px-3 py-2 text-sm"
                          />
                        </div>
                        <input
                          value={draft.description}
                          onChange={(e) => setDraft((d: any) => ({ ...d, description: e.target.value }))}
                          className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
                          placeholder="Description (Paycheck, allowance…)"
                        />
                      </div>
                    )}

                    {/* Bill */}
                    {draftAction === 'add_bill' && (
                      <div className="space-y-2">
                        <input
                          value={draft.name}
                          onChange={(e) => setDraft((d: any) => ({ ...d, name: e.target.value }))}
                          className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
                          placeholder="Bill name (Rent, Phone…)"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="number"
                            value={draft.amount}
                            onChange={(e) => setDraft((d: any) => ({ ...d, amount: e.target.value }))}
                            className="rounded-xl border border-gray-200 px-3 py-2 text-sm"
                            placeholder="Amount"
                          />
                          <input
                            type="date"
                            value={draft.due_date}
                            onChange={(e) => setDraft((d: any) => ({ ...d, due_date: e.target.value }))}
                            className="rounded-xl border border-gray-200 px-3 py-2 text-sm"
                          />
                        </div>
                      </div>
                    )}

                    <div className="flex gap-2 mt-3">
                      <button
                        onClick={() => setConfirmOpen(false)}
                        className="flex-1 rounded-xl bg-gray-100 text-gray-700 text-sm font-semibold py-2"
                        disabled={state === 'processing'}
                      >
                        Cancel
                      </button>
                      <button
                        onClick={confirmSave}
                        className="flex-1 rounded-xl bg-indigo-600 text-white text-sm font-semibold py-2"
                        disabled={state === 'processing'}
                      >
                        {state === 'processing' ? 'Saving…' : 'Confirm & Save'}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Open panel shortcut: clicking mic should open panel even in type mode */}
      {!showPanel && (
        <button
          onClick={() => {
            openPanel();
            setTab('type');
          }}
          className="hidden"
        />
      )}
    </>
  );
}

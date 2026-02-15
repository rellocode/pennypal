'use client';

import { useState } from 'react';

interface ZennyResponse {
    action: string;
    speakText: string;
    explanation?: string[];
    sources?: string[];
    model?: string;
    debug?: any;
    payload?: Record<string, unknown>;
}

export default function ZennyType({
    timeframe,
    onAction,
}: {
    timeframe: string;
    onAction: () => void;
}) {
    const [text, setText] = useState('');
    const [loading, setLoading] = useState(false);
    const [response, setResponse] = useState<ZennyResponse | null>(null);
    const [pendingAction, setPendingAction] = useState<ZennyResponse | null>(null);

    const [status, setStatus] = useState<string | null>(null);

    function speak(text: string, sources?: string[]) {
        if (!window.speechSynthesis) return;
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        if (sources && sources.length > 0) {
            utterance.text += ". Tips: " + sources.slice(0, 2).join(". ");
        }
        utterance.rate = 1.1;
        window.speechSynthesis.speak(utterance);
    }

    async function handleConfirm() {
        if (!pendingAction || !pendingAction.payload) return;
        setLoading(true);
        setStatus(null);
        try {
            const map: Record<string, string> = {
                log_spend: '/api/spends',
                add_income: '/api/income',
                add_bill: '/api/bills',
            };
            const url = map[pendingAction.action];
            if (url) {
                const res = await fetch(url, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(pendingAction.payload),
                });

                const json = await res.json().catch(() => ({}));

                if (res.ok) {
                    setStatus('Saved ✅');
                    // CRITICAL: Refresh Dashboard
                    onAction();

                    setPendingAction(null);
                    setResponse(null);
                    setText('');
                    setTimeout(() => setStatus(null), 3000);
                } else if (res.status === 401) {
                    setStatus('You’re not signed in. Use demo seed or login.');
                } else {
                    setStatus(`Error: ${json.error || 'Failed to save'}`);
                }
            }
        } catch (e: any) {
            setStatus(`Error: ${e.message}`);
        } finally {
            setLoading(false);
        }
    }

    async function run() {
        if (!text.trim()) return;
        setLoading(true);
        setStatus(null);
        try {
            const res = await fetch('/api/zenny', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ transcript: text.trim(), timeframe }),
            });

            if (res.status === 401) {
                setStatus('You’re not signed in. Use demo seed or login.');
                return;
            }

            const data = await res.json();
            console.log('Zenny response:', data);
            setResponse(data);

            if (data.speakText) {
                speak(data.speakText, data.sources);
            }

            if (['log_spend', 'add_income', 'add_bill'].includes(data.action)) {
                setPendingAction(data);
            }
        } catch (e: any) {
            setStatus(`Error: ${e.message}`);
        } finally {
            setLoading(false);
        }
    }

    if (pendingAction) {
        return (
            <div className="space-y-3">
                <div className="bg-emerald-50 rounded-xl p-3 border border-emerald-100">
                    <p className="text-[10px] text-emerald-600 uppercase font-bold tracking-wider mb-1">Confirm draft</p>
                    <div className="text-xs text-emerald-800 space-y-1">
                        {pendingAction.action === 'log_spend' && (
                            <>
                                <p>💰 ${(pendingAction.payload as any)?.amount} on {(pendingAction.payload as any)?.category}</p>
                            </>
                        )}
                        {pendingAction.action === 'add_income' && (
                            <>
                                <p>💵 ${(pendingAction.payload as any)?.amount}</p>
                            </>
                        )}
                        {pendingAction.action === 'add_bill' && (
                            <>
                                <p>📅 {(pendingAction.payload as any)?.name} (${(pendingAction.payload as any)?.amount})</p>
                            </>
                        )}
                    </div>
                </div>
                {status && <p className="text-[10px] text-red-500 font-medium">{status}</p>}
                <div className="flex gap-2">
                    <button
                        onClick={handleConfirm}
                        disabled={loading}
                        className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-2 rounded-xl transition-all active:scale-95 disabled:opacity-50"
                    >
                        {loading ? '...' : 'Confirm'}
                    </button>
                    <button
                        onClick={() => {
                            setPendingAction(null);
                            setResponse(null);
                            setStatus(null);
                        }}
                        className="flex-1 bg-gray-100 text-gray-500 text-xs font-bold py-2 rounded-xl transition-all"
                    >
                        Edit
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-2 text-left">
            <div className="flex gap-2">
                <input
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && run()}
                    placeholder='Try: "coffee $5"'
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-300"
                />
                <button
                    onClick={run}
                    disabled={loading}
                    className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-2 text-sm font-semibold disabled:opacity-60 transition-all active:scale-95"
                >
                    {loading ? '…' : 'Go'}
                </button>
            </div>
            {status && <p className="text-[10px] text-indigo-600 font-medium px-1">{status}</p>}
            {response && (
                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <p className="text-[11px] text-indigo-700 px-1 font-medium">{response.speakText}</p>
                        {response.model && (
                            <span className="text-[8px] text-gray-400">
                                {response.model} ({(response.debug as any)?.latency_ms}ms)
                            </span>
                        )}
                    </div>
                    {response.sources && response.sources.length > 0 && (
                        <div className="space-y-1">
                            {response.sources.map((tip, i) => (
                                <div key={i} className="bg-indigo-50 p-2 rounded-lg text-[10px] text-indigo-900">
                                    💡 {tip}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

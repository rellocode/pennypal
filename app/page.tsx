'use client';

import { useEffect, useState, useCallback } from 'react';
import Header from '@/components/Header';
import HeroCard from '@/components/HeroCard';
import ThisWeekCard from '@/components/ThisWeekCard';
import UpcomingBillsCard from '@/components/UpcomingBillsCard';
import HowToUse from '@/components/HowToUse';
import FAQ from '@/components/FAQ';
import ZennyBubble from '@/components/ZennyBubble';
import { BackgroundBlobs } from '@/components/BackgroundBlobs';

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);
  const [timeframe, setTimeframe] = useState('untilPayday');

  // Tip Modal State
  const [showTip, setShowTip] = useState(false);
  const [currentTip, setCurrentTip] = useState('');

  // Add Bill Modal State
  const [showAddBill, setShowAddBill] = useState(false);
  const [newBill, setNewBill] = useState({ name: '', amount: '', due: '' });

  // ✅ ALWAYS-FRESH FETCH: no-store + cache-buster
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(
        `/api/dashboard?timeframe=${encodeURIComponent(timeframe)}&t=${Date.now()}`,
        { cache: 'no-store' }
      );
      const json = await res.json();
      setData(json);
    } catch (e) {
      console.error('Dashboard fetch failed', e);
    } finally {
      setLoading(false);
    }
  }, [timeframe]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Delete spend + refresh
  const handleDeleteSpend = async (id: string) => {
    if (!confirm('Delete this entry?')) return;
    try {
      await fetch(`/api/spends?id=${id}`, { method: 'DELETE' });
      await fetchData();
    } catch (e) {
      alert('Failed to delete');
    }
  };

  // ✅ OPTIMISTIC UPDATE HANDLER
  const handleOptimisticUpdate = (action: string, payload: any) => {
    console.log("Optimistic Update:", action, payload);
    const newItem = {
      id: 'temp-' + Date.now(), // Temp ID
      category: payload.category || 'Other',
      description: payload.description || (action === 'add_bill' ? payload.name : 'Unknown'),
      amount: Number(payload.amount),
      date: payload.date || payload.due_date || new Date().toISOString().split('T')[0],
      type: action === 'add_income' ? 'income' : 'expense',
      created_at: new Date().toISOString()
    };

    setData((prev: any) => {
      if (!prev) return prev;
      const newActivity = [newItem, ...(prev.recentActivity || [])];

      let newOut = prev.thisWeek?.outTotal || 0;
      let newIn = prev.thisWeek?.inTotal || 0;
      let newSafe = prev.safeToSpend || 0;

      if (action === 'log_spend') {
        newOut += newItem.amount;
        newSafe -= newItem.amount;
      } else if (action === 'add_income') {
        newIn += newItem.amount;
        newSafe += newItem.amount;
      }

      return {
        ...prev,
        safeToSpend: newSafe,
        thisWeek: {
          ...prev.thisWeek,
          outTotal: newOut,
          inTotal: newIn,
        },
        recentActivity: newActivity
      };
    });
  };

  // ✅ TIP HANDLER (SMART)
  const handleTip = async () => {
    setCurrentTip("Thinking of a tip...");
    setShowTip(true);

    try {
      const res = await fetch('/api/tips', { method: 'POST' });
      const data = await res.json();
      const t = data.tip || "Save money, live better!";

      setCurrentTip(t);

      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(t);
        window.speechSynthesis.speak(u);
      }
    } catch (e) {
      setCurrentTip("Make sure to spend less than you earn!");
    }
  };

  const handleManualAddBill = async () => {
    if (!newBill.name || !newBill.amount || !newBill.due) return alert("Please fill all fields");

    const payload = {
      name: newBill.name,
      amount: Number(newBill.amount),
      due_date: newBill.due
    };

    // Optimistic
    handleOptimisticUpdate('add_bill', payload);
    setShowAddBill(false);
    setNewBill({ name: '', amount: '', due: '' });

    try {
      await fetch('/api/bills', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      setTimeout(fetchData, 1000);
    } catch (e) {
      alert("Failed to save bill");
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#FAFAFA] flex justify-center font-sans text-gray-900">
      <div className="w-full max-w-[390px] relative min-h-screen flex flex-col p-5 bg-gradient-to-b from-[#F9F7FC] to-[#FFFFFF]">
        <BackgroundBlobs />

        {/* ✅ Always trigger a refresh after Zenny saves */}
        <Header
          updatedAt={data?.trust?.updatedAt}
          timeframe={timeframe}
          onZennyAction={() => {
            console.log("Refreshing dashboard data...");
            fetchData();
            setTimeout(() => fetchData(), 1000);
            setTimeout(() => fetchData(), 3000);
          }}
          onOptimisticUpdate={handleOptimisticUpdate}
          onGetTip={handleTip}
        />

        <main className="flex-1 relative z-10 pb-20 space-y-6">
          <HeroCard
            data={data?.safeToSpend}
            onTimeframeChange={setTimeframe}
            loading={loading}
            nextBill={data?.nextBill}
          />

          <div className="grid grid-cols-2 gap-3">
            <ThisWeekCard
              categories={data?.thisWeek?.categories || []}
              income={data?.thisWeek?.inTotal || 0}
              spend={data?.thisWeek?.outTotal || 0}
              loading={loading}
            />
            <UpcomingBillsCard
              bills={data?.upcomingBills || []}
              loading={loading}
              onAddBill={() => setShowAddBill(true)}
            />
          </div>

          <HowToUse />

          {/* Restored FAQ Section */}
          <FAQ />

          {/* Recent Activity (Unified) */}
          <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-50">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">
              Recent Activity
            </h3>

            <div className="space-y-4">
              {(!data?.recentActivity || data?.recentActivity?.length === 0) && (
                <p className="text-xs text-center text-gray-400 py-4">No recent activity.</p>
              )}

              {data?.recentActivity?.map((item: any) => {
                const isIncome = item.type === 'income';
                return (
                  <div key={item.id} className="flex justify-between items-center group">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-xl ${isIncome ? 'bg-emerald-50 text-emerald-500' : 'bg-indigo-50 text-indigo-500'}`}>
                        <span className="text-xs font-bold">{isIncome ? '💵' : '$'}</span>
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-800">
                          {item.description || item.category}
                        </p>
                        <p className="text-[10px] text-gray-400">{item.date}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className={`text-sm font-bold ${isIncome ? 'text-emerald-500' : 'text-gray-800'}`}>
                        {isIncome ? '+' : '-'}${item.amount}
                      </span>
                      {/* Delete logic: only support spends for now or safe delete */}
                      {!isIncome && (
                        <button
                          onClick={() => handleDeleteSpend(item.id)}
                          className="opacity-0 group-hover:opacity-100 p-1 bg-red-50 text-red-400 rounded hover:bg-red-100 transition-all text-xs"
                          title="Delete"
                        >
                          –
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </main>

        <ZennyBubble />

        {/* Footer Caption */}
        <div className="pb-8 pt-4 text-center">
          <p className="text-[10px] text-gray-400 font-medium uppercase tracking-widest">Your money, made simple.</p>
        </div>
      </div>

      {/* TIP MODAL */}
      {showTip && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/20 backdrop-blur-sm" onClick={() => setShowTip(false)}>
          <div className="bg-white rounded-3xl p-6 max-w-xs shadow-2xl border border-indigo-100 relative" onClick={e => e.stopPropagation()}>
            <button
              onClick={() => setShowTip(false)}
              className="absolute top-3 right-3 p-1 rounded-full text-gray-400 hover:bg-gray-100"
            >
              ✕
            </button>
            <div className="flex flex-col items-center text-center gap-3">
              <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center text-2xl">💡</div>
              <h3 className="text-lg font-bold text-indigo-900">Money Tip</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                {currentTip}
              </p>
              <button
                onClick={() => setShowTip(false)}
                className="mt-2 w-full py-2 bg-indigo-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-indigo-200"
              >
                Got it!
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD BILL MODAL */}
      {showAddBill && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/20 backdrop-blur-sm" onClick={() => setShowAddBill(false)}>
          <div className="bg-white rounded-3xl p-6 w-full max-w-xs shadow-2xl border border-indigo-100" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-indigo-900 mb-4">Add Bill</h3>
            <div className="space-y-3">
              <input
                placeholder="Bill Name (e.g. Rent)"
                className="w-full p-3 rounded-xl border border-gray-200 text-sm"
                value={newBill.name}
                onChange={e => setNewBill({ ...newBill, name: e.target.value })}
              />
              <input
                type="number"
                placeholder="Amount ($)"
                className="w-full p-3 rounded-xl border border-gray-200 text-sm"
                value={newBill.amount}
                onChange={e => setNewBill({ ...newBill, amount: e.target.value })}
              />
              <input
                type="date"
                className="w-full p-3 rounded-xl border border-gray-200 text-sm"
                value={newBill.due}
                onChange={e => setNewBill({ ...newBill, due: e.target.value })}
              />
              <button
                onClick={handleManualAddBill}
                className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold font-sm mt-2"
              >
                Save Bill
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

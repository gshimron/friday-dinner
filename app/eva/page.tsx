"use client";

import { useEffect, useState, useRef } from "react";
import { supabase } from "@/lib/supabase";

type Request = {
  id: string;
  created_at: string;
  family_member: string;
  dishes: string[];
  note: string | null;
};

function playBeep() {
  try {
    const ctx = new AudioContext();
    const notes = [523, 659, 784];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.15);
      gain.gain.setValueAtTime(0.3, ctx.currentTime + i * 0.15);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.15 + 0.3);
      osc.start(ctx.currentTime + i * 0.15);
      osc.stop(ctx.currentTime + i * 0.15 + 0.3);
    });
  } catch {}
}

export default function EvaPage() {
  const [requests, setRequests] = useState<Request[]>([]);
  const [newAlert, setNewAlert] = useState<string | null>(null);
  const isFirstLoad = useRef(true);

  useEffect(() => {
    // Load existing requests
    supabase
      .from("friday_requests")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (data) setRequests(data);
        isFirstLoad.current = false;
      });

    // Real-time subscription
    const channel = supabase
      .channel("friday_requests")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "friday_requests" },
        (payload) => {
          const newRow = payload.new as Request;
          setRequests(prev => [newRow, ...prev]);
          setNewAlert(newRow.family_member);
          playBeep();
          setTimeout(() => setNewAlert(null), 5000);
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  // Tally all dishes across all requests
  const dishTotals: Record<string, number> = {};
  for (const req of requests) {
    for (const dish of req.dishes) {
      dishTotals[dish] = (dishTotals[dish] || 0) + 1;
    }
  }
  const sortedDishes = Object.entries(dishTotals).sort((a, b) => b[1] - a[1]);

  async function clearAll() {
    if (!confirm("למחוק את כל הבקשות?")) return;
    await supabase.from("friday_requests").delete().neq("id", "00000000-0000-0000-0000-000000000000");
    setRequests([]);
  }

  return (
    <div dir="rtl" className="min-h-screen bg-[#FFF8F0] px-4 py-10">
      <div className="max-w-lg mx-auto">

        {/* New request alert */}
        {newAlert && (
          <div className="fixed top-4 right-4 left-4 max-w-sm mx-auto bg-[#FF7043] text-white px-5 py-4 rounded-2xl shadow-lg z-50 text-center font-bold animate-pulse">
            🔔 {newAlert} שלח/ה בקשה חדשה!
          </div>
        )}

        {/* Header */}
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">👩‍🍳</div>
          <h1 className="text-3xl font-bold text-[#333] mb-1">שלום אווה!</h1>
          <p className="text-[#888] text-sm">הבקשות של המשפחה לארוחת שישי</p>
        </div>

        {requests.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#FFE0B2] p-10 text-center text-[#AAA]">
            <div className="text-4xl mb-3">🕐</div>
            <p>עוד אין בקשות</p>
          </div>
        ) : (
          <>
            {/* Dish totals summary */}
            <div className="bg-white rounded-2xl border border-[#FFE0B2] p-6 mb-6">
              <h2 className="text-base font-bold text-[#333] mb-4">📊 סיכום מנות</h2>
              <div className="flex flex-col gap-2">
                {sortedDishes.map(([dish, count]) => (
                  <div key={dish} className="flex items-center justify-between">
                    <span className="text-sm text-[#333]">{dish}</span>
                    <span className="bg-[#FF7043] text-white text-xs font-bold px-3 py-1 rounded-full">
                      {count} {count === 1 ? "בקשה" : "בקשות"}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Individual requests */}
            <div className="bg-white rounded-2xl border border-[#FFE0B2] p-6 mb-6">
              <h2 className="text-base font-bold text-[#333] mb-4">👨‍👩‍👧‍👦 בקשות לפי אדם</h2>
              <div className="flex flex-col gap-4">
                {requests.map(req => (
                  <div key={req.id} className="border border-[#EEE] rounded-xl p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold text-[#333]">{req.family_member}</span>
                      <span className="text-xs text-[#AAA]">
                        {new Date(req.created_at).toLocaleTimeString("he-IL", { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1 mb-2">
                      {req.dishes.map(dish => (
                        <span key={dish} className="bg-[#FFF3EE] text-[#E64A19] text-xs font-semibold px-2 py-1 rounded-lg">
                          {dish}
                        </span>
                      ))}
                    </div>
                    {req.note && (
                      <p className="text-xs text-[#888] mt-1">💬 {req.note}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={clearAll}
              className="w-full py-3 rounded-xl border-2 border-[#EEE] text-[#AAA] text-sm font-semibold hover:border-red-300 hover:text-red-400 transition-colors"
            >
              🗑️ נקה את כל הבקשות
            </button>
          </>
        )}
      </div>
    </div>
  );
}

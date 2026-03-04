"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";

const FAMILY_MEMBERS = ["גיא", "מיכאלה", "זוהרה", "ליאב"];

const DISHES = [
  "שניצל",
  "אורז",
  "תפוחי אדמה בתנור",
  "מרק עוף",
  "עוף צלוי",
  "קציצות",
  "סלט ירקות",
  "חלה",
  "פסטה",
  "ירקות מוקפצים",
];

export default function Home() {
  const [name, setName] = useState("");
  const [selectedDishes, setSelectedDishes] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function toggleDish(dish: string) {
    setSelectedDishes(prev =>
      prev.includes(dish) ? prev.filter(d => d !== dish) : [...prev, dish]
    );
  }

  async function handleSubmit() {
    if (!name) { setError("נא לבחור שם"); return; }
    if (selectedDishes.length === 0) { setError("נא לבחור לפחות מנה אחת"); return; }

    setLoading(true);
    setError("");

    const { error: dbError } = await supabase.from("friday_requests").insert([{
      family_member: name,
      dishes: selectedDishes,
      note: note.trim() || null,
    }]);

    setLoading(false);

    if (dbError) {
      setError("שגיאה בשליחה, נסה שוב");
      return;
    }

    // Send email notification to Eva
    fetch("/api/notify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ family_member: name, dishes: selectedDishes, note }),
    });

    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div dir="rtl" className="min-h-screen bg-[#FFF8F0] flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-md border border-[#FFE0B2] p-10 max-w-md w-full text-center">
          <div className="text-6xl mb-4">🎉</div>
          <h1 className="text-2xl font-bold text-[#333] mb-2">הבקשה נשלחה!</h1>
          <p className="text-[#555] text-sm mb-6">
            <span className="font-semibold">{name}</span> ביקש/ה:{" "}
            {selectedDishes.join("، ")}
          </p>
          <button
            onClick={() => { setSubmitted(false); setName(""); setSelectedDishes([]); setNote(""); }}
            className="bg-[#FF7043] text-white px-6 py-3 rounded-full text-sm font-semibold hover:bg-[#E64A19] transition-colors"
          >
            שליחה נוספת
          </button>
        </div>
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen bg-[#FFF8F0] px-4 py-10">
      <div className="max-w-md mx-auto">

        {/* Header */}
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🍽️</div>
          <h1 className="text-3xl font-bold text-[#333] mb-1">ארוחת שישי</h1>
          <p className="text-[#888] text-sm">שלחו את הבקשות שלכם לאמא אווה</p>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-2xl shadow-md border border-[#FFE0B2] p-6">

          {/* Name selector */}
          <div className="mb-5">
            <label className="block text-sm font-semibold text-[#333] mb-2">מי אתה/את?</label>
            <select
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full border border-[#DDD] rounded-xl px-4 py-3 text-[#333] bg-white text-sm focus:outline-none focus:border-[#FF7043]"
            >
              <option value="">-- בחר/י שם --</option>
              {FAMILY_MEMBERS.map(m => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

          {/* Dishes */}
          <div className="mb-5">
            <label className="block text-sm font-semibold text-[#333] mb-2">
              מה תרצה/י לאכול? (ניתן לבחור כמה)
            </label>
            <div className="flex flex-col gap-2">
              {DISHES.map(dish => (
                <button
                  key={dish}
                  type="button"
                  onClick={() => toggleDish(dish)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-sm text-right transition-all ${
                    selectedDishes.includes(dish)
                      ? "border-[#FF7043] bg-[#FFF3EE] text-[#E64A19] font-semibold"
                      : "border-[#EEE] text-[#555] hover:border-[#FF7043]"
                  }`}
                >
                  <span className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                    selectedDishes.includes(dish) ? "border-[#FF7043] bg-[#FF7043]" : "border-[#CCC]"
                  }`}>
                    {selectedDishes.includes(dish) && <span className="text-white text-xs font-bold">✓</span>}
                  </span>
                  {dish}
                </button>
              ))}
            </div>
          </div>

          {/* Note */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-[#333] mb-2">הערה לאמא (אופציונלי)</label>
            <textarea
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="לדוגמה: בלי שום, עם הרבה רוטב..."
              rows={2}
              className="w-full border border-[#DDD] rounded-xl px-4 py-3 text-sm text-[#333] resize-none focus:outline-none focus:border-[#FF7043]"
            />
          </div>

          {error && <p className="text-red-500 text-sm mb-4 text-center">{error}</p>}

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full bg-[#FF7043] text-white py-4 rounded-xl font-bold text-base hover:bg-[#E64A19] transition-colors disabled:opacity-50"
          >
            {loading ? "שולח..." : "📨 שלח לאמא אווה"}
          </button>
        </div>
      </div>
    </div>
  );
}

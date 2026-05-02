"use client";

import { useState, useRef } from "react";

interface ChordsResult {
  chords: string;
  hasBarre: boolean;
  songName: string;
}

export default function Home() {
  const [songName, setSongName] = useState("");
  const [result, setResult] = useState<ChordsResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  async function fetchChords(withCapo = false) {
    if (!songName.trim()) {
      setError("אנא הכנס שם שיר");
      inputRef.current?.focus();
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/chords", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ songName: songName.trim(), withCapo }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "שגיאה בלתי צפויה");
        return;
      }
      setResult(data);
    } catch {
      setError("שגיאת רשת. אנא נסה שוב.");
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setResult(null);
    setError("");
    setSongName("");
    setTimeout(() => inputRef.current?.focus(), 0);
  }

  return (
    <main dir="rtl" className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-orange-600 to-amber-500 shadow-lg">
        <div className="max-w-3xl mx-auto px-4 py-6 flex items-center gap-3">
          <span className="text-4xl">🎸</span>
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight">
              אקורדים לשירים ישראליים
            </h1>
            <p className="text-orange-100 text-sm mt-0.5">
              הכנס שם שיר וקבל אקורדים לגיטרה
            </p>
          </div>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        {/* Search card */}
        <div className="bg-white rounded-2xl shadow-md p-6">
          <label htmlFor="song-input" className="block text-gray-700 font-semibold mb-2 text-lg">
            שם השיר
          </label>
          <div className="flex gap-3">
            <input
              id="song-input"
              ref={inputRef}
              type="text"
              value={songName}
              onChange={(e) => setSongName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && fetchChords()}
              placeholder="לדוגמה: מה אהבתי, שיר לשלום, ירושלים של זהב..."
              className="flex-1 border border-gray-300 rounded-xl px-4 py-3 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent text-right text-base"
              disabled={loading}
              autoFocus
            />
            <button
              onClick={() => fetchChords()}
              disabled={loading || !songName.trim()}
              className="bg-orange-500 hover:bg-orange-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-bold px-6 py-3 rounded-xl transition-colors duration-150 whitespace-nowrap shadow-sm"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <Spinner /> טוען...
                </span>
              ) : (
                "חפש אקורדים"
              )}
            </button>
          </div>
          {error && <p className="mt-2 text-red-500 text-sm font-medium">{error}</p>}
        </div>

        {/* Results */}
        {result && (
          <div className="space-y-4">
            {/* Barre chord alert */}
            {result.hasBarre && (
              <div className="bg-amber-50 border border-amber-300 rounded-2xl p-5 shadow-sm">
                <div className="flex items-start gap-3">
                  <span className="text-2xl">⚠️</span>
                  <div className="flex-1">
                    <p className="font-bold text-amber-800 text-base">
                      השיר מכיל אקורדי גשר (בר)
                    </p>
                    <p className="text-amber-700 text-sm mt-1">
                      רוצה גרסה קלה יותר עם קאפו? אפשר לנגן את אותם צלילים עם אקורדים פתוחים!
                    </p>
                    <button
                      onClick={() => fetchChords(true)}
                      disabled={loading}
                      className="mt-3 bg-amber-500 hover:bg-amber-600 disabled:bg-gray-300 text-white font-bold px-5 py-2.5 rounded-xl text-sm transition-colors duration-150 shadow-sm"
                    >
                      {loading ? (
                        <span className="flex items-center gap-2"><Spinner /> טוען...</span>
                      ) : (
                        "🎸 קבל גרסה קלה עם קאפו"
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Chords display */}
            <div className="bg-white rounded-2xl shadow-md overflow-hidden">
              <div className="bg-gradient-to-r from-orange-500 to-amber-500 px-6 py-4 flex items-center justify-between">
                <h2 className="text-white font-bold text-xl">{result.songName}</h2>
                <button onClick={reset} className="text-orange-100 hover:text-white text-sm underline transition-colors">
                  חיפוש חדש
                </button>
              </div>
              <div className="p-6">
                <pre className="whitespace-pre-wrap font-mono text-sm leading-relaxed text-gray-800">
                  {result.chords}
                </pre>
              </div>
            </div>

            {/* No barre message */}
            {!result.hasBarre && (
              <div className="bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center gap-3 shadow-sm">
                <span className="text-2xl">✅</span>
                <p className="text-green-700 font-medium text-sm">
                  השיר מכיל רק אקורדים פתוחים — אין צורך בקאפו!
                </p>
              </div>
            )}
          </div>
        )}

        {/* Tips */}
        {!result && !loading && (
          <div className="bg-white rounded-2xl shadow-md p-6">
            <h3 className="font-bold text-gray-700 mb-3 text-base">💡 טיפים לשימוש</h3>
            <ul className="space-y-2 text-gray-600 text-sm">
              {[
                "הכנס שם שיר או שם שיר + אמן לתוצאה מדויקת יותר",
                "אם השיר מכיל אקורדי בר (F, Bm, C#m...) תקבל הצעה לגרסה קלה",
                "הגרסה הקלה משתמשת בקאפו כדי לנגן בעזרת אקורדים פתוחים",
                "אקורדים פתוחים קלים: Am, G, Em, D, C, E, A",
              ].map((tip, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-orange-400 font-bold mt-0.5">•</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </main>
  );
}

function Spinner() {
  return (
    <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 22 6.477 22 12h-4z" />
    </svg>
  );
}

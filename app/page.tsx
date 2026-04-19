"use client";
import { useState } from "react";

export default function PTSDSafetyPage() {
  const [triggers, setTriggers] = useState("");
  const [safetyNeeds, setSafetyNeeds] = useState("");
  const [distressLevel, setDistressLevel] = useState("7");
  const [groundingType, setGroundingType] = useState("5-4-3-2-1");
  const [mode, setMode] = useState<"grounding" | "safetyPlan" | "trigger">("grounding");
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [safetyPlan, setSafetyPlan] = useState<string | null>(null);
  const [savedGroundings, setSavedGroundings] = useState<string[]>([]);
  const [crisisModal, setCrisisModal] = useState(false);

  const callGenerate = async (action: string) => {
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, triggers, safetyNeeds, distressLevel, groundingType }),
      });
      const data = await res.json();
      setResult(data.result || data.error);
      if (data.result) {
        if (action === "safetyPlan") setSafetyPlan(data.result);
        if (action === "groundingScript") setSavedGroundings(prev => [...prev, data.result]);
      }
    } catch {
      setResult("Something went wrong. Please try again.");
    }
    setLoading(false);
  };

  const GROUNDING_TYPES = [
    { key: "5-4-3-2-1", label: "5-4-3-2-1 Sensory", desc: "Name 5 things you see, 4 you hear, 3 you feel, 2 you smell, 1 you taste" },
    { key: "bodyScan", label: "Body Scan", desc: "Slowly notice sensations from head to toe" },
    { key: "breathing", label: "Deep Breathing", desc: "Box breathing or 4-7-8 technique" },
    { key: "safePlace", label: "Safe Place Visualization", desc: "Imagine a calm, safe environment" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 text-white">
      <div className="max-w-4xl mx-auto px-4 py-10">
        <div className="text-center mb-10">
          <div className="text-5xl mb-4">🛡️</div>
          <h1 className="text-3xl font-bold text-white mb-2">PTSD Safety Plan & Grounding</h1>
          <p className="text-gray-400">Grounding techniques and safety planning — designed for moments of distress</p>
        </div>

        {/* Immediate Distress — Quick Access */}
        <div className="bg-gradient-to-r from-indigo-900/60 to-purple-900/60 border border-indigo-600/40 rounded-2xl p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-bold text-white">🚨 Need Help Right Now?</h2>
              <p className="text-indigo-200 text-sm mt-1">Instant grounding techniques</p>
            </div>
            <button onClick={() => setCrisisModal(true)}
              className="bg-red-600 hover:bg-red-500 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-colors">
              Crisis Resources
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {GROUNDING_TYPES.map(g => (
              <button
                key={g.key}
                onClick={() => { setGroundingType(g.key); setMode("grounding"); callGenerate("groundingScript"); }}
                className="bg-indigo-800/60 hover:bg-indigo-700/60 text-white px-4 py-3 rounded-xl text-sm text-left border border-indigo-600/30 transition-colors"
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>

        {/* Setup */}
        <div className="bg-gray-800/60 border border-gray-700 rounded-2xl p-6 mb-6">
          <h2 className="text-lg font-semibold text-indigo-300 mb-4">Personalize Your Tools</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="text-sm text-gray-400 mb-1 block">Known Triggers</label>
              <input value={triggers} onChange={e => setTriggers(e.target.value)}
                placeholder="e.g., Loud noises, being alone at night..."
                className="w-full bg-gray-900 border border-gray-700 rounded-xl p-3 text-white placeholder-gray-500 text-sm" />
            </div>
            <div>
              <label className="text-sm text-gray-400 mb-1 block">Safety Needs</label>
              <input value={safetyNeeds} onChange={e => setSafetyNeeds(e.target.value)}
                placeholder="e.g., Need to feel grounded, contact someone..."
                className="w-full bg-gray-900 border border-gray-700 rounded-xl p-3 text-white placeholder-gray-500 text-sm" />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <label className="text-sm text-gray-400">Distress Level:</label>
            <input type="range" min="1" max="10" value={distressLevel}
              onChange={e => setDistressLevel(e.target.value)}
              className="flex-1 accent-indigo-500" />
            <span className="text-white w-6 text-center">{distressLevel}</span>
          </div>
        </div>

        {/* Mode Selector */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {[
            { key: "grounding", label: "🌊 Grounding Script", desc: "Personalized sensory grounding for distress" },
            { key: "safetyPlan", label: "🗺️ Safety Plan Builder", desc: "Build your comprehensive safety plan" },
          ].map(action => (
            <button
              key={action.key}
              onClick={() => { setMode(action.key as "grounding" | "safetyPlan"); setResult(null); }}
              className={`p-5 rounded-2xl text-left border transition-colors ${
                mode === action.key
                  ? "bg-indigo-700 border-indigo-500"
                  : "bg-gray-800 border-gray-700 hover:bg-gray-700"
              }`}
            >
              <div className="text-lg font-bold text-white mb-1">{action.label}</div>
              <div className="text-sm text-gray-400">{action.desc}</div>
            </button>
          ))}
        </div>

        <button onClick={() => callGenerate(mode === "grounding" ? "groundingScript" : "safetyPlan")}
          disabled={loading}
          className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-900 text-white px-8 py-3 rounded-xl font-medium transition-colors mb-4">
          {loading ? "Generating..." : mode === "grounding" ? "🌊 Generate Grounding Script" : "🗺️ Build Safety Plan"}
        </button>

        {/* Result */}
        {result && (
          <div className="bg-gray-800/80 border border-indigo-500/30 rounded-2xl p-6 mb-6">
            <div className="text-sm text-indigo-400 font-semibold mb-3">
              {mode === "grounding" ? "🌊 Grounding Script" : "🗺️ Your Safety Plan"}
            </div>
            <div className="text-gray-200 whitespace-pre-wrap leading-relaxed">{result}</div>
          </div>
        )}

        {/* Saved Groundings */}
        {savedGroundings.length > 0 && (
          <div className="bg-gray-800/40 border border-gray-700 rounded-xl p-5 mb-6">
            <h3 className="text-white font-semibold mb-3">🆘 Your Grounding Scripts</h3>
            {savedGroundings.map((g, i) => (
              <div key={i} className="text-gray-300 text-sm border-b border-gray-700 pb-3 mb-3 whitespace-pre-wrap">{g}</div>
            ))}
          </div>
        )}

        {/* Crisis Modal */}
        {crisisModal && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6 max-w-md">
              <h3 className="text-xl font-bold text-white mb-3">🆘 Crisis Resources</h3>
              <p className="text-gray-300 text-sm mb-4">If you are in immediate danger, call 911. You deserve support.</p>
              <div className="space-y-2 text-sm">
                <div className="bg-gray-700 p-3 rounded-lg"><span className="text-white font-semibold">988 Suicide & Crisis Lifeline:</span> <span className="text-cyan-300">Call or text 988</span></div>
                <div className="bg-gray-700 p-3 rounded-lg"><span className="text-white font-semibold">Crisis Text Line:</span> <span className="text-cyan-300">Text HOME to 741741</span></div>
                <div className="bg-gray-700 p-3 rounded-lg"><span className="text-white font-semibold">Veterans Crisis Line:</span> <span className="text-cyan-300">988 (press 1)</span></div>
                <div className="bg-gray-700 p-3 rounded-lg"><span className="text-white font-semibold">RAINN (sexual assault):</span> <span className="text-cyan-300">1-800-656-4673</span></div>
              </div>
              <button onClick={() => setCrisisModal(false)} className="mt-4 bg-gray-700 hover:bg-gray-600 text-white px-6 py-2 rounded-xl w-full">Close</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

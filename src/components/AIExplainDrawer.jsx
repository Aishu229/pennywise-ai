import React from 'react';
import { Sparkles, X, Lightbulb, Scale, CheckCircle2, Info } from 'lucide-react';

export default function AIExplainDrawer({ open, onClose, title, data }) {
  if (!open || !data) return null;

  const toneBox = {
    emerald: 'bg-emerald-50 border-emerald-200/70 text-emerald-900',
    amber: 'bg-amber-50 border-amber-200/70 text-amber-900',
    rose: 'bg-rose-50 border-rose-200/70 text-rose-900',
    blue: 'bg-sky-50 border-sky-200/70 text-sky-900',
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-md bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col animate-slide-in-right"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-slate-900 text-white px-6 py-5 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
                Contextual AI Explain
              </p>
              <h3 className="text-base font-bold leading-snug mt-0.5">{title}</h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
            aria-label="Close AI panel"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
            <p className="text-sm font-bold text-slate-900 leading-snug">{data.headline}</p>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">{data.summary}</p>
          </div>

          {data.insights?.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                <Lightbulb className="w-3.5 h-3.5 text-emerald-600" />
                Key Insights
              </div>
              {data.insights.map((ins, i) => (
                <div
                  key={i}
                  className={`p-3.5 rounded-xl border text-xs leading-relaxed ${
                    toneBox[ins.tone] || toneBox.blue
                  }`}
                >
                  <div className="font-bold mb-1">{ins.title}</div>
                  <div className="opacity-90">{ins.body}</div>
                </div>
              ))}
            </div>
          )}

          {data.tradeOffs?.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                <Scale className="w-3.5 h-3.5 text-amber-600" />
                Trade-Offs to Weigh
              </div>
              <ul className="space-y-2">
                {data.tradeOffs.map((item, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 text-xs text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100"
                  >
                    <Info className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {data.actionSteps?.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Suggested Action Steps
              </div>
              <ul className="space-y-2">
                {data.actionSteps.map((step, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 text-xs text-slate-700 leading-relaxed"
                  >
                    <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center shrink-0 text-[11px]">
                      {i + 1}
                    </span>
                    <span className="pt-0.5">{step}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200/80 text-[11px] text-slate-500">
          Deterministic, rule-based insights generated locally from your exact simulation numbers. For educational planning only.
        </div>
      </aside>
    </div>
  );
}

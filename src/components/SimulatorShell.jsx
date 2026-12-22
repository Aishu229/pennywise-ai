import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  BookmarkPlus,
  Sparkles,
  RotateCcw,
  ShieldCheck,
  Database,
  Sliders,
} from 'lucide-react';
import { Button, Badge } from './UI';
import AIExplainDrawer from './AIExplainDrawer';
import SaveScenarioModal from './SaveScenarioModal';
import { generateAIInsights } from '../utils/aiInsights';

export default function SimulatorShell({
  simulatorType,
  title,
  subtitle,
  badge,
  mode,
  onModeChange,
  onReset,
  inputs,
  results,
  summaryMetrics,
  defaultScenarioTitle,
  children,
}) {
  const [aiOpen, setAiOpen] = useState(false);
  const [saveOpen, setSaveOpen] = useState(false);

  const aiData = generateAIInsights(simulatorType, inputs, results);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1">
          <Link
            to="/what-if"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-emerald-600 transition-colors mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to What-If Studio
          </Link>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
            {badge && <Badge tone="emerald">{badge}</Badge>}
          </div>
          <p className="text-sm text-slate-500">{subtitle}</p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="outline" size="sm" onClick={onReset}>
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </Button>
          <Button variant="tint" size="sm" onClick={() => setAiOpen(true)}>
            <Sparkles className="w-3.5 h-3.5" />
            AI Explain
          </Button>
          <Button size="sm" onClick={() => setSaveOpen(true)}>
            <BookmarkPlus className="w-3.5 h-3.5" />
            Save Scenario
          </Button>
        </div>
      </div>

      {/* Mode toggle + isolation notice */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white rounded-2xl border border-slate-200/80 p-3">
        <div className="inline-flex p-1 bg-slate-100 rounded-xl w-fit">
          <button
            type="button"
            onClick={() => onModeChange('personalized')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              mode === 'personalized'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            Personalized Mode
          </button>
          <button
            type="button"
            onClick={() => onModeChange('manual')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              mode === 'manual'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            Manual Mode
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500 px-1">
          <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>
            {mode === 'personalized'
              ? 'Prefilled from your live Firestore data (read-only sandbox — never modifies real records).'
              : 'Using custom sandbox inputs. Completely isolated from your live records.'}
          </span>
        </div>
      </div>

      {children}

      <AIExplainDrawer
        open={aiOpen}
        onClose={() => setAiOpen(false)}
        title={title}
        data={aiData}
      />

      <SaveScenarioModal
        open={saveOpen}
        onClose={() => setSaveOpen(false)}
        simulatorType={simulatorType}
        defaultTitle={defaultScenarioTitle || `${title} Scenario`}
        inputs={inputs}
        summaryMetrics={summaryMetrics}
      />
    </div>
  );
}

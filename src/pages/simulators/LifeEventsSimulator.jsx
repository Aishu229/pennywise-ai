import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from 'recharts';
import { Plus, Trash2 } from 'lucide-react';
import SimulatorShell from '../../components/SimulatorShell';
import { Card, SliderField, StatCard, Button } from '../../components/UI';
import { useFinance } from '../../context/FinanceContext';
import { simulateLifeEvents } from '../../utils/financeMath';
import { formatCompactINR, formatINR, formatPercent } from '../../utils/format';

const PRESET_EVENTS = [
  { name: 'Car Purchase', oneTimeCost: 450000, recurringMonthly: 12000, year: 2 },
  { name: 'Wedding', oneTimeCost: 800000, recurringMonthly: 0, year: 4 },
  { name: 'Higher Education', oneTimeCost: 600000, recurringMonthly: 5000, year: 3 },
  { name: 'Relocation', oneTimeCost: 200000, recurringMonthly: 8000, year: 1 },
];

export default function LifeEventsSimulator() {
  const { metrics } = useFinance();

  const getPersonalized = () => ({
    currentSavings: Math.max(0, Math.round(metrics.liquidSavings || 400000)),
    monthlySavings: Math.max(5000, Math.round(metrics.monthlySavings > 0 ? metrics.monthlySavings : 25000)),
    annualReturn: 9,
    horizonYears: 10,
    events: [{ id: 'ev-1', name: 'Car Purchase', year: 2, oneTimeCost: 350000, recurringMonthly: 8000 }],
  });

  const [mode, setMode] = useState('personalized');
  const [inputs, setInputs] = useState(getPersonalized);

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    setInputs(
      nextMode === 'personalized'
        ? getPersonalized()
        : {
            currentSavings: 400000,
            monthlySavings: 25000,
            annualReturn: 9,
            horizonYears: 10,
            events: [
              { id: 'ev-1', name: 'Car Purchase', year: 2, oneTimeCost: 350000, recurringMonthly: 8000 },
              { id: 'ev-2', name: 'Wedding', year: 5, oneTimeCost: 700000, recurringMonthly: 0 },
            ],
          }
    );
  };

  const results = useMemo(() => simulateLifeEvents(inputs), [inputs]);

  const addPreset = (preset) => {
    setInputs((prev) => ({
      ...prev,
      events: [...prev.events, { ...preset, id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 5)}` }],
    }));
  };

  const updateEvent = (id, field, value) => {
    setInputs((prev) => ({
      ...prev,
      events: prev.events.map((e) => (e.id === id ? { ...e, [field]: value } : e)),
    }));
  };

  const removeEvent = (id) => {
    setInputs((prev) => ({ ...prev, events: prev.events.filter((e) => e.id !== id) }));
  };

  const summaryMetrics = {
    'Ending Wealth': formatCompactINR(results.finalWithEvents),
    'Baseline Wealth': formatCompactINR(results.finalBaseline),
    'Event Outflow': formatCompactINR(results.totalEventCost),
    'Opportunity Gap': formatCompactINR(results.opportunityGap),
    compareValue: results.finalWithEvents,
    compareLabel: 'Wealth After Events (₹)',
  };

  return (
    <SimulatorShell
      simulatorType="life-events"
      title="Life Event Simulator"
      subtitle="Model major milestones (car, wedding, higher education, relocation) and see their impact on savings."
      badge="Planning"
      mode={mode}
      onModeChange={handleModeChange}
      onReset={() => setInputs(mode === 'personalized' ? getPersonalized() : { ...getPersonalized(), events: [] })}
      inputs={inputs}
      results={results}
      summaryMetrics={summaryMetrics}
      defaultScenarioTitle={`Life Plan · ${inputs.events.length} event(s)`}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Wealth After Events"
          value={formatCompactINR(results.finalWithEvents)}
          subtitle={`In ${inputs.horizonYears} years`}
          tone={results.dippedBelowZero ? 'rose' : 'emerald'}
        />
        <StatCard
          title="Baseline (No Events)"
          value={formatCompactINR(results.finalBaseline)}
          subtitle="Uninterrupted trajectory"
          tone="navy"
        />
        <StatCard
          title="Direct Event Cost"
          value={formatCompactINR(results.totalEventCost)}
          subtitle={`${inputs.events.length} planned event(s)`}
          tone="amber"
        />
        <StatCard
          title="Opportunity Gap"
          value={formatCompactINR(results.opportunityGap)}
          subtitle="Direct cost + foregone returns"
          tone="blue"
        />
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-5 p-6 space-y-5">
          <h2 className="text-base font-bold text-slate-900">Baseline &amp; Events</h2>
          <SliderField
            label="Current Savings (₹)"
            value={inputs.currentSavings}
            displayValue={formatCompactINR(inputs.currentSavings)}
            min={0}
            max={5000000}
            step={25000}
            onChange={(v) => setInputs((p) => ({ ...p, currentSavings: v }))}
            hint={{ min: '₹0', max: '₹50L' }}
          />
          <SliderField
            label="Monthly Savings (₹)"
            value={inputs.monthlySavings}
            displayValue={formatINR(inputs.monthlySavings)}
            min={0}
            max={200000}
            step={1000}
            onChange={(v) => setInputs((p) => ({ ...p, monthlySavings: v }))}
            hint={{ min: '₹0', max: '₹2L' }}
          />
          <div className="grid grid-cols-2 gap-3">
            <SliderField
              label="Return (%)"
              value={inputs.annualReturn}
              displayValue={formatPercent(inputs.annualReturn, 1)}
              min={1}
              max={18}
              step={0.5}
              onChange={(v) => setInputs((p) => ({ ...p, annualReturn: v }))}
              hint={{ min: '1%', max: '18%' }}
            />
            <SliderField
              label="Horizon (Yrs)"
              value={inputs.horizonYears}
              displayValue={`${inputs.horizonYears} yrs`}
              min={2}
              max={25}
              step={1}
              onChange={(v) => setInputs((p) => ({ ...p, horizonYears: v }))}
              hint={{ min: '2', max: '25' }}
            />
          </div>

          <div className="border-t border-slate-100 pt-4 space-y-3">
            <div className="text-xs font-bold text-slate-700">Quick-Add Event Presets</div>
            <div className="flex flex-wrap gap-1.5">
              {PRESET_EVENTS.map((p) => (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => addPreset(p)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-[11px] font-semibold text-slate-700 transition-colors cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> {p.name}
                </button>
              ))}
            </div>

            <div className="space-y-2.5 pt-2">
              {inputs.events.map((ev) => (
                <div key={ev.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <input
                      className="text-xs font-bold text-slate-900 bg-transparent focus:outline-none flex-1"
                      value={ev.name}
                      onChange={(e) => updateEvent(ev.id, 'name', e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => removeEvent(ev.id)}
                      className="text-slate-400 hover:text-rose-500 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <label className="text-[10px] text-slate-500">
                      Year
                      <input
                        type="number"
                        min={1}
                        max={inputs.horizonYears}
                        className="mt-0.5 w-full px-2 py-1 text-xs rounded-lg border border-slate-200 bg-white font-semibold"
                        value={ev.year}
                        onChange={(e) => updateEvent(ev.id, 'year', Number(e.target.value))}
                      />
                    </label>
                    <label className="text-[10px] text-slate-500">
                      One-time (₹)
                      <input
                        type="number"
                        className="mt-0.5 w-full px-2 py-1 text-xs rounded-lg border border-slate-200 bg-white font-semibold"
                        value={ev.oneTimeCost}
                        onChange={(e) => updateEvent(ev.id, 'oneTimeCost', Number(e.target.value))}
                      />
                    </label>
                    <label className="text-[10px] text-slate-500">
                      Monthly (₹)
                      <input
                        type="number"
                        className="mt-0.5 w-full px-2 py-1 text-xs rounded-lg border border-slate-200 bg-white font-semibold"
                        value={ev.recurringMonthly}
                        onChange={(e) => updateEvent(ev.id, 'recurringMonthly', Number(e.target.value))}
                      />
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-7 p-6 flex flex-col">
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900">Savings Trajectory Comparison</h2>
            <p className="text-xs text-slate-500">With planned life events vs. baseline uninterrupted growth</p>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={results.trajectory} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="lifeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis tickFormatter={(v) => formatCompactINR(v)} tick={{ fontSize: 11, fill: '#64748B' }} width={62} />
                <Tooltip formatter={(val) => formatINR(val)} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <ReferenceLine y={0} stroke="#EF4444" strokeDasharray="3 3" />
                <Area
                  type="monotone"
                  dataKey="baseline"
                  name="Baseline (No Events)"
                  stroke="#0F172A"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  fillOpacity={0}
                />
                <Area
                  type="monotone"
                  dataKey="withEvents"
                  name="With Life Events"
                  stroke="#10B981"
                  strokeWidth={2.5}
                  fill="url(#lifeGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </SimulatorShell>
  );
}

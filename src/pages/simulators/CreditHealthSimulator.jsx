import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import { Info } from 'lucide-react';
import SimulatorShell from '../../components/SimulatorShell';
import { Card, SliderField, StatCard, Badge } from '../../components/UI';
import { simulateCreditHealth } from '../../utils/financeMath';
import { formatINR, formatPercent } from '../../utils/format';

const DEFAULTS = {
  creditLimit: 200000,
  currentBalance: 45000,
  onTimePaymentPct: 98,
  creditAgeYears: 4,
  recentInquiries: 1,
};

export default function CreditHealthSimulator() {
  const [mode, setMode] = useState('manual');
  const [inputs, setInputs] = useState(DEFAULTS);

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    setInputs(DEFAULTS);
  };

  const results = useMemo(() => simulateCreditHealth(inputs), [inputs]);
  const setField = (k, v) => setInputs((p) => ({ ...p, [k]: v }));

  const summaryMetrics = {
    'Health Index': `${results.weightedIndex}/100`,
    Band: results.healthBand,
    Utilization: formatPercent(results.utilization),
    'On-Time %': `${inputs.onTimePaymentPct}%`,
    compareValue: results.weightedIndex,
    compareLabel: 'Health Index (0-100)',
  };

  const barColors = results.factors.map((f) =>
    f.score >= 80 ? '#10B981' : f.score >= 60 ? '#F59E0B' : '#EF4444'
  );

  return (
    <SimulatorShell
      simulatorType="credit-health"
      title="Credit Health Simulator"
      subtitle="Educational breakdown of credit habits — utilization, payment consistency, age, and inquiries."
      badge="Educational Only"
      mode={mode}
      onModeChange={handleModeChange}
      onReset={() => setInputs(DEFAULTS)}
      inputs={inputs}
      results={results}
      summaryMetrics={summaryMetrics}
      defaultScenarioTitle={`Credit Health · ${formatPercent(results.utilization, 0)} util`}
    >
      {/* Clear educational disclaimer */}
      <div className="p-4 rounded-2xl bg-violet-50 border border-violet-200/80 flex items-start gap-3 text-xs text-violet-900">
        <Info className="w-4 h-4 text-violet-600 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold">Educational indicator only — not a credit score prediction.</span>{' '}
          Actual CIBIL, Experian, Equifax, or CRIF scores use proprietary formulas and full bureau histories. This simulator illustrates general credit hygiene factors only.
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Educational Health Index"
          value={`${results.weightedIndex} / 100`}
          subtitle={results.healthBand}
          tone={results.bandColor === 'rose' ? 'rose' : results.bandColor === 'amber' ? 'amber' : 'emerald'}
        />
        <StatCard
          title="Credit Utilization"
          value={formatPercent(results.utilization)}
          subtitle={
            results.amountToReduce > 0
              ? `Pay down ${formatINR(results.amountToReduce)} to hit 30%`
              : 'Within healthy <=30% zone'
          }
          tone={results.utilization <= 30 ? 'emerald' : results.utilization <= 50 ? 'amber' : 'rose'}
        />
        <StatCard
          title="On-Time Payments"
          value={`${inputs.onTimePaymentPct}%`}
          subtitle="Largest habit indicator (35% weight)"
          tone={inputs.onTimePaymentPct >= 98 ? 'emerald' : 'amber'}
        />
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-5 p-6 space-y-5">
          <h2 className="text-base font-bold text-slate-900">Credit Profile Habits</h2>
          <SliderField
            label="Total Credit Limit (₹)"
            value={inputs.creditLimit}
            displayValue={formatINR(inputs.creditLimit)}
            min={25000}
            max={2000000}
            step={10000}
            onChange={(v) => setField('creditLimit', v)}
            hint={{ min: '₹25K', max: '₹20L' }}
          />
          <SliderField
            label="Current Used Balance (₹)"
            value={inputs.currentBalance}
            displayValue={formatINR(inputs.currentBalance)}
            min={0}
            max={inputs.creditLimit}
            step={5000}
            onChange={(v) => setField('currentBalance', v)}
            hint={{ min: '₹0', max: formatINR(inputs.creditLimit) }}
          />
          <SliderField
            label="On-Time Payment History (%)"
            value={inputs.onTimePaymentPct}
            displayValue={`${inputs.onTimePaymentPct}%`}
            min={50}
            max={100}
            step={1}
            onChange={(v) => setField('onTimePaymentPct', v)}
            hint={{ min: '50%', max: '100%' }}
          />
          <SliderField
            label="Average Credit Age (Years)"
            value={inputs.creditAgeYears}
            displayValue={`${inputs.creditAgeYears} yrs`}
            min={0}
            max={20}
            step={0.5}
            onChange={(v) => setField('creditAgeYears', v)}
            hint={{ min: '0 yrs', max: '20 yrs' }}
          />
          <SliderField
            label="Recent Hard Inquiries (Last 6 mo)"
            value={inputs.recentInquiries}
            displayValue={`${inputs.recentInquiries}`}
            min={0}
            max={10}
            step={1}
            onChange={(v) => setField('recentInquiries', v)}
            hint={{ min: '0', max: '10' }}
          />
        </Card>

        <Card className="lg:col-span-7 p-6 space-y-5">
          <div>
            <h2 className="text-base font-bold text-slate-900">Habit Factor Breakdown</h2>
            <p className="text-xs text-slate-500">Relative health score (0–100) for each educational pillar</p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={results.factors} layout="vertical" margin={{ left: 10, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 12, fill: '#334155' }} />
                <Tooltip formatter={(val) => `${val}/100`} />
                <Bar dataKey="score" radius={[0, 8, 8, 0]} barSize={24}>
                  {results.factors.map((_, i) => (
                    <Cell key={i} fill={barColors[i]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid sm:grid-cols-2 gap-3 pt-2">
            {results.factors.map((f) => (
              <div
                key={f.name}
                className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-2"
              >
                <div>
                  <div className="text-xs font-bold text-slate-900">{f.name}</div>
                  <div className="text-[11px] text-slate-500">
                    {f.detail} · Weight {f.weight}
                  </div>
                </div>
                <Badge tone={f.score >= 80 ? 'emerald' : f.score >= 60 ? 'amber' : 'rose'}>
                  {f.status}
                </Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </SimulatorShell>
  );
}

import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import SimulatorShell from '../../components/SimulatorShell';
import { Card, SliderField, StatCard, ProgressBar } from '../../components/UI';
import { useFinance } from '../../context/FinanceContext';
import { simulateEmergencyFund } from '../../utils/financeMath';
import { formatCompactINR, formatINR, formatMonths, formatPercent } from '../../utils/format';

const MANUAL_DEFAULTS = {
  monthlyEssentials: 45000,
  liquidSavings: 150000,
  monthlyContribution: 12000,
  targetMonths: 6,
  incomeDropPct: 100,
  monthlyIncome: 85000,
};

export default function EmergencyFundSimulator() {
  const { metrics } = useFinance();

  const getPersonalized = () => ({
    monthlyEssentials: Math.max(10000, Math.round(metrics.monthlyExpense || 45000)),
    liquidSavings: Math.max(0, Math.round(metrics.liquidSavings || 120000)),
    monthlyContribution: Math.max(2000, Math.round(metrics.monthlySavings > 0 ? metrics.monthlySavings * 0.5 : 10000)),
    targetMonths: 6,
    incomeDropPct: 100,
    monthlyIncome: Math.max(20000, Math.round(metrics.monthlyIncome || 85000)),
  });

  const [mode, setMode] = useState('personalized');
  const [inputs, setInputs] = useState(getPersonalized);

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    setInputs(nextMode === 'personalized' ? getPersonalized() : MANUAL_DEFAULTS);
  };

  const results = useMemo(() => simulateEmergencyFund(inputs), [inputs]);
  const setField = (k, v) => setInputs((p) => ({ ...p, [k]: v }));

  const summaryMetrics = {
    'Current Runway': `${results.fullStopRunway.toFixed(1)} mo`,
    'Target Fund': formatCompactINR(results.targetFund),
    'Buffer Gap': formatCompactINR(results.bufferGap),
    Coverage: formatPercent(results.coveragePct, 0),
    compareValue: results.fullStopRunway,
    compareLabel: 'Runway (Months)',
  };

  return (
    <SimulatorShell
      simulatorType="emergency"
      title="Emergency Fund & Income Loss"
      subtitle="Measure your months of financial runway and exact gap to reach a safe emergency buffer."
      badge="Resilience"
      mode={mode}
      onModeChange={handleModeChange}
      onReset={() => setInputs(mode === 'personalized' ? getPersonalized() : MANUAL_DEFAULTS)}
      inputs={inputs}
      results={results}
      summaryMetrics={summaryMetrics}
      defaultScenarioTitle={`Emergency · ${results.fullStopRunway.toFixed(1)} mo runway`}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Full-Loss Runway"
          value={`${results.fullStopRunway.toFixed(1)} mo`}
          subtitle={results.isFunded ? 'Target buffer met!' : `Target: ${inputs.targetMonths} months`}
          tone={results.isFunded ? 'emerald' : results.fullStopRunway >= 3 ? 'amber' : 'rose'}
        />
        <StatCard
          title={`Target (${inputs.targetMonths} mo)`}
          value={formatCompactINR(results.targetFund)}
          subtitle={formatINR(results.targetFund)}
          tone="navy"
        />
        <StatCard
          title="Buffer Gap"
          value={results.isFunded ? '₹0' : formatCompactINR(results.bufferGap)}
          subtitle={
            results.isFunded
              ? 'Fully funded'
              : results.monthsToTarget !== null
              ? `${formatMonths(results.monthsToTarget)} to close gap`
              : 'Increase monthly saving'
          }
          tone={results.isFunded ? 'emerald' : 'rose'}
        />
        <StatCard
          title="Coverage Progress"
          value={formatPercent(results.coveragePct, 0)}
          subtitle={
            inputs.incomeDropPct < 100
              ? `Partial-loss runway: ${results.partialRunway >= 99 ? 'Indefinite' : `${results.partialRunway.toFixed(1)} mo`}`
              : '100% income loss scenario'
          }
          tone="blue"
        />
      </div>

      <Card className="p-5 space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold">
          <span className="text-slate-700">Emergency Buffer Completion</span>
          <span className="text-emerald-700 tabular-nums">
            {formatINR(inputs.liquidSavings)} / {formatINR(results.targetFund)}
          </span>
        </div>
        <ProgressBar
          value={results.coveragePct}
          tone={results.isFunded ? 'emerald' : results.coveragePct >= 50 ? 'amber' : 'rose'}
          height="h-3"
        />
      </Card>

      <div className="grid lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-5 p-6 space-y-5">
          <h2 className="text-base font-bold text-slate-900">Safety Net Inputs</h2>
          <SliderField
            label="Monthly Essentials (₹)"
            value={inputs.monthlyEssentials}
            displayValue={formatINR(inputs.monthlyEssentials)}
            min={5000}
            max={250000}
            step={2500}
            onChange={(v) => setField('monthlyEssentials', v)}
            hint={{ min: '₹5K', max: '₹2.5L' }}
          />
          <SliderField
            label="Current Liquid Savings (₹)"
            value={inputs.liquidSavings}
            displayValue={formatCompactINR(inputs.liquidSavings)}
            min={0}
            max={2000000}
            step={10000}
            onChange={(v) => setField('liquidSavings', v)}
            hint={{ min: '₹0', max: '₹20L' }}
          />
          <SliderField
            label="Monthly Top-Up Contribution (₹)"
            value={inputs.monthlyContribution}
            displayValue={formatINR(inputs.monthlyContribution)}
            min={0}
            max={100000}
            step={1000}
            onChange={(v) => setField('monthlyContribution', v)}
            hint={{ min: '₹0', max: '₹1L' }}
          />
          <SliderField
            label="Target Buffer (Months)"
            value={inputs.targetMonths}
            displayValue={`${inputs.targetMonths} mo`}
            min={3}
            max={18}
            step={1}
            onChange={(v) => setField('targetMonths', v)}
            hint={{ min: '3 mo', max: '18 mo' }}
          />
          <SliderField
            label="Income Drop Stress Test (%)"
            value={inputs.incomeDropPct}
            displayValue={`${inputs.incomeDropPct}% drop`}
            min={10}
            max={100}
            step={5}
            onChange={(v) => setField('incomeDropPct', v)}
            hint={{ min: '10%', max: '100%' }}
          />
        </Card>

        <Card className="lg:col-span-7 p-6 flex flex-col">
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900">Runway Drawdown Curve</h2>
            <p className="text-xs text-slate-500">Remaining cash balance month by month under income shock</p>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={results.runwayChart} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis
                  tickFormatter={(v) => formatCompactINR(v)}
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  width={60}
                />
                <Tooltip formatter={(val) => formatINR(val)} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line
                  type="monotone"
                  dataKey="fullLoss"
                  name="100% Income Loss"
                  stroke="#EF4444"
                  strokeWidth={2.5}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="partialLoss"
                  name={`${inputs.incomeDropPct}% Income Drop`}
                  stroke="#10B981"
                  strokeWidth={2.5}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </SimulatorShell>
  );
}

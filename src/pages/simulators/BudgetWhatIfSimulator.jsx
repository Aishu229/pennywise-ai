import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import SimulatorShell from '../../components/SimulatorShell';
import { Card, SliderField, StatCard } from '../../components/UI';
import { useFinance } from '../../context/FinanceContext';
import { simulateBudget } from '../../utils/financeMath';
import { formatCompactINR, formatINR, formatPercent } from '../../utils/format';

const MANUAL_CATS = [
  { name: 'Housing & Rent', amount: 22000, baseline: 22000 },
  { name: 'Food & Dining', amount: 12000, baseline: 12000 },
  { name: 'Groceries', amount: 8000, baseline: 8000 },
  { name: 'Transport & Fuel', amount: 6000, baseline: 6000 },
  { name: 'Utilities & Bills', amount: 5000, baseline: 5000 },
  { name: 'Entertainment & Shopping', amount: 10000, baseline: 10000 },
];

export default function BudgetWhatIfSimulator() {
  const { metrics } = useFinance();

  const getPersonalized = () => {
    const entries = Object.entries(metrics.categorySpendThisMonth);
    const categories =
      entries.length > 0
        ? entries.map(([name, amt]) => ({
            name,
            amount: Math.round(amt),
            baseline: Math.round(amt),
          }))
        : MANUAL_CATS;
    return {
      monthlyIncome: Math.max(20000, Math.round(metrics.monthlyIncome || 85000)),
      categories,
    };
  };

  const [mode, setMode] = useState('personalized');
  const [inputs, setInputs] = useState(getPersonalized);

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    setInputs(
      nextMode === 'personalized'
        ? getPersonalized()
        : { monthlyIncome: 85000, categories: MANUAL_CATS }
    );
  };

  const updateCat = (idx, amount) => {
    setInputs((prev) => ({
      ...prev,
      categories: prev.categories.map((c, i) => (i === idx ? { ...c, amount } : c)),
    }));
  };

  const results = useMemo(() => simulateBudget(inputs), [inputs]);

  const summaryMetrics = {
    'Monthly Surplus': formatINR(results.monthlySurplus),
    'Savings Rate': formatPercent(results.savingsRate),
    'Annual Savings': formatCompactINR(results.annualSavings),
    '5-Yr Invested': formatCompactINR(results.fiveYearIfInvested),
    compareValue: Math.max(0, results.annualSavings),
    compareLabel: 'Annual Savings (₹)',
  };

  return (
    <SimulatorShell
      simulatorType="budget"
      title="Monthly Budget What-If"
      subtitle="Adjust your monthly income and category sliders to preview cashflow surplus and annual savings."
      badge="Cashflow"
      mode={mode}
      onModeChange={handleModeChange}
      onReset={() =>
        setInputs(
          mode === 'personalized'
            ? getPersonalized()
            : { monthlyIncome: 85000, categories: MANUAL_CATS }
        )
      }
      inputs={inputs}
      results={results}
      summaryMetrics={summaryMetrics}
      defaultScenarioTitle={`Budget · ${formatPercent(results.savingsRate, 0)} savings rate`}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Monthly Surplus"
          value={formatINR(results.monthlySurplus)}
          subtitle={results.monthlySurplus >= 0 ? 'Positive cashflow' : 'Monthly deficit'}
          tone={results.monthlySurplus >= 0 ? 'emerald' : 'rose'}
        />
        <StatCard
          title="Savings Rate"
          value={formatPercent(results.savingsRate)}
          subtitle={`Out of ${formatINR(results.income)}/mo`}
          tone={results.savingsRate >= 20 ? 'emerald' : 'amber'}
        />
        <StatCard
          title="Annual Savings"
          value={formatCompactINR(results.annualSavings)}
          subtitle={
            results.monthlyDelta >= 0
              ? `Saving ${formatINR(results.monthlyDelta)}/mo vs baseline`
              : `Spending ${formatINR(Math.abs(results.monthlyDelta))}/mo more`
          }
          tone="navy"
        />
        <StatCard
          title="5-Yr If Invested (11%)"
          value={formatCompactINR(results.fiveYearIfInvested)}
          subtitle="Monthly surplus invested via SIP"
          tone="blue"
        />
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-5 p-6 space-y-5">
          <h2 className="text-base font-bold text-slate-900">Income &amp; Category Sliders</h2>
          <SliderField
            label="Monthly Income (₹)"
            value={inputs.monthlyIncome}
            displayValue={formatINR(inputs.monthlyIncome)}
            min={10000}
            max={500000}
            step={2500}
            onChange={(v) => setInputs((p) => ({ ...p, monthlyIncome: v }))}
            hint={{ min: '₹10K', max: '₹5L' }}
          />
          <div className="border-t border-slate-100 pt-4 space-y-4">
            {inputs.categories.map((cat, idx) => (
              <SliderField
                key={cat.name}
                label={cat.name}
                value={cat.amount}
                displayValue={formatINR(cat.amount)}
                min={0}
                max={Math.max(40000, Math.round(cat.baseline * 2))}
                step={500}
                onChange={(v) => updateCat(idx, v)}
                hint={{ min: '₹0', max: formatCompactINR(Math.max(40000, Math.round(cat.baseline * 2))) }}
              />
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-7 p-6 flex flex-col">
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900">Baseline vs. Adjusted Spend</h2>
            <p className="text-xs text-slate-500">Compare each category against your starting baseline</p>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={results.categories} margin={{ top: 10, right: 12, left: 0, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 10, fill: '#64748B' }}
                  angle={-15}
                  textAnchor="end"
                  height={50}
                />
                <YAxis
                  tickFormatter={(v) => formatCompactINR(v)}
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  width={56}
                />
                <Tooltip formatter={(val) => formatINR(val)} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="baseline" name="Baseline" fill="#94A3B8" radius={[6, 6, 0, 0]} />
                <Bar dataKey="amount" name="What-If" fill="#10B981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </SimulatorShell>
  );
}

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
import { Plus, Trash2 } from 'lucide-react';
import SimulatorShell from '../../components/SimulatorShell';
import { Card, SliderField, StatCard, Button, Badge } from '../../components/UI';
import { useFinance } from '../../context/FinanceContext';
import { simulateDebtPayoff } from '../../utils/financeMath';
import { formatCompactINR, formatINR, formatMonths, formatPercent } from '../../utils/format';

const SAMPLE_DEBTS = [
  { id: 's1', name: 'Credit Card', principal: 80000, interestRate: 36, emi: 5000 },
  { id: 's2', name: 'Personal Loan', principal: 250000, interestRate: 13.5, emi: 9000 },
  { id: 's3', name: 'Car Loan', principal: 420000, interestRate: 9.2, emi: 11500 },
];

export default function DebtPayoffSimulator() {
  const { debts: liveDebts } = useFinance();

  const getPersonalized = () => ({
    extraMonthly: 5000,
    debts:
      liveDebts.length > 0
        ? liveDebts.map((d) => ({
            id: d.id,
            name: d.name,
            principal: Number(d.principal) || 0,
            interestRate: Number(d.interestRate) || 0,
            emi: Number(d.emi) || 0,
          }))
        : SAMPLE_DEBTS,
  });

  const [mode, setMode] = useState('personalized');
  const [inputs, setInputs] = useState(getPersonalized);

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    setInputs(
      nextMode === 'personalized'
        ? getPersonalized()
        : { extraMonthly: 5000, debts: SAMPLE_DEBTS }
    );
  };

  const results = useMemo(() => simulateDebtPayoff(inputs), [inputs]);

  const updateDebtRow = (id, field, value) => {
    setInputs((prev) => ({
      ...prev,
      debts: prev.debts.map((d) => (d.id === id ? { ...d, [field]: value } : d)),
    }));
  };

  const addRow = () => {
    setInputs((prev) => ({
      ...prev,
      debts: [
        ...prev.debts,
        { id: `row-${Date.now()}`, name: 'New Loan', principal: 100000, interestRate: 12, emi: 4000 },
      ],
    }));
  };

  const removeRow = (id) => {
    setInputs((prev) => ({ ...prev, debts: prev.debts.filter((d) => d.id !== id) }));
  };

  const summaryMetrics = {
    'Avalanche Time': formatMonths(results.avalanche.months),
    'Snowball Time': formatMonths(results.snowball.months),
    'Interest Saved': formatINR(results.interestSavedWithAvalanche),
    'Total Principal': formatCompactINR(results.totalPrincipal),
    compareValue: results.interestSavedWithAvalanche,
    compareLabel: 'Avalanche Savings (₹)',
  };

  return (
    <SimulatorShell
      simulatorType="debt-payoff"
      title="Debt Payoff Strategy"
      subtitle="Compare Snowball (smallest balance first) vs. Avalanche (highest APR first) side-by-side."
      badge="Strategy"
      mode={mode}
      onModeChange={handleModeChange}
      onReset={() =>
        setInputs(
          mode === 'personalized'
            ? getPersonalized()
            : { extraMonthly: 5000, debts: SAMPLE_DEBTS }
        )
      }
      inputs={inputs}
      results={results}
      summaryMetrics={summaryMetrics}
      defaultScenarioTitle={`Payoff +${formatINR(inputs.extraMonthly)}/mo`}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Debt"
          value={formatCompactINR(results.totalPrincipal)}
          subtitle={`${inputs.debts.length} account(s)`}
          tone="navy"
        />
        <StatCard
          title="Avalanche Interest"
          value={formatCompactINR(results.avalanche.totalInterest)}
          subtitle={`Debt-free in ${formatMonths(results.avalanche.months)}`}
          tone="emerald"
        />
        <StatCard
          title="Snowball Interest"
          value={formatCompactINR(results.snowball.totalInterest)}
          subtitle={`Debt-free in ${formatMonths(results.snowball.months)}`}
          tone="blue"
        />
        <StatCard
          title="Avalanche Savings"
          value={formatINR(results.interestSavedWithAvalanche)}
          subtitle={`${results.monthsSavedWithAvalanche} mo faster`}
          tone="amber"
        />
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-5 p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Extra Payment &amp; Debts</h2>
            <Button size="sm" variant="outline" onClick={addRow}>
              <Plus className="w-3.5 h-3.5" /> Add
            </Button>
          </div>

          <SliderField
            label="Extra Monthly Payment (₹)"
            value={inputs.extraMonthly}
            displayValue={formatINR(inputs.extraMonthly)}
            min={0}
            max={100000}
            step={500}
            onChange={(v) => setInputs((p) => ({ ...p, extraMonthly: v }))}
            hint={{ min: '₹0', max: '₹1L' }}
          />

          <div className="space-y-3 pt-2 border-t border-slate-100">
            {inputs.debts.map((d) => (
              <div key={d.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <input
                    className="text-xs font-bold text-slate-900 bg-transparent border-b border-transparent focus:border-emerald-500 focus:outline-none flex-1"
                    value={d.name}
                    onChange={(e) => updateDebtRow(d.id, 'name', e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => removeRow(d.id)}
                    className="text-slate-400 hover:text-rose-500 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <label className="text-[10px] text-slate-500">
                    Principal (₹)
                    <input
                      type="number"
                      className="mt-0.5 w-full px-2 py-1 text-xs rounded-lg border border-slate-200 bg-white font-semibold"
                      value={d.principal}
                      onChange={(e) => updateDebtRow(d.id, 'principal', Number(e.target.value))}
                    />
                  </label>
                  <label className="text-[10px] text-slate-500">
                    APR (%)
                    <input
                      type="number"
                      step="0.1"
                      className="mt-0.5 w-full px-2 py-1 text-xs rounded-lg border border-slate-200 bg-white font-semibold"
                      value={d.interestRate}
                      onChange={(e) => updateDebtRow(d.id, 'interestRate', Number(e.target.value))}
                    />
                  </label>
                  <label className="text-[10px] text-slate-500">
                    Min EMI (₹)
                    <input
                      type="number"
                      className="mt-0.5 w-full px-2 py-1 text-xs rounded-lg border border-slate-200 bg-white font-semibold"
                      value={d.emi}
                      onChange={(e) => updateDebtRow(d.id, 'emi', Number(e.target.value))}
                    />
                  </label>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-7 p-6 space-y-5">
          <div>
            <h2 className="text-base font-bold text-slate-900">Snowball vs. Avalanche Timeline</h2>
            <p className="text-xs text-slate-500">Total remaining debt balance until payoff</p>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={results.comparisonCurve} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis tickFormatter={(v) => formatCompactINR(v)} tick={{ fontSize: 11, fill: '#64748B' }} width={60} />
                <Tooltip formatter={(val) => formatINR(val)} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line
                  type="monotone"
                  dataKey="avalanche"
                  name="Avalanche (Highest APR First)"
                  stroke="#10B981"
                  strokeWidth={2.5}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="snowball"
                  name="Snowball (Smallest Balance First)"
                  stroke="#0F172A"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200/60 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-900">Avalanche Order</span>
                <Badge tone="emerald">Lowest Interest</Badge>
              </div>
              {results.avalanche.payoffOrder.map((d, i) => (
                <div key={i} className="flex justify-between text-xs text-slate-700">
                  <span>
                    {i + 1}. {d.name} ({formatPercent(d.interestRate, 1)})
                  </span>
                  <span className="font-bold">{formatMonths(d.month)}</span>
                </div>
              ))}
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900">Snowball Order</span>
                <Badge tone="blue">Fastest Wins</Badge>
              </div>
              {results.snowball.payoffOrder.map((d, i) => (
                <div key={i} className="flex justify-between text-xs text-slate-700">
                  <span>
                    {i + 1}. {d.name} ({formatCompactINR(d.principal)})
                  </span>
                  <span className="font-bold">{formatMonths(d.month)}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </SimulatorShell>
  );
}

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
} from 'recharts';
import SimulatorShell from '../../components/SimulatorShell';
import { Card, SliderField, StatCard } from '../../components/UI';
import { useFinance } from '../../context/FinanceContext';
import { simulateLoan } from '../../utils/financeMath';
import { formatCompactINR, formatINR, formatMonths, formatPercent } from '../../utils/format';

const MANUAL_DEFAULTS = {
  principal: 2500000,
  annualRate: 8.75,
  tenureYears: 15,
  monthlyPrepayment: 5000,
};

export default function LoanSimulator() {
  const { debts } = useFinance();

  const getPersonalized = () => {
    const largest = [...debts].sort((a, b) => Number(b.principal) - Number(a.principal))[0];
    if (!largest) return MANUAL_DEFAULTS;
    return {
      principal: Math.max(10000, Math.round(Number(largest.principal))),
      annualRate: Number(largest.interestRate) || 9,
      tenureYears: Math.max(1, Math.round((Number(largest.remainingTenureMonths) || 60) / 12)),
      monthlyPrepayment: Math.round((Number(largest.emi) || 10000) * 0.15),
    };
  };

  const [mode, setMode] = useState('personalized');
  const [inputs, setInputs] = useState(getPersonalized);

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    setInputs(nextMode === 'personalized' ? getPersonalized() : MANUAL_DEFAULTS);
  };

  const results = useMemo(() => simulateLoan(inputs), [inputs]);
  const setField = (k, v) => setInputs((p) => ({ ...p, [k]: v }));

  const summaryMetrics = {
    'Monthly EMI': formatINR(results.emi),
    'Interest Saved': formatCompactINR(results.interestSaved),
    'Months Cut': `${results.monthsCut} mo`,
    'Total Interest': formatCompactINR(results.newInterest),
    compareValue: results.interestSaved,
    compareLabel: 'Interest Saved (₹)',
  };

  return (
    <SimulatorShell
      simulatorType="loan"
      title="Loan & EMI Simulator"
      subtitle="See how optional monthly prepayments slash total interest paid and shorten your loan tenure."
      badge="Debt Control"
      mode={mode}
      onModeChange={handleModeChange}
      onReset={() => setInputs(mode === 'personalized' ? getPersonalized() : MANUAL_DEFAULTS)}
      inputs={inputs}
      results={results}
      summaryMetrics={summaryMetrics}
      defaultScenarioTitle={`Loan ${formatCompactINR(inputs.principal)} · +${formatINR(inputs.monthlyPrepayment)}/mo`}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Standard EMI"
          value={formatINR(results.emi)}
          subtitle={`Base tenure: ${formatMonths(results.baseMonths)}`}
          tone="navy"
        />
        <StatCard
          title="Interest Saved"
          value={formatCompactINR(results.interestSaved)}
          subtitle={formatINR(results.interestSaved)}
          tone="emerald"
        />
        <StatCard
          title="Time Saved"
          value={formatMonths(results.monthsCut)}
          subtitle={`New tenure: ${formatMonths(results.newMonths)}`}
          tone="blue"
        />
        <StatCard
          title="Total Interest (New)"
          value={formatCompactINR(results.newInterest)}
          subtitle={`Down from ${formatCompactINR(results.baseInterest)}`}
          tone="amber"
        />
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-4 p-6 space-y-5">
          <h2 className="text-base font-bold text-slate-900">Loan Inputs</h2>
          <SliderField
            label="Loan Principal (₹)"
            value={inputs.principal}
            displayValue={formatCompactINR(inputs.principal)}
            min={50000}
            max={20000000}
            step={25000}
            onChange={(v) => setField('principal', v)}
            hint={{ min: '₹50K', max: '₹2Cr' }}
          />
          <SliderField
            label="Interest Rate (% APR)"
            value={inputs.annualRate}
            displayValue={formatPercent(inputs.annualRate, 2)}
            min={1}
            max={24}
            step={0.25}
            onChange={(v) => setField('annualRate', v)}
            hint={{ min: '1%', max: '24%' }}
          />
          <SliderField
            label="Remaining Tenure (Years)"
            value={inputs.tenureYears}
            displayValue={`${inputs.tenureYears} yrs`}
            min={1}
            max={30}
            step={1}
            onChange={(v) => setField('tenureYears', v)}
            hint={{ min: '1 yr', max: '30 yrs' }}
          />
          <SliderField
            label="Extra Monthly Prepayment (₹)"
            value={inputs.monthlyPrepayment}
            displayValue={formatINR(inputs.monthlyPrepayment)}
            min={0}
            max={100000}
            step={500}
            onChange={(v) => setField('monthlyPrepayment', v)}
            hint={{ min: '₹0', max: '₹1L' }}
          />
        </Card>

        <Card className="lg:col-span-8 p-6 flex flex-col">
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900">Remaining Balance Curve</h2>
            <p className="text-xs text-slate-500">Standard schedule vs. accelerated prepayment schedule</p>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={results.chartData} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="loanPre" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis
                  tickFormatter={(v) => formatCompactINR(v)}
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                  width={62}
                />
                <Tooltip formatter={(val) => formatINR(val)} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Area
                  type="monotone"
                  dataKey="baseBalance"
                  name="Standard Balance"
                  stroke="#0F172A"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  fillOpacity={0}
                />
                <Area
                  type="monotone"
                  dataKey="prepayBalance"
                  name="With Prepayment"
                  stroke="#10B981"
                  strokeWidth={2.5}
                  fill="url(#loanPre)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </SimulatorShell>
  );
}

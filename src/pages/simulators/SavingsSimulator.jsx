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
import { simulateSavings } from '../../utils/financeMath';
import { formatCompactINR, formatINR, formatPercent } from '../../utils/format';

const MANUAL_DEFAULTS = {
  lumpsum: 100000,
  monthlySip: 15000,
  annualReturn: 12,
  years: 15,
  inflationRate: 6,
};

export default function SavingsSimulator() {
  const { metrics } = useFinance();
  const getPersonalized = () => ({
    lumpsum: Math.max(0, Math.round(metrics.liquidSavings || 50000)),
    monthlySip: Math.max(2000, Math.round(metrics.monthlySavings > 0 ? metrics.monthlySavings * 0.6 : 10000)),
    annualReturn: 12,
    years: 15,
    inflationRate: 6,
  });

  const [mode, setMode] = useState('personalized');
  const [inputs, setInputs] = useState(getPersonalized);

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    setInputs(nextMode === 'personalized' ? getPersonalized() : MANUAL_DEFAULTS);
  };

  const results = useMemo(() => simulateSavings(inputs), [inputs]);

  const setField = (key, val) => setInputs((prev) => ({ ...prev, [key]: val }));

  const summaryMetrics = {
    'Future Value': formatCompactINR(results.nominalTotal),
    'Inflation-Adjusted': formatCompactINR(results.realTotal),
    'Total Invested': formatCompactINR(results.totalInvested),
    'Estimated Gains': formatCompactINR(results.totalGains),
    compareValue: results.nominalTotal,
    compareLabel: 'Future Corpus (₹)',
  };

  return (
    <SimulatorShell
      simulatorType="savings"
      title="Savings & SIP Simulator"
      subtitle="Project lumpsum + monthly SIP compounding and compare nominal wealth with inflation-adjusted value."
      badge="Wealth Growth"
      mode={mode}
      onModeChange={handleModeChange}
      onReset={() => setInputs(mode === 'personalized' ? getPersonalized() : MANUAL_DEFAULTS)}
      inputs={inputs}
      results={results}
      summaryMetrics={summaryMetrics}
      defaultScenarioTitle={`SIP ${formatCompactINR(inputs.monthlySip)}/mo · ${inputs.years} yrs`}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Future Value (Nominal)"
          value={formatCompactINR(results.nominalTotal)}
          subtitle={formatINR(results.nominalTotal)}
          tone="emerald"
        />
        <StatCard
          title="Today's Money (Real)"
          value={formatCompactINR(results.realTotal)}
          subtitle={`Adjusted for ${formatPercent(inputs.inflationRate, 1)} inflation`}
          tone="navy"
        />
        <StatCard
          title="Total Invested"
          value={formatCompactINR(results.totalInvested)}
          subtitle={`${results.wealthMultiple.toFixed(2)}x wealth multiple`}
          tone="blue"
        />
        <StatCard
          title="Wealth Gained"
          value={formatCompactINR(results.totalGains)}
          subtitle={`Inflation drag: ${formatCompactINR(results.inflationDrag)}`}
          tone="amber"
        />
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-4 p-6 space-y-5">
          <h2 className="text-base font-bold text-slate-900">Parameters</h2>
          <SliderField
            label="Initial Lumpsum (₹)"
            value={inputs.lumpsum}
            displayValue={formatINR(inputs.lumpsum)}
            min={0}
            max={2500000}
            step={10000}
            onChange={(v) => setField('lumpsum', v)}
            hint={{ min: '₹0', max: '₹25L' }}
          />
          <SliderField
            label="Monthly SIP (₹)"
            value={inputs.monthlySip}
            displayValue={formatINR(inputs.monthlySip)}
            min={0}
            max={200000}
            step={500}
            onChange={(v) => setField('monthlySip', v)}
            hint={{ min: '₹0', max: '₹2L' }}
          />
          <SliderField
            label="Expected Annual Return (%)"
            value={inputs.annualReturn}
            displayValue={formatPercent(inputs.annualReturn)}
            min={1}
            max={24}
            step={0.5}
            onChange={(v) => setField('annualReturn', v)}
            hint={{ min: '1%', max: '24%' }}
          />
          <SliderField
            label="Investment Tenure (Years)"
            value={inputs.years}
            displayValue={`${inputs.years} yrs`}
            min={1}
            max={40}
            step={1}
            onChange={(v) => setField('years', v)}
            hint={{ min: '1 yr', max: '40 yrs' }}
          />
          <SliderField
            label="Expected Inflation (%)"
            value={inputs.inflationRate}
            displayValue={formatPercent(inputs.inflationRate)}
            min={0}
            max={12}
            step={0.5}
            onChange={(v) => setField('inflationRate', v)}
            hint={{ min: '0%', max: '12%' }}
          />
        </Card>

        <Card className="lg:col-span-8 p-6 flex flex-col">
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900">Wealth Trajectory</h2>
            <p className="text-xs text-slate-500">
              Nominal corpus vs. inflation-adjusted real value vs. invested principal
            </p>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={results.yearlyData} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="savNom" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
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
                  dataKey="nominalValue"
                  name="Nominal Value"
                  stroke="#10B981"
                  strokeWidth={2.5}
                  fill="url(#savNom)"
                />
                <Area
                  type="monotone"
                  dataKey="realValue"
                  name="Inflation-Adjusted"
                  stroke="#0F172A"
                  strokeWidth={2}
                  fillOpacity={0}
                />
                <Area
                  type="monotone"
                  dataKey="invested"
                  name="Total Invested"
                  stroke="#3B82F6"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  fillOpacity={0}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </SimulatorShell>
  );
}

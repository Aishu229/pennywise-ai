import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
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
import { GitCompareArrows, Trash2, FlaskConical, CheckSquare, Square } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { useToast } from '../context/ToastContext';
import { Card, Badge, Button, EmptyState } from '../components/UI';
import ConfirmDialog from '../components/ConfirmDialog';
import { CHART_COLORS, SIMULATOR_MAP } from '../utils/constants';
import { formatCompactINR } from '../utils/format';

export default function ComparePage() {
  const { scenarios, deleteScenario } = useFinance();
  const { showToast } = useToast();

  const [selectedIds, setSelectedIds] = useState([]);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const toggleSelect = (id) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 4) {
        showToast('You can compare up to 4 scenarios side-by-side.', 'info');
        return prev;
      }
      return [...prev, id];
    });
  };

  const selectedScenarios = useMemo(
    () => scenarios.filter((s) => selectedIds.includes(s.id)),
    [scenarios, selectedIds]
  );

  const chartData = useMemo(() => {
    return selectedScenarios.map((s) => ({
      name: s.title.length > 18 ? `${s.title.slice(0, 16)}…` : s.title,
      value: Number(s.summaryMetrics?.compareValue || 0),
      label: s.summaryMetrics?.compareLabel || 'Headline Metric',
    }));
  }, [selectedScenarios]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteScenario(deleteTarget.id);
      setSelectedIds((prev) => prev.filter((id) => id !== deleteTarget.id));
      showToast('Scenario deleted.', 'info');
      setDeleteTarget(null);
    } catch (err) {
      showToast(err.message || 'Delete failed.', 'error');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Scenario Comparison Centre
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Select 2–4 saved What-If scenarios to compare key metrics side-by-side.
          </p>
        </div>
        <Link to="/what-if">
          <Button size="sm">
            <FlaskConical className="w-4 h-4" />
            New Simulation
          </Button>
        </Link>
      </div>

      {scenarios.length === 0 ? (
        <Card>
          <EmptyState
            icon={GitCompareArrows}
            title="No saved scenarios yet"
            description="Run any simulator in the What-If Studio and click 'Save Scenario' to compare plans here."
            action={
              <Link to="/what-if">
                <Button size="sm">Go to What-If Studio</Button>
              </Link>
            }
          />
        </Card>
      ) : (
        <>
          {/* Selection Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {scenarios.map((s) => {
              const sim = SIMULATOR_MAP[s.simulatorType];
              const isSelected = selectedIds.includes(s.id);
              const metricsEntries = Object.entries(s.summaryMetrics || {}).filter(
                ([k]) => !k.startsWith('compare')
              );

              return (
                <Card
                  key={s.id}
                  className={`p-5 transition-all ${
                    isSelected ? 'ring-2 ring-emerald-500 border-emerald-400 bg-emerald-50/20' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => toggleSelect(s.id)}
                      className="flex items-start gap-2.5 text-left flex-1 cursor-pointer"
                    >
                      {isSelected ? (
                        <CheckSquare className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-5 h-5 text-slate-300 shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-slate-900 truncate">{s.title}</div>
                        <div className="mt-1">
                          <Badge tone={sim?.accent || 'slate'}>{sim?.shortTitle || s.simulatorType}</Badge>
                        </div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(s)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                      aria-label="Delete scenario"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2 mt-4">
                    {metricsEntries.slice(0, 4).map(([k, v]) => (
                      <div key={k} className="bg-slate-50 rounded-lg p-2 border border-slate-100">
                        <div className="text-[10px] text-slate-500 truncate">{k}</div>
                        <div className="text-xs font-bold text-slate-900 tabular-nums mt-0.5 truncate">
                          {String(v)}
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Comparison Panel */}
          {selectedScenarios.length >= 2 ? (
            <div className="grid lg:grid-cols-12 gap-6 pt-2">
              <Card className="lg:col-span-6 p-6">
                <h2 className="text-base font-bold text-slate-900 mb-1">
                  Headline Comparison Chart
                </h2>
                <p className="text-xs text-slate-500 mb-4">
                  Visual comparison of each scenario&apos;s primary metric
                </p>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 10, right: 12, left: 0, bottom: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                      <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} />
                      <YAxis
                        tickFormatter={(v) => (v > 1000 ? formatCompactINR(v) : String(v))}
                        tick={{ fontSize: 11, fill: '#64748B' }}
                        width={60}
                      />
                      <Tooltip
                        formatter={(val, _n, props) => [
                          val > 1000 ? formatCompactINR(val) : val,
                          props.payload.label,
                        ]}
                      />
                      <Bar dataKey="value" radius={[8, 8, 0, 0]} barSize={44}>
                        {chartData.map((_, i) => (
                          <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              <Card className="lg:col-span-6 overflow-hidden">
                <div className="p-5 border-b border-slate-100">
                  <h2 className="text-base font-bold text-slate-900">Side-by-Side Breakdown</h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200/80">
                      <tr>
                        <th className="py-3 px-4 font-bold text-slate-500">Scenario</th>
                        <th className="py-3 px-4 font-bold text-slate-500">Simulator</th>
                        <th className="py-3 px-4 font-bold text-slate-500">Key Outputs</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {selectedScenarios.map((s) => {
                        const entries = Object.entries(s.summaryMetrics || {}).filter(
                          ([k]) => !k.startsWith('compare')
                        );
                        return (
                          <tr key={s.id}>
                            <td className="py-3 px-4 font-bold text-slate-900 align-top">
                              {s.title}
                            </td>
                            <td className="py-3 px-4 align-top">
                              <Badge tone={SIMULATOR_MAP[s.simulatorType]?.accent || 'slate'}>
                                {SIMULATOR_MAP[s.simulatorType]?.shortTitle || s.simulatorType}
                              </Badge>
                            </td>
                            <td className="py-3 px-4 space-y-1 align-top">
                              {entries.map(([k, v]) => (
                                <div key={k} className="flex justify-between gap-3">
                                  <span className="text-slate-500">{k}:</span>
                                  <span className="font-bold text-slate-900 tabular-nums">
                                    {String(v)}
                                  </span>
                                </div>
                              ))}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>
          ) : (
            <Card className="p-6 text-center text-sm text-slate-500">
              Select at least <span className="font-bold text-slate-800">2 scenarios</span> above to
              activate the side-by-side comparison chart and table.
            </Card>
          )}
        </>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Saved Scenario?"
        description={`Remove "${deleteTarget?.title || ''}" from your saved comparisons?`}
      />
    </div>
  );
}

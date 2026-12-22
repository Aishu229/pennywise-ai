import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  CreditCard,
  ArrowRight,
  FlaskConical,
  Plus,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { useFinance } from '../context/FinanceContext';
import { Card, StatCard, Button, SkeletonCard, EmptyState, Badge } from '../components/UI';
import {
  formatCompactINR,
  formatDateShort,
  formatINR,
  formatMonthLabel,
  formatPercent,
  round0,
} from '../utils/format';
import { CHART_COLORS } from '../utils/constants';

export default function DashboardPage() {
  const { transactions, loading, metrics } = useFinance();

  // Build 6-month cashflow trend
  const trendData = useMemo(() => {
    const map = {};
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      map[key] = { key, label: formatMonthLabel(key), income: 0, expense: 0 };
    }

    for (const tx of transactions) {
      if (typeof tx.date !== 'string') continue;
      const key = tx.date.slice(0, 7);
      if (!map[key]) continue;
      if (tx.type === 'income') map[key].income += Number(tx.amount) || 0;
      else map[key].expense += Number(tx.amount) || 0;
    }

    return Object.values(map).map((m) => ({
      ...m,
      income: round0(m.income),
      expense: round0(m.expense),
    }));
  }, [transactions]);

  // Build category spending donut data (this month, fallback to all expenses)
  const categoryData = useMemo(() => {
    const source =
      Object.keys(metrics.categorySpendThisMonth).length > 0
        ? metrics.categorySpendThisMonth
        : transactions
            .filter((t) => t.type === 'expense')
            .reduce((acc, t) => {
              const cat = t.category || 'Other';
              acc[cat] = (acc[cat] || 0) + (Number(t.amount) || 0);
              return acc;
            }, {});

    return Object.entries(source)
      .map(([name, value]) => ({ name, value: round0(value) }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
  }, [metrics.categorySpendThisMonth, transactions]);

  const recentTx = transactions.slice(0, 6);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <SkeletonCard rows={4} />
          </div>
          <SkeletonCard rows={4} />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Financial Overview</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Real-time snapshot of your income, spending, savings, and active debt.
          </p>
        </div>
        <div className="flex items-center gap-2.5 flex-wrap">
          <Link to="/what-if">
            <Button variant="tint" size="sm">
              <FlaskConical className="w-4 h-4" />
              What-If Studio
            </Button>
          </Link>
          <Link to="/transactions">
            <Button size="sm">
              <Plus className="w-4 h-4" />
              Add Transaction
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <StatCard
          title="Net Balance"
          value={formatINR(metrics.netBalance)}
          subtitle="All-time income minus expenses"
          icon={Wallet}
          tone="navy"
        />
        <StatCard
          title="Monthly Income"
          value={formatINR(metrics.monthlyIncome)}
          subtitle="This calendar month"
          icon={TrendingUp}
          tone="emerald"
        />
        <StatCard
          title="Monthly Expense"
          value={formatINR(metrics.monthlyExpense)}
          subtitle="This calendar month"
          icon={TrendingDown}
          tone="rose"
        />
        <StatCard
          title="Savings Rate"
          value={formatPercent(metrics.savingsRate)}
          subtitle={`${formatINR(metrics.monthlySavings)} saved/mo`}
          icon={PiggyBank}
          tone={metrics.savingsRate >= 20 ? 'emerald' : 'amber'}
        />
        <StatCard
          title="Active Debt"
          value={formatINR(metrics.totalDebt)}
          subtitle={`Total EMI ${formatINR(metrics.totalEmi)}/mo`}
          icon={CreditCard}
          tone="blue"
        />
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="p-5 lg:col-span-2 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Income vs. Expense Trend</h2>
              <p className="text-xs text-slate-500">Last 6 months cashflow overview</p>
            </div>
            <Badge tone="emerald">INR (₹)</Badge>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 8, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="incGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0F172A" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#0F172A" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis
                  tickFormatter={(v) => formatCompactINR(v)}
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                  width={60}
                />
                <Tooltip
                  formatter={(value) => formatINR(value)}
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid #E2E8F0',
                    fontSize: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="income"
                  name="Income"
                  stroke="#10B981"
                  strokeWidth={2.5}
                  fill="url(#incGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="expense"
                  name="Expense"
                  stroke="#0F172A"
                  strokeWidth={2}
                  fill="url(#expGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5 flex flex-col">
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900">Spending Breakdown</h2>
            <p className="text-xs text-slate-500">Top expense categories</p>
          </div>
          {categoryData.length === 0 ? (
            <EmptyState
              icon={PiggyBank}
              title="No expenses yet"
              description="Add expense transactions to see your spending distribution."
            />
          ) : (
            <div className="flex-1 flex flex-col justify-between gap-3">
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={78}
                      paddingAngle={3}
                    >
                      {categoryData.map((_, i) => (
                        <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(val) => formatINR(val)} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2">
                {categoryData.map((c, i) => (
                  <div key={c.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }}
                      />
                      <span className="text-slate-700 font-medium truncate">{c.name}</span>
                    </div>
                    <span className="font-bold text-slate-900 tabular-nums shrink-0 ml-2">
                      {formatINR(c.value)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Recent Transactions + What-If CTA */}
      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Recent Transactions</h2>
              <p className="text-xs text-slate-500">Latest activity synced from Firestore</p>
            </div>
            <Link
              to="/transactions"
              className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 inline-flex items-center gap-1"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {recentTx.length === 0 ? (
            <EmptyState
              icon={Wallet}
              title="No transactions recorded"
              description="Log your first income or expense to unlock live charts and Personalized What-If simulations."
              action={
                <Link to="/transactions">
                  <Button size="sm">
                    <Plus className="w-4 h-4" />
                    Add First Transaction
                  </Button>
                </Link>
              }
            />
          ) : (
            <div className="divide-y divide-slate-100">
              {recentTx.map((tx) => (
                <div
                  key={tx.id}
                  className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 truncate">
                      {tx.category}
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      {formatDateShort(tx.date)}
                      {tx.note ? ` · ${tx.note}` : ''}
                    </div>
                  </div>
                  <div
                    className={`text-sm font-bold tabular-nums shrink-0 ${
                      tx.type === 'income' ? 'text-emerald-600' : 'text-slate-900'
                    }`}
                  >
                    {tx.type === 'income' ? '+' : '-'}
                    {formatINR(tx.amount)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="bg-slate-900 text-white p-6 flex flex-col justify-between border-slate-800 relative overflow-hidden">
          <div className="absolute -right-10 -bottom-10 w-44 h-44 rounded-full bg-emerald-500/20 blur-2xl pointer-events-none" />
          <div className="relative space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <FlaskConical className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold leading-snug">Test big decisions risk-free</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Launch the isolated What-If Studio to simulate SIP wealth, loan prepayments, emergency runways, Snowball vs. Avalanche payoff, and life events using your live numbers.
            </p>
          </div>
          <div className="relative pt-5">
            <Link to="/what-if">
              <Button className="w-full">
                Open What-If Studio
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { Plus, Target, PiggyBank, AlertTriangle, Pencil, Trash2, CheckCircle2 } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { useToast } from '../context/ToastContext';
import {
  Card,
  Button,
  Modal,
  InputField,
  SelectField,
  ProgressBar,
  Badge,
  EmptyState,
} from '../components/UI';
import ConfirmDialog from '../components/ConfirmDialog';
import { EXPENSE_CATEGORIES } from '../utils/constants';
import { formatDateShort, formatINR, formatPercent } from '../utils/format';

export default function BudgetsGoalsPage() {
  const {
    budgets,
    goals,
    metrics,
    addBudget,
    updateBudget,
    deleteBudget,
    addGoal,
    updateGoal,
    addFundsToGoal,
    deleteGoal,
  } = useFinance();
  const { showToast } = useToast();

  // Budget Modal state
  const [budgetModal, setBudgetModal] = useState(false);
  const [editingBudget, setEditingBudget] = useState(null);
  const [budgetForm, setBudgetForm] = useState({ category: EXPENSE_CATEGORIES[0], monthlyLimit: '' });

  // Goal Modal state
  const [goalModal, setGoalModal] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [goalForm, setGoalForm] = useState({
    name: '',
    targetAmount: '',
    currentAmount: '',
    deadline: '',
  });

  // Add Funds Modal state
  const [fundGoal, setFundGoal] = useState(null);
  const [fundAmount, setFundAmount] = useState('');

  // Confirm delete state
  const [deleteTarget, setDeleteTarget] = useState(null);

  const handleSaveBudget = async (e) => {
    e.preventDefault();
    if (!budgetForm.monthlyLimit || Number(budgetForm.monthlyLimit) <= 0) {
      return showToast('Enter a valid monthly budget limit.', 'error');
    }
    try {
      if (editingBudget) {
        await updateBudget(editingBudget.id, budgetForm);
        showToast('Budget updated.', 'success');
      } else {
        await addBudget(budgetForm);
        showToast('Monthly budget created.', 'success');
      }
      setBudgetModal(false);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleSaveGoal = async (e) => {
    e.preventDefault();
    if (!goalForm.name.trim()) return showToast('Enter a goal name.', 'error');
    if (!goalForm.targetAmount || Number(goalForm.targetAmount) <= 0) {
      return showToast('Enter a valid target amount.', 'error');
    }
    try {
      if (editingGoal) {
        await updateGoal(editingGoal.id, goalForm);
        showToast('Goal updated.', 'success');
      } else {
        await addGoal(goalForm);
        showToast('Savings goal added.', 'success');
      }
      setGoalModal(false);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleAddFunds = async (e) => {
    e.preventDefault();
    const amt = Number(fundAmount);
    if (!fundGoal || !amt || amt <= 0) return showToast('Enter a positive amount.', 'error');
    try {
      await addFundsToGoal(fundGoal.id, fundGoal.currentAmount, amt);
      showToast(`Added ${formatINR(amt)} to ${fundGoal.name}!`, 'success');
      setFundGoal(null);
      setFundAmount('');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      if (deleteTarget.kind === 'budget') await deleteBudget(deleteTarget.id);
      else await deleteGoal(deleteTarget.id);
      showToast(`${deleteTarget.kind === 'budget' ? 'Budget' : 'Goal'} deleted.`, 'info');
      setDeleteTarget(null);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Budgets &amp; Goals</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Monitor monthly category limits (alerts at 80% &amp; 100%) and grow your savings targets.
        </p>
      </div>

      {/* Budgets Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-slate-900">Monthly Budgets</h2>
            <Badge tone="slate">{budgets.length}</Badge>
          </div>
          <Button
            size="sm"
            onClick={() => {
              setEditingBudget(null);
              setBudgetForm({ category: EXPENSE_CATEGORIES[0], monthlyLimit: '' });
              setBudgetModal(true);
            }}
          >
            <Plus className="w-4 h-4" />
            New Budget
          </Button>
        </div>

        {budgets.length === 0 ? (
          <Card>
            <EmptyState
              icon={Target}
              title="No category budgets yet"
              description="Set monthly spending limits for Food, Rent, or Shopping to get automatic 80% and 100% alerts."
            />
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {budgets.map((b) => {
              const spent = Number(metrics.categorySpendThisMonth[b.category] || 0);
              const limit = Math.max(1, Number(b.monthlyLimit) || 1);
              const pct = (spent / limit) * 100;
              const isAlert = pct >= 100;
              const isWarning = pct >= 80 && pct < 100;
              const tone = isAlert ? 'rose' : isWarning ? 'amber' : 'emerald';

              return (
                <Card key={b.id} className="p-5 space-y-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">{b.category}</h3>
                      <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                        {formatINR(spent)} spent of {formatINR(limit)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingBudget(b);
                          setBudgetForm({ category: b.category, monthlyLimit: String(b.monthlyLimit) });
                          setBudgetModal(true);
                        }}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget({ kind: 'budget', id: b.id, name: b.category })}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <ProgressBar value={pct} tone={tone} />

                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-700 tabular-nums">
                      {formatPercent(pct, 0)} used
                    </span>
                    {isAlert ? (
                      <Badge tone="rose">
                        <AlertTriangle className="w-3 h-3" /> Limit reached
                      </Badge>
                    ) : isWarning ? (
                      <Badge tone="amber">
                        <AlertTriangle className="w-3 h-3" /> Near limit
                      </Badge>
                    ) : (
                      <span className="text-emerald-600 font-semibold tabular-nums">
                        {formatINR(Math.max(0, limit - spent))} left
                      </span>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      {/* Goals Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-slate-900">Savings Goals</h2>
            <Badge tone="emerald">{goals.length}</Badge>
          </div>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              setEditingGoal(null);
              setGoalForm({ name: '', targetAmount: '', currentAmount: '0', deadline: '' });
              setGoalModal(true);
            }}
          >
            <Plus className="w-4 h-4" />
            New Goal
          </Button>
        </div>

        {goals.length === 0 ? (
          <Card>
            <EmptyState
              icon={PiggyBank}
              title="No savings goals yet"
              description="Track milestones like an Emergency Fund, Vacation, or Home Down Payment."
            />
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {goals.map((g) => {
              const target = Math.max(1, Number(g.targetAmount) || 1);
              const current = Number(g.currentAmount) || 0;
              const pct = Math.min(100, (current / target) * 100);
              const done = current >= target;

              return (
                <Card key={g.id} className="p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">{g.name}</h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {g.deadline ? `Target date: ${formatDateShort(g.deadline)}` : 'Flexible timeline'}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingGoal(g);
                            setGoalForm({
                              name: g.name,
                              targetAmount: String(g.targetAmount),
                              currentAmount: String(g.currentAmount),
                              deadline: g.deadline || '',
                            });
                            setGoalModal(true);
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget({ kind: 'goal', id: g.id, name: g.name })}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-baseline justify-between">
                      <span className="text-xl font-bold text-slate-900 tabular-nums">
                        {formatINR(current)}
                      </span>
                      <span className="text-xs text-slate-500 tabular-nums">
                        of {formatINR(target)}
                      </span>
                    </div>

                    <ProgressBar value={pct} tone={done ? 'emerald' : 'blue'} />
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    {done ? (
                      <Badge tone="emerald">
                        <CheckCircle2 className="w-3 h-3" /> Goal reached
                      </Badge>
                    ) : (
                      <span className="text-xs font-semibold text-slate-600 tabular-nums">
                        {formatPercent(pct, 0)} funded
                      </span>
                    )}
                    <Button
                      size="sm"
                      variant="tint"
                      onClick={() => {
                        setFundGoal(g);
                        setFundAmount('');
                      }}
                    >
                      + Add Funds
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      {/* Budget Modal */}
      <Modal
        open={budgetModal}
        onClose={() => setBudgetModal(false)}
        title={editingBudget ? 'Edit Monthly Budget' : 'New Monthly Budget'}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSaveBudget} className="space-y-4">
          <SelectField
            label="Expense Category"
            value={budgetForm.category}
            onChange={(e) => setBudgetForm({ ...budgetForm, category: e.target.value })}
          >
            {EXPENSE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </SelectField>
          <InputField
            label="Monthly Limit (₹)"
            type="number"
            min="1"
            placeholder="e.g. 15000"
            value={budgetForm.monthlyLimit}
            onChange={(e) => setBudgetForm({ ...budgetForm, monthlyLimit: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setBudgetModal(false)}>
              Cancel
            </Button>
            <Button type="submit">{editingBudget ? 'Save Changes' : 'Create Budget'}</Button>
          </div>
        </form>
      </Modal>

      {/* Goal Modal */}
      <Modal
        open={goalModal}
        onClose={() => setGoalModal(false)}
        title={editingGoal ? 'Edit Savings Goal' : 'New Savings Goal'}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSaveGoal} className="space-y-4">
          <InputField
            label="Goal Name"
            placeholder="e.g. Emergency Fund"
            value={goalForm.name}
            onChange={(e) => setGoalForm({ ...goalForm, name: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-3">
            <InputField
              label="Target Amount (₹)"
              type="number"
              min="1"
              value={goalForm.targetAmount}
              onChange={(e) => setGoalForm({ ...goalForm, targetAmount: e.target.value })}
            />
            <InputField
              label="Current Saved (₹)"
              type="number"
              min="0"
              value={goalForm.currentAmount}
              onChange={(e) => setGoalForm({ ...goalForm, currentAmount: e.target.value })}
            />
          </div>
          <InputField
            label="Target Deadline (optional)"
            type="date"
            value={goalForm.deadline}
            onChange={(e) => setGoalForm({ ...goalForm, deadline: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setGoalModal(false)}>
              Cancel
            </Button>
            <Button type="submit">{editingGoal ? 'Save Changes' : 'Create Goal'}</Button>
          </div>
        </form>
      </Modal>

      {/* Quick Add Funds Modal */}
      <Modal
        open={Boolean(fundGoal)}
        onClose={() => setFundGoal(null)}
        title={`Add Funds to ${fundGoal?.name || ''}`}
        subtitle={`Currently saved: ${formatINR(fundGoal?.currentAmount || 0)}`}
        maxWidth="max-w-sm"
      >
        <form onSubmit={handleAddFunds} className="space-y-4">
          <InputField
            label="Amount to Add (₹)"
            type="number"
            min="1"
            placeholder="e.g. 5000"
            value={fundAmount}
            onChange={(e) => setFundAmount(e.target.value)}
            autoFocus
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setFundGoal(null)}>
              Cancel
            </Button>
            <Button type="submit">+ Add Funds</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title={`Delete ${deleteTarget?.kind === 'budget' ? 'Budget' : 'Goal'}?`}
        description={`Remove "${deleteTarget?.name || ''}" permanently?`}
      />
    </div>
  );
}

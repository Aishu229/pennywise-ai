import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, CreditCard, Pencil, Trash2, FlaskConical } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { useToast } from '../context/ToastContext';
import { Card, StatCard, Button, Modal, InputField, EmptyState, Badge } from '../components/UI';
import ConfirmDialog from '../components/ConfirmDialog';
import { formatINR, formatMonths, formatPercent } from '../utils/format';

const EMPTY_DEBT = {
  name: '',
  principal: '',
  interestRate: '',
  emi: '',
  remainingTenureMonths: '',
};

export default function DebtsPage() {
  const { debts, metrics, addDebt, updateDebt, deleteDebt } = useFinance();
  const { showToast } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_DEBT);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const avgApr =
    debts.length > 0
      ? debts.reduce((s, d) => s + Number(d.interestRate || 0), 0) / debts.length
      : 0;

  const openAdd = () => {
    setEditing(null);
    setForm(EMPTY_DEBT);
    setModalOpen(true);
  };

  const openEdit = (d) => {
    setEditing(d);
    setForm({
      name: d.name,
      principal: String(d.principal),
      interestRate: String(d.interestRate),
      emi: String(d.emi),
      remainingTenureMonths: String(d.remainingTenureMonths),
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return showToast('Enter a loan or card name.', 'error');
    if (!form.principal || Number(form.principal) <= 0) {
      return showToast('Enter a valid remaining principal.', 'error');
    }
    try {
      if (editing) {
        await updateDebt(editing.id, form);
        showToast('Debt updated.', 'success');
      } else {
        await addDebt(form);
        showToast('Debt added.', 'success');
      }
      setModalOpen(false);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteDebt(deleteTarget.id);
      showToast('Debt removed.', 'info');
      setDeleteTarget(null);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Debts &amp; Loans</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Track active loans and credit cards. Feeds directly into the Debt Payoff simulator.
          </p>
        </div>
        <div className="flex items-center gap-2.5 flex-wrap">
          <Link to="/what-if/debt-payoff">
            <Button variant="tint" size="sm">
              <FlaskConical className="w-4 h-4" />
              Simulate Payoff
            </Button>
          </Link>
          <Button size="sm" onClick={openAdd}>
            <Plus className="w-4 h-4" />
            Add Debt
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Total Outstanding"
          value={formatINR(metrics.totalDebt)}
          subtitle={`${debts.length} active account(s)`}
          icon={CreditCard}
          tone="navy"
        />
        <StatCard
          title="Total Monthly EMI"
          value={formatINR(metrics.totalEmi)}
          subtitle="Combined minimum commitments"
          tone="amber"
        />
        <StatCard
          title="Average APR"
          value={formatPercent(avgApr)}
          subtitle="Simple average interest rate"
          tone="rose"
        />
      </div>

      {debts.length === 0 ? (
        <Card>
          <EmptyState
            icon={CreditCard}
            title="Debt-free or none added yet"
            description="Add your loans or credit cards to track balances and compare Snowball vs. Avalanche payoff strategies."
            action={
              <Button size="sm" onClick={openAdd}>
                <Plus className="w-4 h-4" />
                Add First Debt
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {debts.map((d) => (
            <Card key={d.id} className="p-5 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-slate-900">{d.name}</h3>
                  <Badge tone={Number(d.interestRate) >= 15 ? 'rose' : 'blue'}>
                    {formatPercent(d.interestRate)} APR
                  </Badge>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(d)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(d)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                  <div className="text-[11px] font-medium text-slate-500">Principal Left</div>
                  <div className="text-sm font-bold text-slate-900 tabular-nums mt-0.5">
                    {formatINR(d.principal)}
                  </div>
                </div>
                <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                  <div className="text-[11px] font-medium text-slate-500">Monthly EMI</div>
                  <div className="text-sm font-bold text-slate-900 tabular-nums mt-0.5">
                    {formatINR(d.emi)}
                  </div>
                </div>
              </div>

              <div className="text-xs text-slate-500 flex items-center justify-between pt-1 border-t border-slate-100">
                <span>Remaining Tenure</span>
                <span className="font-semibold text-slate-700">
                  {formatMonths(d.remainingTenureMonths)}
                </span>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Debt / Loan' : 'Add Debt / Loan'}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <InputField
            label="Loan / Credit Card Name"
            placeholder="e.g. HDFC Home Loan"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-3">
            <InputField
              label="Principal Remaining (₹)"
              type="number"
              min="1"
              value={form.principal}
              onChange={(e) => setForm({ ...form, principal: e.target.value })}
            />
            <InputField
              label="Interest Rate (% APR)"
              type="number"
              min="0"
              step="0.05"
              value={form.interestRate}
              onChange={(e) => setForm({ ...form, interestRate: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <InputField
              label="Monthly EMI (₹)"
              type="number"
              min="0"
              value={form.emi}
              onChange={(e) => setForm({ ...form, emi: e.target.value })}
            />
            <InputField
              label="Remaining Months"
              type="number"
              min="0"
              value={form.remainingTenureMonths}
              onChange={(e) => setForm({ ...form, remainingTenureMonths: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">{editing ? 'Save Changes' : 'Add Debt'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Debt?"
        description={`Remove "${deleteTarget?.name || ''}" from your active debts?`}
      />
    </div>
  );
}

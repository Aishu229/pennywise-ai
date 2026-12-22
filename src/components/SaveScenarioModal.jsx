import React, { useState, useEffect } from 'react';
import { BookmarkPlus } from 'lucide-react';
import { Button, InputField, Modal } from './UI';
import { useFinance } from '../context/FinanceContext';
import { useToast } from '../context/ToastContext';

export default function SaveScenarioModal({
  open,
  onClose,
  simulatorType,
  defaultTitle,
  inputs,
  summaryMetrics,
}) {
  const { saveScenario } = useFinance();
  const { showToast } = useToast();
  const [title, setTitle] = useState(defaultTitle || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setTitle(defaultTitle || '');
      setError('');
    }
  }, [open, defaultTitle]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a name for this scenario.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await saveScenario({
        simulatorType,
        title: title.trim(),
        inputs,
        summaryMetrics,
      });
      showToast('Scenario saved to Comparison Centre!', 'success');
      onClose();
    } catch (err) {
      setError(err.message || 'Could not save scenario.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Save What-If Scenario"
      subtitle="Saved privately in your Firestore account for side-by-side comparison."
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <InputField
          label="Scenario Name"
          placeholder="e.g., Aggressive SIP 15yr Plan"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          error={error}
          autoFocus
        />

        {summaryMetrics && Object.keys(summaryMetrics).length > 0 && (
          <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200/80 space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Snapshot Metrics
            </div>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(summaryMetrics)
                .slice(0, 4)
                .map(([k, v]) => (
                  <div key={k} className="bg-white rounded-lg p-2 border border-slate-100">
                    <div className="text-[10px] text-slate-500 truncate">{k}</div>
                    <div className="text-xs font-bold text-slate-900 tabular-nums mt-0.5 truncate">
                      {typeof v === 'number' ? v.toLocaleString('en-IN') : String(v)}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button variant="outline" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving}>
            <BookmarkPlus className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Scenario'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

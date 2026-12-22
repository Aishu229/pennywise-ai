/**
 * Safe rounded decimal math helpers and INR (en-IN) formatting utilities.
 */

export function round2(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

export function round0(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.round(num);
}

export function safeNum(value, fallback = 0) {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

const inrFormatter0 = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const inrFormatter2 = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatINR(value, decimals = 0) {
  const num = safeNum(value, 0);
  return decimals === 2 ? inrFormatter2.format(round2(num)) : inrFormatter0.format(round0(num));
}

export function formatCompactINR(value) {
  const num = safeNum(value, 0);
  const abs = Math.abs(num);
  const sign = num < 0 ? '-' : '';
  if (abs >= 1e7) return `${sign}₹${round2(abs / 1e7).toFixed(2).replace(/\.00$/, '')}Cr`;
  if (abs >= 1e5) return `${sign}₹${round2(abs / 1e5).toFixed(2).replace(/\.00$/, '')}L`;
  if (abs >= 1e3) return `${sign}₹${round2(abs / 1e3).toFixed(1).replace(/\.0$/, '')}K`;
  return `${sign}₹${round0(abs)}`;
}

export function formatPercent(value, decimals = 1) {
  const num = safeNum(value, 0);
  return `${num.toFixed(decimals)}%`;
}

export function formatMonths(months) {
  const m = Math.max(0, round0(months));
  if (m === 0) return '0 mo';
  const years = Math.floor(m / 12);
  const rem = m % 12;
  if (years === 0) return `${rem} mo`;
  if (rem === 0) return `${years} yr`;
  return `${years}y ${rem}m`;
}

export function todayISO() {
  const d = new Date();
  const offset = d.getTimezoneOffset();
  const local = new Date(d.getTime() - offset * 60000);
  return local.toISOString().split('T')[0];
}

export function currentMonthKey() {
  return todayISO().slice(0, 7);
}

export function formatDateShort(isoDate) {
  if (!isoDate) return '—';
  const d = new Date(isoDate + (isoDate.length === 10 ? 'T00:00:00' : ''));
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatMonthLabel(monthKey) {
  if (!monthKey) return '';
  const [y, m] = monthKey.split('-').map(Number);
  const d = new Date(y, (m || 1) - 1, 1);
  return d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
}

export function exportTransactionsToCSV(transactions, filename = 'pennywise-transactions.csv') {
  const headers = ['Date', 'Type', 'Category', 'Amount (INR)', 'Note'];
  const escapeCSV = (val) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const rows = transactions.map((t) => [
    escapeCSV(t.date),
    escapeCSV(t.type),
    escapeCSV(t.category),
    escapeCSV(round2(t.amount)),
    escapeCSV(t.note || ''),
  ]);
  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

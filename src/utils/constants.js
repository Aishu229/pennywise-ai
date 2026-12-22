export const EXPENSE_CATEGORIES = [
  'Housing & Rent',
  'Food & Dining',
  'Groceries',
  'Transport & Fuel',
  'Utilities & Bills',
  'Shopping',
  'Healthcare',
  'Entertainment',
  'Education',
  'Insurance',
  'EMI & Debt',
  'Investments',
  'Travel',
  'Other',
];

export const INCOME_CATEGORIES = [
  'Salary',
  'Freelance',
  'Business',
  'Investments & Dividends',
  'Rental Income',
  'Bonus',
  'Gift & Refund',
  'Other',
];

export const CHART_COLORS = [
  '#10B981', // Emerald
  '#0F172A', // Deep Navy
  '#3B82F6', // Blue
  '#F59E0B', // Amber
  '#8B5CF6', // Violet
  '#EC4899', // Pink
  '#06B6D4', // Cyan
  '#F97316', // Orange
  '#6366F1', // Indigo
  '#14B8A6', // Teal
  '#64748B', // Slate
  '#EF4444', // Red
];

export const SIMULATORS = [
  {
    id: 'savings',
    path: '/what-if/savings',
    title: 'Savings & SIP',
    shortTitle: 'Savings & SIP',
    description: 'Model lumpsum + monthly SIP compounding and inflation-adjusted real wealth.',
    badge: 'Wealth Growth',
    accent: 'emerald',
  },
  {
    id: 'loan',
    path: '/what-if/loan',
    title: 'Loan & EMI',
    shortTitle: 'Loan & EMI',
    description: 'Test monthly prepayments to see exact interest saved and months shaved off.',
    badge: 'Debt Control',
    accent: 'blue',
  },
  {
    id: 'credit-health',
    path: '/what-if/credit-health',
    title: 'Credit Health',
    shortTitle: 'Credit Health',
    description: 'Educational breakdown of utilization, payment history, age & inquiry habits.',
    badge: 'Educational',
    accent: 'violet',
  },
  {
    id: 'budget',
    path: '/what-if/budget',
    title: 'Monthly Budget What-If',
    shortTitle: 'Budget What-If',
    description: 'Tune income and category spending sliders to preview monthly surplus & annual savings.',
    badge: 'Cashflow',
    accent: 'amber',
  },
  {
    id: 'emergency',
    path: '/what-if/emergency',
    title: 'Emergency Fund & Runway',
    shortTitle: 'Emergency Fund',
    description: 'Calculate survival runway months and your target 6-month safety buffer gap.',
    badge: 'Resilience',
    accent: 'cyan',
  },
  {
    id: 'debt-payoff',
    path: '/what-if/debt-payoff',
    title: 'Debt Payoff Strategy',
    shortTitle: 'Debt Payoff',
    description: 'Compare Snowball vs. Avalanche payoff order with extra monthly payments.',
    badge: 'Strategy',
    accent: 'rose',
  },
  {
    id: 'life-events',
    path: '/what-if/life-events',
    title: 'Life Event Simulator',
    shortTitle: 'Life Events',
    description: 'Project the impact of big goals like a car, wedding, education, or relocation.',
    badge: 'Planning',
    accent: 'indigo',
  },
];

export const SIMULATOR_MAP = Object.fromEntries(SIMULATORS.map((s) => [s.id, s]));

export function getFirebaseAuthErrorMessage(code) {
  const map = {
    'auth/email-already-in-use': 'An account with this email already exists. Try signing in instead.',
    'auth/invalid-email': 'Please enter a valid email address.',
    'auth/operation-not-allowed': 'This sign-in method is not enabled in your Firebase project.',
    'auth/weak-password': 'Password should be at least 6 characters long.',
    'auth/user-disabled': 'This account has been disabled. Please contact support.',
    'auth/user-not-found': 'No account found with this email address.',
    'auth/wrong-password': 'Incorrect password. Please try again.',
    'auth/invalid-credential': 'Invalid email or password. Please check your credentials.',
    'auth/too-many-requests': 'Too many failed attempts. Please wait a moment and try again.',
    'auth/popup-closed-by-user': 'Google sign-in popup was closed before finishing.',
    'auth/popup-blocked': 'Popup was blocked by your browser. Please allow popups and retry.',
    'auth/network-request-failed': 'Network error. Please check your internet connection.',
  };
  return map[code] || 'Authentication failed. Please try again.';
}

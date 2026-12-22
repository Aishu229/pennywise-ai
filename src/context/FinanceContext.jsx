import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../firebase';
import { useAuth } from './AuthContext';
import { currentMonthKey, round2, safeNum } from '../utils/format';

const FinanceContext = createContext(null);

export function FinanceProvider({ children }) {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [goals, setGoals] = useState([]);
  const [debts, setDebts] = useState([]);
  const [scenarios, setScenarios] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.uid || !isFirebaseConfigured || !db) {
      setTransactions([]);
      setBudgets([]);
      setGoals([]);
      setDebts([]);
      setScenarios([]);
      setLoading(false);
      return undefined;
    }

    setLoading(true);
    const uid = user.uid;
    let readyCount = 0;
    const markReady = () => {
      readyCount += 1;
      if (readyCount >= 5) setLoading(false);
    };

    const unsubs = [
      onSnapshot(
        query(collection(db, 'users', uid, 'transactions'), orderBy('date', 'desc')),
        (snap) => {
          setTransactions(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
          markReady();
        },
        () => markReady()
      ),
      onSnapshot(
        query(collection(db, 'users', uid, 'budgets'), orderBy('createdAt', 'desc')),
        (snap) => {
          setBudgets(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
          markReady();
        },
        () => markReady()
      ),
      onSnapshot(
        query(collection(db, 'users', uid, 'goals'), orderBy('createdAt', 'desc')),
        (snap) => {
          setGoals(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
          markReady();
        },
        () => markReady()
      ),
      onSnapshot(
        query(collection(db, 'users', uid, 'debts'), orderBy('createdAt', 'desc')),
        (snap) => {
          setDebts(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
          markReady();
        },
        () => markReady()
      ),
      onSnapshot(
        query(collection(db, 'users', uid, 'scenarios'), orderBy('createdAt', 'desc')),
        (snap) => {
          setScenarios(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
          markReady();
        },
        () => markReady()
      ),
    ];

    return () => unsubs.forEach((fn) => fn());
  }, [user?.uid]);

  const requireUid = () => {
    if (!user?.uid || !db) throw new Error('Please sign in to save changes.');
    return user.uid;
  };

  // Transactions CRUD
  const addTransaction = async (data) => {
    const uid = requireUid();
    await addDoc(collection(db, 'users', uid, 'transactions'), {
      type: data.type === 'income' ? 'income' : 'expense',
      category: String(data.category || 'Other'),
      amount: round2(safeNum(data.amount)),
      date: data.date,
      note: String(data.note || '').trim(),
      createdAt: serverTimestamp(),
    });
  };

  const updateTransaction = async (id, data) => {
    const uid = requireUid();
    await updateDoc(doc(db, 'users', uid, 'transactions', id), {
      type: data.type === 'income' ? 'income' : 'expense',
      category: String(data.category || 'Other'),
      amount: round2(safeNum(data.amount)),
      date: data.date,
      note: String(data.note || '').trim(),
    });
  };

  const deleteTransaction = async (id) => {
    const uid = requireUid();
    await deleteDoc(doc(db, 'users', uid, 'transactions', id));
  };

  // Budgets CRUD
  const addBudget = async (data) => {
    const uid = requireUid();
    await addDoc(collection(db, 'users', uid, 'budgets'), {
      category: String(data.category),
      monthlyLimit: round2(safeNum(data.monthlyLimit)),
      createdAt: serverTimestamp(),
    });
  };

  const updateBudget = async (id, data) => {
    const uid = requireUid();
    await updateDoc(doc(db, 'users', uid, 'budgets', id), {
      category: String(data.category),
      monthlyLimit: round2(safeNum(data.monthlyLimit)),
    });
  };

  const deleteBudget = async (id) => {
    const uid = requireUid();
    await deleteDoc(doc(db, 'users', uid, 'budgets', id));
  };

  // Goals CRUD
  const addGoal = async (data) => {
    const uid = requireUid();
    await addDoc(collection(db, 'users', uid, 'goals'), {
      name: String(data.name).trim(),
      targetAmount: round2(safeNum(data.targetAmount)),
      currentAmount: round2(safeNum(data.currentAmount)),
      deadline: data.deadline || '',
      createdAt: serverTimestamp(),
    });
  };

  const updateGoal = async (id, data) => {
    const uid = requireUid();
    await updateDoc(doc(db, 'users', uid, 'goals', id), {
      name: String(data.name).trim(),
      targetAmount: round2(safeNum(data.targetAmount)),
      currentAmount: round2(safeNum(data.currentAmount)),
      deadline: data.deadline || '',
    });
  };

  const addFundsToGoal = async (id, currentAmount, addAmount) => {
    const uid = requireUid();
    await updateDoc(doc(db, 'users', uid, 'goals', id), {
      currentAmount: round2(safeNum(currentAmount) + safeNum(addAmount)),
    });
  };

  const deleteGoal = async (id) => {
    const uid = requireUid();
    await deleteDoc(doc(db, 'users', uid, 'goals', id));
  };

  // Debts CRUD
  const addDebt = async (data) => {
    const uid = requireUid();
    await addDoc(collection(db, 'users', uid, 'debts'), {
      name: String(data.name).trim(),
      principal: round2(safeNum(data.principal)),
      interestRate: round2(safeNum(data.interestRate)),
      emi: round2(safeNum(data.emi)),
      remainingTenureMonths: Math.max(0, Math.round(safeNum(data.remainingTenureMonths))),
      createdAt: serverTimestamp(),
    });
  };

  const updateDebt = async (id, data) => {
    const uid = requireUid();
    await updateDoc(doc(db, 'users', uid, 'debts', id), {
      name: String(data.name).trim(),
      principal: round2(safeNum(data.principal)),
      interestRate: round2(safeNum(data.interestRate)),
      emi: round2(safeNum(data.emi)),
      remainingTenureMonths: Math.max(0, Math.round(safeNum(data.remainingTenureMonths))),
    });
  };

  const deleteDebt = async (id) => {
    const uid = requireUid();
    await deleteDoc(doc(db, 'users', uid, 'debts', id));
  };

  // Scenarios CRUD
  const saveScenario = async ({ simulatorType, title, inputs, summaryMetrics }) => {
    const uid = requireUid();
    await addDoc(collection(db, 'users', uid, 'scenarios'), {
      simulatorType,
      title: String(title || 'Untitled Scenario').trim(),
      inputs: inputs || {},
      summaryMetrics: summaryMetrics || {},
      createdAt: serverTimestamp(),
    });
  };

  const deleteScenario = async (id) => {
    const uid = requireUid();
    await deleteDoc(doc(db, 'users', uid, 'scenarios', id));
  };

  // Derived read-only summary metrics (never mutates Firestore)
  const metrics = useMemo(() => {
    const thisMonth = currentMonthKey();
    let totalIncome = 0;
    let totalExpense = 0;
    let monthlyIncome = 0;
    let monthlyExpense = 0;
    const categorySpendThisMonth = {};

    for (const tx of transactions) {
      const amt = safeNum(tx.amount);
      const isThisMonth = typeof tx.date === 'string' && tx.date.startsWith(thisMonth);
      if (tx.type === 'income') {
        totalIncome += amt;
        if (isThisMonth) monthlyIncome += amt;
      } else {
        totalExpense += amt;
        if (isThisMonth) {
          monthlyExpense += amt;
          const cat = tx.category || 'Other';
          categorySpendThisMonth[cat] = round2((categorySpendThisMonth[cat] || 0) + amt);
        }
      }
    }

    const netBalance = round2(totalIncome - totalExpense);
    const monthlySavings = round2(monthlyIncome - monthlyExpense);
    const savingsRate =
      monthlyIncome > 0 ? round2((monthlySavings / monthlyIncome) * 100) : 0;
    const totalDebt = round2(debts.reduce((s, d) => s + safeNum(d.principal), 0));
    const totalEmi = round2(debts.reduce((s, d) => s + safeNum(d.emi), 0));
    const totalGoalsSaved = round2(goals.reduce((s, g) => s + safeNum(g.currentAmount), 0));
    const liquidSavings = Math.max(0, round2(netBalance + totalGoalsSaved));

    return {
      thisMonth,
      totalIncome: round2(totalIncome),
      totalExpense: round2(totalExpense),
      monthlyIncome: round2(monthlyIncome),
      monthlyExpense: round2(monthlyExpense),
      netBalance,
      monthlySavings,
      savingsRate,
      totalDebt,
      totalEmi,
      totalGoalsSaved,
      liquidSavings,
      categorySpendThisMonth,
    };
  }, [transactions, debts, goals]);

  return (
    <FinanceContext.Provider
      value={{
        transactions,
        budgets,
        goals,
        debts,
        scenarios,
        loading,
        metrics,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        addBudget,
        updateBudget,
        deleteBudget,
        addGoal,
        updateGoal,
        addFundsToGoal,
        deleteGoal,
        addDebt,
        updateDebt,
        deleteDebt,
        saveScenario,
        deleteScenario,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
}

export function useFinance() {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error('useFinance must be used within FinanceProvider');
  return ctx;
}

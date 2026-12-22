import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { FinanceProvider } from './context/FinanceContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import DashboardPage from './pages/DashboardPage';
import TransactionsPage from './pages/TransactionsPage';
import BudgetsGoalsPage from './pages/BudgetsGoalsPage';
import DebtsPage from './pages/DebtsPage';
import WhatIfStudioPage from './pages/WhatIfStudioPage';
import ComparePage from './pages/ComparePage';

import SavingsSimulator from './pages/simulators/SavingsSimulator';
import LoanSimulator from './pages/simulators/LoanSimulator';
import CreditHealthSimulator from './pages/simulators/CreditHealthSimulator';
import BudgetWhatIfSimulator from './pages/simulators/BudgetWhatIfSimulator';
import EmergencyFundSimulator from './pages/simulators/EmergencyFundSimulator';
import DebtPayoffSimulator from './pages/simulators/DebtPayoffSimulator';
import LifeEventsSimulator from './pages/simulators/LifeEventsSimulator';

function ProtectedPage({ children }) {
  return (
    <ProtectedRoute>
      <Layout>{children}</Layout>
    </ProtectedRoute>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <FinanceProvider>
            <Routes>
              {/* Public auth routes */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />

              {/* Protected core expense tracker */}
              <Route
                path="/"
                element={
                  <ProtectedPage>
                    <DashboardPage />
                  </ProtectedPage>
                }
              />
              <Route
                path="/transactions"
                element={
                  <ProtectedPage>
                    <TransactionsPage />
                  </ProtectedPage>
                }
              />
              <Route
                path="/budgets-goals"
                element={
                  <ProtectedPage>
                    <BudgetsGoalsPage />
                  </ProtectedPage>
                }
              />
              <Route
                path="/debts"
                element={
                  <ProtectedPage>
                    <DebtsPage />
                  </ProtectedPage>
                }
              />

              {/* What-If Studio & 7 simulators */}
              <Route
                path="/what-if"
                element={
                  <ProtectedPage>
                    <WhatIfStudioPage />
                  </ProtectedPage>
                }
              />
              <Route
                path="/what-if/savings"
                element={
                  <ProtectedPage>
                    <SavingsSimulator />
                  </ProtectedPage>
                }
              />
              <Route
                path="/what-if/loan"
                element={
                  <ProtectedPage>
                    <LoanSimulator />
                  </ProtectedPage>
                }
              />
              <Route
                path="/what-if/credit-health"
                element={
                  <ProtectedPage>
                    <CreditHealthSimulator />
                  </ProtectedPage>
                }
              />
              <Route
                path="/what-if/budget"
                element={
                  <ProtectedPage>
                    <BudgetWhatIfSimulator />
                  </ProtectedPage>
                }
              />
              <Route
                path="/what-if/emergency"
                element={
                  <ProtectedPage>
                    <EmergencyFundSimulator />
                  </ProtectedPage>
                }
              />
              <Route
                path="/what-if/debt-payoff"
                element={
                  <ProtectedPage>
                    <DebtPayoffSimulator />
                  </ProtectedPage>
                }
              />
              <Route
                path="/what-if/life-events"
                element={
                  <ProtectedPage>
                    <LifeEventsSimulator />
                  </ProtectedPage>
                }
              />
              <Route
                path="/what-if/compare"
                element={
                  <ProtectedPage>
                    <ComparePage />
                  </ProtectedPage>
                }
              />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </FinanceProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

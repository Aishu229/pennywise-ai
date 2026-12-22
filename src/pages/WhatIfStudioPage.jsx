import React from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  Home,
  ShieldCheck,
  SlidersHorizontal,
  LifeBuoy,
  Scale,
  CalendarClock,
  GitCompareArrows,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { Card, Badge, Button } from '../components/UI';
import { SIMULATORS } from '../utils/constants';
import { useFinance } from '../context/FinanceContext';

const ICONS = {
  savings: TrendingUp,
  loan: Home,
  'credit-health': ShieldCheck,
  budget: SlidersHorizontal,
  emergency: LifeBuoy,
  'debt-payoff': Scale,
  'life-events': CalendarClock,
};

const ICON_TONES = {
  emerald: 'bg-emerald-50 text-emerald-600',
  blue: 'bg-sky-50 text-sky-600',
  violet: 'bg-violet-50 text-violet-600',
  amber: 'bg-amber-50 text-amber-600',
  cyan: 'bg-cyan-50 text-cyan-600',
  rose: 'bg-rose-50 text-rose-600',
  indigo: 'bg-indigo-50 text-indigo-600',
};

export default function WhatIfStudioPage() {
  const { scenarios } = useFinance();

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute -right-20 -top-20 w-72 h-72 rounded-full bg-emerald-500/20 blur-3xl pointer-events-none" />
        <div className="relative space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            100% Isolated Simulation Lab
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">What-If Studio</h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            Explore 7 deterministic financial simulators with live Firestore prefill (read-only) or custom sandbox inputs. Save your favorites and compare them side-by-side.
          </p>
        </div>
        <div className="relative shrink-0">
          <Link to="/what-if/compare">
            <Button size="lg">
              <GitCompareArrows className="w-4 h-4" />
              Compare Scenarios ({scenarios.length})
            </Button>
          </Link>
        </div>
      </div>

      {/* Simulator Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {SIMULATORS.map((sim) => {
          const Icon = ICONS[sim.id] || TrendingUp;
          return (
            <Link key={sim.id} to={sim.path} className="group">
              <Card className="p-6 h-full flex flex-col justify-between gap-5 transition-all hover:border-emerald-400 hover:shadow-md">
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center ${
                        ICON_TONES[sim.accent] || ICON_TONES.emerald
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <Badge tone={sim.accent}>{sim.badge}</Badge>
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900 group-hover:text-emerald-600 transition-colors">
                      {sim.title}
                    </h2>
                    <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                      {sim.description}
                    </p>
                  </div>
                </div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 group-hover:gap-2.5 transition-all">
                  Launch Simulator <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

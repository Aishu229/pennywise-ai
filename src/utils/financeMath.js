import { round0, round2, safeNum } from './format';

/**
 * 1. Savings & SIP Simulator
 */
export function simulateSavings({
  lumpsum = 0,
  monthlySip = 0,
  annualReturn = 12,
  years = 10,
  inflationRate = 6,
}) {
  const P = Math.max(0, safeNum(lumpsum));
  const SIP = Math.max(0, safeNum(monthlySip));
  const rAnnual = Math.max(0, safeNum(annualReturn)) / 100;
  const infAnnual = Math.max(0, safeNum(inflationRate)) / 100;
  const yrs = Math.max(1, Math.min(50, round0(safeNum(years, 10))));
  const rMonth = rAnnual / 12;

  const yearlyData = [];
  let balance = P;
  let invested = P;

  yearlyData.push({
    year: 0,
    label: 'Now',
    invested: round0(invested),
    nominalValue: round0(balance),
    realValue: round0(balance),
    gains: 0,
  });

  for (let y = 1; y <= yrs; y++) {
    for (let m = 1; m <= 12; m++) {
      balance = (balance + SIP) * (1 + rMonth);
      invested += SIP;
    }
    const realValue = balance / Math.pow(1 + infAnnual, y);
    yearlyData.push({
      year: y,
      label: `Yr ${y}`,
      invested: round0(invested),
      nominalValue: round0(balance),
      realValue: round0(realValue),
      gains: round0(balance - invested),
    });
  }

  const final = yearlyData[yearlyData.length - 1];
  const nominalTotal = final.nominalValue;
  const totalInvested = final.invested;
  const totalGains = Math.max(0, nominalTotal - totalInvested);
  const realTotal = final.realValue;
  const wealthMultiple = totalInvested > 0 ? round2(nominalTotal / totalInvested) : 0;

  return {
    totalInvested,
    nominalTotal,
    realTotal,
    totalGains,
    wealthMultiple,
    inflationDrag: Math.max(0, nominalTotal - realTotal),
    yearlyData,
  };
}

/**
 * 2. Loan & EMI Simulator
 */
export function calculateStandardEMI(principal, annualRate, tenureMonths) {
  const P = Math.max(0, safeNum(principal));
  const n = Math.max(1, round0(safeNum(tenureMonths, 12)));
  const r = Math.max(0, safeNum(annualRate)) / 100 / 12;
  if (P === 0) return 0;
  if (r === 0) return round2(P / n);
  const factor = Math.pow(1 + r, n);
  return round2((P * r * factor) / (factor - 1));
}

export function simulateLoan({
  principal = 2500000,
  annualRate = 8.5,
  tenureYears = 15,
  monthlyPrepayment = 0,
}) {
  const P = Math.max(1000, safeNum(principal));
  const rAnnual = Math.max(0, safeNum(annualRate));
  const r = rAnnual / 100 / 12;
  const n = Math.max(12, round0(safeNum(tenureYears, 15) * 12));
  const extra = Math.max(0, safeNum(monthlyPrepayment));

  const emi = calculateStandardEMI(P, rAnnual, n);

  const runSchedule = (extraMonthly) => {
    let bal = P;
    let totalInterest = 0;
    let month = 0;
    const points = [{ month: 0, year: 0, label: 'Now', balance: round0(P) }];

    while (bal > 0.5 && month < n + 120) {
      month++;
      const interest = bal * r;
      let principalPaid = emi - interest + extraMonthly;
      if (principalPaid <= 0 && r > 0) {
        // Guard against non-amortizing edge case
        break;
      }
      if (principalPaid > bal) {
        principalPaid = bal;
      }
      bal = Math.max(0, bal - principalPaid);
      totalInterest += interest;

      if (month % 12 === 0 || bal <= 0.5) {
        points.push({
          month,
          year: round2(month / 12),
          label: month % 12 === 0 ? `Yr ${month / 12}` : `${month}m`,
          balance: round0(bal),
        });
      }
    }

    return {
      months: month,
      totalInterest: round0(totalInterest),
      totalPayment: round0(P + totalInterest),
      points,
    };
  };

  const base = runSchedule(0);
  const accelerated = runSchedule(extra);

  // Merge chart points by year up to base tenure
  const maxYear = Math.ceil(base.months / 12);
  const chartData = [];
  for (let y = 0; y <= maxYear; y++) {
    const targetMonth = y * 12;
    const basePt = findBalanceAtMonth(base.points, targetMonth);
    const accPt = findBalanceAtMonth(accelerated.points, targetMonth);
    chartData.push({
      label: y === 0 ? 'Now' : `Yr ${y}`,
      year: y,
      baseBalance: basePt,
      prepayBalance: accPt,
    });
  }

  return {
    emi: round0(emi),
    baseMonths: base.months,
    baseInterest: base.totalInterest,
    baseTotalPayment: base.totalPayment,
    newMonths: accelerated.months,
    newInterest: accelerated.totalInterest,
    newTotalPayment: accelerated.totalPayment,
    interestSaved: Math.max(0, base.totalInterest - accelerated.totalInterest),
    monthsCut: Math.max(0, base.months - accelerated.months),
    chartData,
  };
}

function findBalanceAtMonth(points, targetMonth) {
  if (!points.length) return 0;
  if (targetMonth >= points[points.length - 1].month) return 0;
  for (let i = 0; i < points.length; i++) {
    if (points[i].month === targetMonth) return points[i].balance;
    if (points[i].month > targetMonth) {
      const prev = points[i - 1];
      const curr = points[i];
      const ratio = (targetMonth - prev.month) / (curr.month - prev.month || 1);
      return round0(prev.balance + (curr.balance - prev.balance) * ratio);
    }
  }
  return 0;
}

/**
 * 3. Credit Health Simulator (Educational Only — no exact credit score predictions)
 */
export function simulateCreditHealth({
  creditLimit = 200000,
  currentBalance = 40000,
  onTimePaymentPct = 98,
  creditAgeYears = 4,
  recentInquiries = 1,
}) {
  const limit = Math.max(1000, safeNum(creditLimit));
  const balance = Math.max(0, safeNum(currentBalance));
  const utilization = round2((balance / limit) * 100);
  const paymentPct = Math.max(0, Math.min(100, safeNum(onTimePaymentPct)));
  const age = Math.max(0, Math.min(30, safeNum(creditAgeYears)));
  const inquiries = Math.max(0, Math.min(20, round0(safeNum(recentInquiries))));

  // Educational indicator bands (0-100 health index per factor, NOT an official bureau score)
  const paymentFactor =
    paymentPct >= 99 ? 98 : paymentPct >= 95 ? 82 : paymentPct >= 90 ? 60 : Math.max(15, round0(paymentPct * 0.55));
  const utilizationFactor =
    utilization <= 10
      ? 98
      : utilization <= 30
      ? 85
      : utilization <= 50
      ? 62
      : utilization <= 75
      ? 38
      : 18;
  const ageFactor = age >= 7 ? 95 : age >= 4 ? 78 : age >= 2 ? 58 : Math.max(25, round0(25 + age * 15));
  const inquiryFactor =
    inquiries === 0 ? 96 : inquiries === 1 ? 85 : inquiries <= 3 ? 65 : inquiries <= 5 ? 42 : 22;

  // Weighted educational composite (not a bureau score!)
  const weightedIndex = round0(
    paymentFactor * 0.35 + utilizationFactor * 0.3 + ageFactor * 0.2 + inquiryFactor * 0.15
  );

  let healthBand = 'Strong Habits';
  let bandColor = 'emerald';
  if (weightedIndex < 50) {
    healthBand = 'Needs Attention';
    bandColor = 'rose';
  } else if (weightedIndex < 70) {
    healthBand = 'Developing';
    bandColor = 'amber';
  } else if (weightedIndex < 85) {
    healthBand = 'Healthy';
    bandColor = 'blue';
  }

  const factors = [
    {
      name: 'Payment History',
      weight: '35%',
      score: paymentFactor,
      status: paymentPct >= 98 ? 'Strong' : paymentPct >= 94 ? 'Good' : 'At Risk',
      detail: `${paymentPct}% on-time`,
    },
    {
      name: 'Credit Utilization',
      weight: '30%',
      score: utilizationFactor,
      status: utilization <= 30 ? 'Strong' : utilization <= 50 ? 'Moderate' : 'High',
      detail: `${utilization.toFixed(1)}% used`,
    },
    {
      name: 'Credit Age',
      weight: '20%',
      score: ageFactor,
      status: age >= 5 ? 'Strong' : age >= 2 ? 'Growing' : 'Short',
      detail: `${age} yrs avg`,
    },
    {
      name: 'Hard Inquiries',
      weight: '15%',
      score: inquiryFactor,
      status: inquiries <= 1 ? 'Low' : inquiries <= 3 ? 'Moderate' : 'High',
      detail: `${inquiries} in 6 mo`,
    },
  ];

  const target30Balance = round0(limit * 0.3);
  const amountToReduce = Math.max(0, round0(balance - target30Balance));

  return {
    utilization,
    weightedIndex,
    healthBand,
    bandColor,
    factors,
    target30Balance,
    amountToReduce,
  };
}

/**
 * 4. Monthly Budget What-If Simulator
 */
export function simulateBudget({ monthlyIncome = 85000, categories = [] }) {
  const income = Math.max(0, safeNum(monthlyIncome));
  const cleanCats = categories.map((c) => ({
    name: c.name,
    amount: Math.max(0, round0(safeNum(c.amount))),
    baseline: Math.max(0, round0(safeNum(c.baseline ?? c.amount))),
  }));

  const totalExpenses = cleanCats.reduce((acc, c) => acc + c.amount, 0);
  const baselineExpenses = cleanCats.reduce((acc, c) => acc + c.baseline, 0);
  const monthlySurplus = round0(income - totalExpenses);
  const savingsRate = income > 0 ? round2((monthlySurplus / income) * 100) : 0;
  const annualSavings = round0(monthlySurplus * 12);
  const monthlyDelta = round0(baselineExpenses - totalExpenses);

  return {
    income: round0(income),
    totalExpenses: round0(totalExpenses),
    baselineExpenses: round0(baselineExpenses),
    monthlySurplus,
    savingsRate,
    annualSavings,
    monthlyDelta,
    fiveYearIfInvested: simulateSavings({
      lumpsum: 0,
      monthlySip: Math.max(0, monthlySurplus),
      annualReturn: 11,
      years: 5,
      inflationRate: 6,
    }).nominalTotal,
    categories: cleanCats,
  };
}

/**
 * 5. Emergency Fund & Income Loss Simulator
 */
export function simulateEmergencyFund({
  monthlyEssentials = 45000,
  liquidSavings = 150000,
  monthlyContribution = 12000,
  targetMonths = 6,
  incomeDropPct = 100,
  monthlyIncome = 85000,
}) {
  const essentials = Math.max(1000, safeNum(monthlyEssentials));
  const savings = Math.max(0, safeNum(liquidSavings));
  const contrib = Math.max(0, safeNum(monthlyContribution));
  const targetM = Math.max(3, Math.min(18, round0(safeNum(targetMonths, 6))));
  const drop = Math.max(10, Math.min(100, safeNum(incomeDropPct, 100)));
  const income = Math.max(0, safeNum(monthlyIncome));

  const remainingIncome = income * (1 - drop / 100);
  const netMonthlyBurn = Math.max(0, essentials - remainingIncome);
  const fullStopRunway = round2(savings / essentials);
  const partialRunway = netMonthlyBurn > 0 ? round2(savings / netMonthlyBurn) : 99;

  const targetFund = round0(essentials * targetM);
  const bufferGap = Math.max(0, round0(targetFund - savings));
  const monthsToTarget = bufferGap === 0 ? 0 : contrib > 0 ? Math.ceil(bufferGap / contrib) : null;
  const coveragePct = round2(Math.min(100, (savings / targetFund) * 100));

  const runwayChart = [];
  for (let m = 0; m <= Math.max(targetM + 4, Math.ceil(fullStopRunway) + 2, 12); m++) {
    runwayChart.push({
      label: `M${m}`,
      month: m,
      fullLoss: round0(Math.max(0, savings - essentials * m)),
      partialLoss: round0(Math.max(0, savings - netMonthlyBurn * m)),
      targetLine: targetFund,
    });
  }

  return {
    targetFund,
    bufferGap,
    fullStopRunway,
    partialRunway,
    netMonthlyBurn: round0(netMonthlyBurn),
    monthsToTarget,
    coveragePct,
    isFunded: bufferGap === 0,
    runwayChart: runwayChart.slice(0, 19),
  };
}

/**
 * 6. Debt Payoff Strategy Simulator (Snowball vs. Avalanche)
 */
export function simulateDebtPayoff({ debts = [], extraMonthly = 5000 }) {
  const validDebts = debts
    .map((d, idx) => ({
      id: d.id || `d-${idx}`,
      name: d.name || `Debt ${idx + 1}`,
      principal: Math.max(0, safeNum(d.principal)),
      interestRate: Math.max(0, safeNum(d.interestRate)),
      emi: Math.max(0, safeNum(d.emi)),
    }))
    .filter((d) => d.principal > 0);

  if (validDebts.length === 0) {
    return {
      totalPrincipal: 0,
      snowball: { months: 0, totalInterest: 0, payoffOrder: [], curve: [] },
      avalanche: { months: 0, totalInterest: 0, payoffOrder: [], curve: [] },
      interestSavedWithAvalanche: 0,
      monthsSavedWithAvalanche: 0,
      comparisonCurve: [],
    };
  }

  const totalPrincipal = round0(validDebts.reduce((s, d) => s + d.principal, 0));

  const runStrategy = (strategy) => {
    const items = validDebts.map((d) => ({
      ...d,
      balance: d.principal,
      paidOffMonth: null,
      minPay: d.emi > 0 ? d.emi : Math.max(1000, round0(d.principal * 0.03)),
    }));

    const totalMinBudget = items.reduce((s, d) => s + d.minPay, 0);
    const totalMonthlyBudget = totalMinBudget + Math.max(0, safeNum(extraMonthly));

    let month = 0;
    let totalInterest = 0;
    const curve = [{ month: 0, label: 'Now', balance: totalPrincipal }];
    const MAX_MONTHS = 360;

    while (items.some((d) => d.balance > 0.5) && month < MAX_MONTHS) {
      month++;
      // Step 1: accrue monthly interest
      for (const item of items) {
        if (item.balance > 0.5) {
          const r = item.interestRate / 100 / 12;
          const interest = item.balance * r;
          item.balance += interest;
          totalInterest += interest;
        }
      }

      // Step 2: pay minimums
      let spent = 0;
      for (const item of items) {
        if (item.balance > 0.5) {
          const pay = Math.min(item.balance, item.minPay);
          item.balance -= pay;
          spent += pay;
          if (item.balance <= 0.5 && item.paidOffMonth === null) {
            item.balance = 0;
            item.paidOffMonth = month;
          }
        }
      }

      // Step 3: direct remaining budget to priority debt
      let leftover = Math.max(0, totalMonthlyBudget - spent);
      const active = items.filter((d) => d.balance > 0.5);
      active.sort((a, b) =>
        strategy === 'snowball'
          ? a.balance - b.balance
          : b.interestRate - a.interestRate
      );

      for (const target of active) {
        if (leftover <= 0.5) break;
        const pay = Math.min(target.balance, leftover);
        target.balance -= pay;
        leftover -= pay;
        if (target.balance <= 0.5 && target.paidOffMonth === null) {
          target.balance = 0;
          target.paidOffMonth = month;
        }
      }

      const rem = round0(items.reduce((s, d) => s + d.balance, 0));
      if (month % 3 === 0 || rem === 0) {
        curve.push({ month, label: month % 12 === 0 ? `Yr ${month / 12}` : `${month}m`, balance: rem });
      }
    }

    const payoffOrder = items
      .map((d) => ({
        name: d.name,
        month: d.paidOffMonth || month,
        interestRate: d.interestRate,
        principal: round0(d.principal),
      }))
      .sort((a, b) => a.month - b.month);

    return {
      months: month,
      totalInterest: round0(totalInterest),
      payoffOrder,
      curve,
    };
  };

  const snowball = runStrategy('snowball');
  const avalanche = runStrategy('avalanche');

  const maxMonths = Math.max(snowball.months, avalanche.months);
  const step = maxMonths <= 24 ? 2 : maxMonths <= 60 ? 4 : 6;
  const comparisonCurve = [];
  for (let m = 0; m <= maxMonths; m += step) {
    comparisonCurve.push({
      month: m,
      label: m === 0 ? 'Now' : m % 12 === 0 ? `Yr ${m / 12}` : `${m}m`,
      snowball: findDebtBalanceAtMonth(snowball.curve, m),
      avalanche: findDebtBalanceAtMonth(avalanche.curve, m),
    });
  }
  if (comparisonCurve[comparisonCurve.length - 1]?.month !== maxMonths) {
    comparisonCurve.push({
      month: maxMonths,
      label: `${maxMonths}m`,
      snowball: 0,
      avalanche: 0,
    });
  }

  return {
    totalPrincipal,
    snowball,
    avalanche,
    interestSavedWithAvalanche: Math.max(0, snowball.totalInterest - avalanche.totalInterest),
    monthsSavedWithAvalanche: Math.max(0, snowball.months - avalanche.months),
    comparisonCurve,
  };
}

function findDebtBalanceAtMonth(curve, month) {
  if (!curve.length) return 0;
  if (month >= curve[curve.length - 1].month) return 0;
  for (let i = 0; i < curve.length; i++) {
    if (curve[i].month === month) return curve[i].balance;
    if (curve[i].month > month) {
      const prev = curve[i - 1];
      const curr = curve[i];
      const ratio = (month - prev.month) / (curr.month - prev.month || 1);
      return round0(prev.balance + (curr.balance - prev.balance) * ratio);
    }
  }
  return 0;
}

/**
 * 7. Life Event Simulator
 */
export function simulateLifeEvents({
  currentSavings = 400000,
  monthlySavings = 25000,
  annualReturn = 9,
  horizonYears = 10,
  events = [],
}) {
  const startBal = Math.max(0, safeNum(currentSavings));
  const mSave = Math.max(0, safeNum(monthlySavings));
  const rMonth = Math.max(0, safeNum(annualReturn)) / 100 / 12;
  const years = Math.max(2, Math.min(30, round0(safeNum(horizonYears, 10))));

  const activeEvents = events.map((e) => ({
    name: e.name || 'Event',
    year: Math.max(1, Math.min(years, round0(safeNum(e.year, 1)))),
    oneTimeCost: Math.max(0, safeNum(e.oneTimeCost)),
    recurringMonthly: Math.max(0, safeNum(e.recurringMonthly)),
  }));

  let baseline = startBal;
  let withEvents = startBal;
  let totalEventCost = 0;
  let dippedBelowZero = false;
  let lowestBalance = startBal;

  const trajectory = [
    {
      year: 0,
      label: 'Now',
      baseline: round0(baseline),
      withEvents: round0(withEvents),
      eventMarker: 0,
    },
  ];

  for (let y = 1; y <= years; y++) {
    let yearOneTime = 0;
    const recurringActive = activeEvents
      .filter((e) => e.year <= y)
      .reduce((s, e) => s + e.recurringMonthly, 0);

    for (const e of activeEvents) {
      if (e.year === y) {
        yearOneTime += e.oneTimeCost;
      }
    }

    totalEventCost += yearOneTime + recurringActive * 12;

    for (let m = 1; m <= 12; m++) {
      baseline = (baseline + mSave) * (1 + rMonth);
      let monthlyFlow = mSave - recurringActive;
      if (m === 1) monthlyFlow -= yearOneTime;
      withEvents = (withEvents + monthlyFlow) * (1 + rMonth);
      if (withEvents < lowestBalance) lowestBalance = withEvents;
      if (withEvents < 0) dippedBelowZero = true;
    }

    trajectory.push({
      year: y,
      label: `Yr ${y}`,
      baseline: round0(baseline),
      withEvents: round0(withEvents),
      eventMarker: round0(yearOneTime),
    });
  }

  const final = trajectory[trajectory.length - 1];
  const opportunityGap = round0(final.baseline - final.withEvents);

  return {
    finalBaseline: final.baseline,
    finalWithEvents: final.withEvents,
    totalEventCost: round0(totalEventCost),
    opportunityGap,
    dippedBelowZero,
    lowestBalance: round0(lowestBalance),
    trajectory,
  };
}

import { formatCompactINR, formatINR, formatMonths, formatPercent } from './format';

/**
 * Rule-based contextual AI Explain engine.
 * Generates structured insights, trade-offs, and concrete action steps
 * strictly derived from the simulated numbers.
 */
export function generateAIInsights(simulatorType, inputs, results) {
  switch (simulatorType) {
    case 'savings': {
      const gainRatio =
        results.totalInvested > 0
          ? ((results.totalGains / results.nominalTotal) * 100).toFixed(0)
          : 0;
      const inflationShare =
        results.nominalTotal > 0
          ? ((results.inflationDrag / results.nominalTotal) * 100).toFixed(0)
          : 0;

      return {
        headline: `Your plan grows to ${formatCompactINR(results.nominalTotal)} (${formatCompactINR(results.realTotal)} in today's money).`,
        summary: `Over ${inputs.years} years, you contribute ${formatINR(results.totalInvested)} and compounding adds ${formatINR(results.totalGains)} — roughly ${gainRatio}% of your ending corpus.`,
        insights: [
          {
            title: 'Compounding Multiplier',
            body: `Every ₹1 you invest turns into ₹${results.wealthMultiple.toFixed(2)} at ${inputs.annualReturn}% annual return.`,
            tone: 'emerald',
          },
          {
            title: 'Inflation Erosion Warning',
            body: `At ${inputs.inflationRate}% inflation, purchasing power drops by ${formatCompactINR(results.inflationDrag)} (${inflationShare}% of nominal wealth).`,
            tone: inputs.inflationRate >= inputs.annualReturn ? 'rose' : 'amber',
          },
        ],
        tradeOffs: [
          inputs.annualReturn > 14
            ? 'Assumed returns above 14% rely heavily on aggressive equity exposure with higher drawdowns.'
            : 'Moderate return assumptions improve plan reliability during sideways market cycles.',
          inputs.monthlySip < 10000
            ? 'Keeping the SIP low preserves near-term liquidity, but delays compounding momentum.'
            : 'Higher monthly SIP commitments reduce short-term discretionary flexibility.',
        ],
        actionSteps: [
          `Automate a ${formatINR(Math.round(inputs.monthlySip * 1.1))} SIP with a 10% annual step-up to counter inflation.`,
          'Split long-term (>7 yrs) money into diversified equity index funds and keep <3 yr goals in safer debt funds.',
          'Review expected return assumptions conservatively once every 12 months.',
        ],
      };
    }

    case 'loan': {
      const interestToPrincipal =
        inputs.principal > 0 ? ((results.newInterest / inputs.principal) * 100).toFixed(0) : 0;
      const hasPrepay = inputs.monthlyPrepayment > 0;

      return {
        headline: hasPrepay
          ? `Prepaying ${formatINR(inputs.monthlyPrepayment)}/mo saves ${formatCompactINR(results.interestSaved)} and cuts ${formatMonths(results.monthsCut)}.`
          : `Without prepayments, total interest reaches ${formatCompactINR(results.baseInterest)} (${interestToPrincipal}% of principal).`,
        summary: `Your baseline EMI is ${formatINR(results.emi)}/mo at ${inputs.annualRate}% APR over ${inputs.tenureYears} years.`,
        insights: [
          {
            title: 'Interest Burden Ratio',
            body: `Under your current plan, you pay ${formatINR(results.newInterest)} in interest on top of the ${formatINR(inputs.principal)} principal.`,
            tone: Number(interestToPrincipal) > 80 ? 'rose' : 'amber',
          },
          {
            title: 'Prepayment Leverage',
            body: hasPrepay
              ? `Each extra rupee prepays principal directly, compounding into ${formatMonths(results.monthsCut)} of early freedom.`
              : `Adding even 10% of your EMI (${formatINR(Math.round(results.emi * 0.1))}/mo) early in the loan dramatically reduces total interest.`,
            tone: hasPrepay ? 'emerald' : 'blue',
          },
        ],
        tradeOffs: [
          inputs.annualRate >= 9
            ? 'Prepaying a 9%+ loan gives a guaranteed, risk-free post-tax return equal to your loan APR.'
            : 'For sub-8.5% loans, compare prepayment savings against long-term diversified SIP returns.',
          'Prepaying lowers your liquidity — always keep a 6-month emergency fund intact first.',
        ],
        actionSteps: [
          'Confirm with your lender that prepayments are applied directly to principal (reduce tenure, not EMI).',
          'Check for any floating/fixed prepayment penalties before making lump-sum reductions.',
          'Set aside windfalls (bonuses, tax refunds) for one annual principal prepayment.',
        ],
      };
    }

    case 'credit-health': {
      const highUtil = results.utilization > 30;
      return {
        headline: `Educational Health Index: ${results.weightedIndex}/100 — ${results.healthBand}.`,
        summary: `This educational model highlights how your habits align with typical lender guidelines. It is NOT an official credit bureau score prediction.`,
        insights: [
          {
            title: 'Credit Utilization',
            body: highUtil
              ? `At ${formatPercent(results.utilization)}, utilization is above the 30% comfort zone. Paying down ${formatINR(results.amountToReduce)} brings it to 30%.`
              : `At ${formatPercent(results.utilization)}, your credit utilization is in a healthy range.`,
            tone: highUtil ? 'rose' : 'emerald',
          },
          {
            title: 'Payment Consistency',
            body:
              inputs.onTimePaymentPct >= 98
                ? 'On-time payments are the strongest pillar of credit trust — keep autopay active.'
                : `Even a few missed payments (${100 - inputs.onTimePaymentPct}%) weigh heavily on credit profiles.`,
            tone: inputs.onTimePaymentPct >= 98 ? 'emerald' : 'amber',
          },
        ],
        tradeOffs: [
          'Closing your oldest zero-fee card may reduce average credit age and raise utilization.',
          'Applying for multiple new cards quickly spikes hard inquiries for the next 6–12 months.',
        ],
        actionSteps: [
          'Enable autopay for at least the minimum due on every card to protect payment history.',
          'Pay down statement balances before the billing date to lower reported utilization.',
          'Space out new credit applications by at least 6 months.',
        ],
      };
    }

    case 'budget': {
      const surplus = results.monthlySurplus;
      const delta = results.monthlyDelta;
      return {
        headline:
          surplus >= 0
            ? `Projected monthly surplus: ${formatINR(surplus)} (${formatPercent(results.savingsRate)} savings rate).`
            : `Projected monthly shortfall: ${formatINR(Math.abs(surplus))}.`,
        summary: `Your tweaked budget changes monthly spending by ${delta >= 0 ? `-${formatINR(delta)}` : `+${formatINR(Math.abs(delta))}`}, leading to ${formatCompactINR(results.annualSavings)} per year.`,
        insights: [
          {
            title: 'Savings Rate Benchmark',
            body:
              results.savingsRate >= 25
                ? `A ${formatPercent(results.savingsRate)} savings rate puts you ahead of the classic 20% guideline.`
                : results.savingsRate >= 10
                ? `At ${formatPercent(results.savingsRate)}, trimming 1–2 flexible categories can unlock the 20%+ target.`
                : 'Your savings rate is tight — focus on stabilizing fixed essentials before new commitments.',
            tone: results.savingsRate >= 20 ? 'emerald' : results.savingsRate >= 10 ? 'amber' : 'rose',
          },
          {
            title: '5-Year Wealth Potential',
            body:
              surplus > 0
                ? `Investing this monthly surplus at 11% p.a. could grow to roughly ${formatCompactINR(results.fiveYearIfInvested)} in 5 years.`
                : 'Resolve the deficit first before committing to recurring investments.',
            tone: surplus > 0 ? 'blue' : 'rose',
          },
        ],
        tradeOffs: [
          'Aggressive cuts to dining or entertainment can feel restrictive — keep a small guilt-free allowance.',
          'Fixed housing & EMI commitments are harder to adjust month-to-month than lifestyle categories.',
        ],
        actionSteps: [
          'Sort categories by spend and test a 10% trim on the top 2 discretionary buckets.',
          'Move your projected surplus into a separate account on payday ("pay yourself first").',
          'Revisit this budget scenario whenever your income or rent changes.',
        ],
      };
    }

    case 'emergency': {
      return {
        headline: results.isFunded
          ? `Your emergency fund covers ${results.fullStopRunway.toFixed(1)} months — target met.`
          : `You have ${results.fullStopRunway.toFixed(1)} months of runway — gap of ${formatCompactINR(results.bufferGap)}.`,
        summary: `Target buffer for ${inputs.targetMonths} months of essentials (${formatINR(inputs.monthlyEssentials)}/mo) is ${formatINR(results.targetFund)}.`,
        insights: [
          {
            title: 'Full vs. Partial Income Loss',
            body:
              inputs.incomeDropPct < 100
                ? `At a ${inputs.incomeDropPct}% income drop, your monthly burn is ${formatINR(results.netMonthlyBurn)}, extending runway to ${results.partialRunway >= 99 ? 'indefinite' : `${results.partialRunway.toFixed(1)} months`}.`
                : `With zero income, liquid savings last ${results.fullStopRunway.toFixed(1)} months at essential spending.`,
            tone: results.fullStopRunway >= inputs.targetMonths ? 'emerald' : results.fullStopRunway >= 3 ? 'amber' : 'rose',
          },
          {
            title: 'Timeline to Safety',
            body: results.isFunded
              ? 'Your safety net is funded. Redirect new monthly savings toward long-term wealth goals.'
              : results.monthsToTarget !== null
              ? `Saving ${formatINR(inputs.monthlyContribution)}/mo closes the gap in about ${formatMonths(results.monthsToTarget)}.`
              : 'Add a positive monthly contribution to estimate when your buffer will be complete.',
            tone: results.isFunded ? 'emerald' : 'blue',
          },
        ],
        tradeOffs: [
          'Keeping emergency cash in high-liquidity instruments earns less than equity, but avoids selling at a loss.',
          'Under-funding your buffer forces high-interest credit card borrowing during unexpected shocks.',
        ],
        actionSteps: [
          'Store 2 months in a sweep-in/savings account and the rest in a liquid mutual fund or short FD.',
          'Keep health and term insurance active so emergencies do not drain your cash reserve.',
          'Audit essential expenses every 6 months as lifestyle costs evolve.',
        ],
      };
    }

    case 'debt-payoff': {
      const winner = results.interestSavedWithAvalanche > 0 ? 'Avalanche' : 'Tie';
      return {
        headline:
          winner === 'Avalanche'
            ? `Avalanche saves ${formatINR(results.interestSavedWithAvalanche)} over Snowball.`
            : 'Both strategies perform identically with your current debts.',
        summary: `With ${formatINR(inputs.extraMonthly)}/mo extra toward ${formatINR(results.totalPrincipal)} total debt, Avalanche finishes in ${formatMonths(results.avalanche.months)} vs. Snowball in ${formatMonths(results.snowball.months)}.`,
        insights: [
          {
            title: 'Math Winner: Debt Avalanche',
            body: `Targeting the highest interest rate first minimizes total interest paid (${formatINR(results.avalanche.totalInterest)}).`,
            tone: 'emerald',
          },
          {
            title: 'Behavior Winner: Debt Snowball',
            body: `Clearing the smallest balance first delivers faster psychological wins, costing ${formatINR(results.interestSavedWithAvalanche)} more in interest.`,
            tone: 'blue',
          },
        ],
        tradeOffs: [
          'If your highest-rate debt is also large, Avalanche takes longer before your first account hits ₹0.',
          'Snowball keeps motivation high when juggling 3+ small bills, even with slightly higher interest cost.',
        ],
        actionSteps: [
          'Always pay minimum EMIs on every account first to avoid late fees and credit damage.',
          'Whenever one debt hits ₹0, roll its full payment directly into the next target debt.',
          'Avoid taking new high-APR credit card balances while in payoff mode.',
        ],
      };
    }

    case 'life-events': {
      return {
        headline: results.dippedBelowZero
          ? `Warning: Planned events push savings below ₹0 (lowest ${formatCompactINR(results.lowestBalance)}).`
          : `After all events, projected wealth stands at ${formatCompactINR(results.finalWithEvents)}.`,
        summary: `Total direct event outflow is ${formatCompactINR(results.totalEventCost)}, creating an opportunity-cost gap of ${formatCompactINR(results.opportunityGap)} over ${inputs.horizonYears} years.`,
        insights: [
          {
            title: 'Opportunity Cost Impact',
            body: `Beyond the direct cost of ${formatCompactINR(results.totalEventCost)}, foregone compounding accounts for ${formatCompactINR(Math.max(0, results.opportunityGap - results.totalEventCost))}.`,
            tone: results.dippedBelowZero ? 'rose' : 'amber',
          },
          {
            title: 'Cashflow Cushion',
            body: results.dippedBelowZero
              ? 'One or more events occur before enough savings accumulate. Consider delaying by 1–2 years or trimming the budget.'
              : `Your lowest projected balance stays positive at ${formatCompactINR(results.lowestBalance)}.`,
            tone: results.dippedBelowZero ? 'rose' : 'emerald',
          },
        ],
        tradeOffs: [
          'Funding big events purely from cash avoids debt interest, but pulls compounding capital out early.',
          'Staggering major expenses across separate years keeps liquidity healthier.',
        ],
        actionSteps: [
          'Create a dedicated sinking fund (separate goal) for any event within the next 3 years.',
          'Shift funds for near-term events from equity to safer debt/FD 12 months before the date.',
          'Test delaying your largest event by 1 year to see how much pressure it removes.',
        ],
      };
    }

    default:
      return {
        headline: 'Simulation insights ready',
        summary: 'Adjust the sliders to explore trade-offs.',
        insights: [],
        tradeOffs: [],
        actionSteps: [],
      };
  }
}

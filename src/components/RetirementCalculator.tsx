import { useState } from "react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import { motion } from "motion/react";
import { Calendar, Percent, ShieldCheck, DollarSign, Wallet, ArrowUpRight } from "lucide-react";

export function RetirementCalculator() {
  const [currentAge, setCurrentAge] = useState<number>(30);
  const [retirementAge, setRetirementAge] = useState<number>(60);
  const [lifeExpectancy, setLifeExpectancy] = useState<number>(85);
  const [monthlyExpenses, setMonthlyExpenses] = useState<number>(50000);
  const [inflationRate, setInflationRate] = useState<number>(6);
  const [preReturn, setPreReturn] = useState<number>(12);
  const [postReturn, setPostReturn] = useState<number>(8);
  const [existingSavings, setExistingSavings] = useState<number>(500000);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(val);
  };

  const formatShortValue = (value: number) => {
    if (value >= 10000000) {
      return `${(value / 10000000).toFixed(1)} Cr`;
    } else if (value >= 100000) {
      return `${(value / 100000).toFixed(1)} L`;
    }
    return value.toString();
  };

  // Math equations
  const yearsToRetire = Math.max(1, retirementAge - currentAge);
  const yearsInRetirement = Math.max(1, lifeExpectancy - retirementAge);

  // Future expenses adjusted for inflation at Retirement Age
  const futureMonthlyExpenses = monthlyExpenses * Math.pow(1 + inflationRate / 100, yearsToRetire);
  const initialYearlyExpensesAtRetirement = futureMonthlyExpenses * 12;

  // Real Rate of Return (inflation adjusted post retirement rate)
  const realRate = (1 + postReturn / 100) / (1 + inflationRate / 100) - 1;

  // Calculate Corpus Needed using annuity formula (growing annuity)
  // Corpus = PMT * [1 - (1+g)^n * (1+r)^-n] / [r - g]
  // With real rate, it simplifies to standard annuity formula:
  // Corpus = PMT * [1 - (1 + realRate)^-n] / realRate (if paid at end)
  // Let's do a year-by-year calculation with expenses withdrawn at beginning of each year
  // for accuracy.
  const calculateCorpusNeeded = () => {
    let corpus = 0;
    let expense = initialYearlyExpensesAtRetirement;
    
    // We compute backward or forwards. Let's do forward simulation in retirement years to find needed corpus.
    // Let's assume start of retirement has Corpus C.
    // Year 1 start: withdraw expense. Balance = C - expense.
    // Year 1 end: grows by postReturn. New Balance = (C - expense) * (1 + postReturn/100).
    // Let's find C such that after simulating yearsInRetirement, the balance is 0.
    // Let's use standard annuity discount factor:
    let discountSum = 0;
    for (let yr = 0; yr < yearsInRetirement; yr++) {
      // Each year's expense discounted back to retirement year start
      const expenseThisYear = initialYearlyExpensesAtRetirement * Math.pow(1 + inflationRate / 100, yr);
      // We withdraw at the start of that retirement year, so we discount by postReturn rate
      // Year 0 expense is at prompt start, discount factor is 1.
      // Year yr expense discount factor is 1 / (1 + postReturn/100)^yr
      discountSum += expenseThisYear / Math.pow(1 + postReturn / 100, yr);
    }
    return Math.round(discountSum);
  };

  const corpusNeeded = calculateCorpusNeeded();

  // Find Future value of existing savings at pre-return rate
  const fvExistingSavings = existingSavings * Math.pow(1 + preReturn / 100, yearsToRetire);

  // Gap balance to be accumulated
  const netCorpusToAccumulate = Math.max(0, corpusNeeded - fvExistingSavings);

  // Capital Accumulation Rate: Monthly SIP needed to target netCorpusToAccumulate
  const calculateRequiredSip = () => {
    const P = netCorpusToAccumulate;
    const i = preReturn / 12 / 100;
    const n = yearsToRetire * 12;

    if (i === 0) {
      return Math.round(P / n);
    }

    const factor = ((Math.pow(1 + i, n) - 1) / i) * (1 + i);
    return Math.round(P / factor);
  };

  const requiredMonthlySavings = calculateRequiredSip();

  // Build complete year-by-year simulation chart data
  const getSimulationData = () => {
    const data = [];
    let currentSavings = existingSavings;
    const monthlySip = requiredMonthlySavings;
    const preRateMonthly = preReturn / 12 / 100;

    // Phase 1: Accumulation
    for (let age = currentAge; age <= retirementAge; age++) {
      if (age > currentAge) {
        // Grow by SIP and Returns year-over-year
        // For simplicity: compound existing savings for 1 year, and simulate 12 months SIP
        currentSavings = currentSavings * (1 + preReturn / 100);
        // Add SIP compounded
        const sipFV = monthlySip * (((Math.pow(1 + preRateMonthly, 12) - 1) / preRateMonthly) * (1 + preRateMonthly));
        currentSavings += sipFV;
      }
      
      data.push({
        age: age,
        phase: "Accumulation",
        Savings: Math.round(currentSavings),
        Expenses: Math.round(monthlyExpenses * 12 * Math.pow(1 + inflationRate / 100, age - currentAge)),
      });
    }

    // Phase 2: Depletion/Retirement
    let retirementFunds = corpusNeeded;
    let expense = initialYearlyExpensesAtRetirement;

    for (let age = retirementAge + 1; age <= lifeExpectancy; age++) {
      // Start of year withdrawal
      retirementFunds -= expense;
      // Growth of remaining funds at post-retirement rate
      retirementFunds = Math.max(0, retirementFunds * (1 + postReturn / 100));
      // Inflation adjustment for next year
      expense = expense * (1 + inflationRate / 100);

      data.push({
        age: age,
        phase: "Retirement",
        Savings: Math.round(retirementFunds),
        Expenses: Math.round(expense),
      });
    }

    return data;
  };

  const simData = getSimulationData();

  return (
    <div className="glass-card rounded-3xl p-6" id="retirement-calculator">
      <div className="mb-6">
        <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2">
          <ShieldCheck className="text-emerald-500" />
          Retirement Corpus Planner
        </h3>
        <p className="text-xs text-gray-400 mt-1">
          Calculate the exact inflation-adjusted target wealth needed to support your lifestyle without working.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        {/* Controls Layout */}
        <div className="xl:col-span-4 space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5 flex items-center gap-1">
                <Calendar size={12} /> Current Age
              </label>
              <input
                type="number"
                min="18"
                max="80"
                value={currentAge}
                onChange={(e) => setCurrentAge(Math.min(80, Math.max(18, Number(e.target.value))))}
                className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl px-3 py-2 font-mono text-sm text-gray-800 dark:text-gray-200 focus:outline-none focus:border-teal-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5 flex items-center gap-1">
                <Calendar size={12} /> Retire Age
              </label>
              <input
                type="number"
                min="40"
                max="90"
                value={retirementAge}
                onChange={(e) => setRetirementAge(Math.min(90, Math.max(40, Number(e.target.value))))}
                className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl px-3 py-2 font-mono text-sm text-gray-800 dark:text-gray-200 focus:outline-none focus:border-teal-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5">Life Expectancy</label>
              <input
                type="number"
                min="60"
                max="110"
                value={lifeExpectancy}
                onChange={(e) => setLifeExpectancy(Math.min(110, Math.max(60, Number(e.target.value))))}
                className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl px-3 py-2 font-mono text-sm text-gray-800 dark:text-gray-200 focus:outline-none focus:border-teal-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5">Existing Corpus</label>
              <input
                type="number"
                min="0"
                step="50000"
                value={existingSavings}
                onChange={(e) => setExistingSavings(Number(e.target.value))}
                className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl px-3 py-2 font-mono text-sm text-gray-800 dark:text-gray-200 focus:outline-none focus:border-teal-500"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-xs font-semibold text-gray-500">Current Monthly Expense</label>
              <span className="text-xs font-bold text-gray-700 dark:text-gray-300 font-mono">{formatCurrency(monthlyExpenses)}</span>
            </div>
            <input
              type="range"
              min="10000"
              max="500000"
              step="5000"
              value={monthlyExpenses}
              onChange={(e) => setMonthlyExpenses(Number(e.target.value))}
              className="w-full h-1.5 bg-gray-200 dark:bg-gray-800 rounded-lg appearance-none cursor-pointer accent-teal-500"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-xs font-semibold text-gray-500 flex items-center gap-1">
                <Percent size={12} /> Expected Inflation
              </label>
              <span className="text-xs font-bold text-gray-700 dark:text-gray-300 font-mono">{inflationRate}%</span>
            </div>
            <input
              type="range"
              min="3"
              max="15"
              step="0.5"
              value={inflationRate}
              onChange={(e) => setInflationRate(Number(e.target.value))}
              className="w-full h-1.5 bg-gray-200 dark:bg-gray-800 rounded-lg appearance-none cursor-pointer accent-teal-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1 flex items-center gap-1">
                Pre-Ret Return pct
              </label>
              <input
                type="number"
                min="5"
                max="25"
                value={preReturn}
                onChange={(e) => setPreReturn(Number(e.target.value))}
                className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl px-2 py-1.5 font-mono text-xs text-gray-800 dark:text-gray-200 focus:outline-none focus:border-teal-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1 flex items-center gap-1">
                Post-Ret Return pct
              </label>
              <input
                type="number"
                min="4"
                max="20"
                value={postReturn}
                onChange={(e) => setPostReturn(Number(e.target.value))}
                className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl px-2 py-1.5 font-mono text-xs text-gray-800 dark:text-gray-200 focus:outline-none focus:border-teal-500"
              />
            </div>
          </div>
        </div>

        {/* Results Layout (RHS/Middle) */}
        <div className="xl:col-span-8 flex flex-col justify-between space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-emerald-50/50 dark:bg-emerald-950/10 border border-emerald-100/30 rounded-2xl p-4">
              <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider">Inflation-adjusted Expense</span>
              <h4 className="text-lg font-bold text-emerald-600 dark:text-emerald-400 font-mono mt-1">
                {formatCurrency(futureMonthlyExpenses)}<span className="text-xs font-normal">/mo</span>
              </h4>
              <p className="text-[10px] text-gray-400 mt-1 leading-snug">
                Your ₹{monthlyExpenses.toLocaleString("en-IN")} expense will multiply due to inflation in {yearsToRetire} years.
              </p>
            </div>

            <div className="bg-teal-50/50 dark:bg-teal-950/10 border border-teal-100/30 rounded-2xl p-4">
              <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider">Total Corpus Required</span>
              <h4 className="text-lg font-bold text-teal-600 dark:text-teal-400 font-mono mt-1">
                {formatCurrency(corpusNeeded)}
              </h4>
              <p className="text-[10px] text-gray-400 mt-1 leading-snug">
                The absolute corpus required to sustain active payouts for {yearsInRetirement} post-retirement years.
              </p>
            </div>

            <div className="bg-indigo-50/50 dark:bg-indigo-950/10 border border-indigo-100/30 rounded-2xl p-4">
              <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider">Recommended Monthly Savings</span>
              <h4 className="text-lg font-bold text-indigo-600 dark:text-indigo-400 font-mono mt-1">
                {formatCurrency(requiredMonthlySavings)}<span className="text-xs font-normal">/mo</span>
              </h4>
              <p className="text-[10px] text-gray-400 mt-1 leading-snug">
                SIP required starting today at {preReturn}% expected pre-retirement returns to reach the goal.
              </p>
            </div>
          </div>

          {/* Drawdown Area Chart */}
          <div className="glass-card-subtle rounded-3xl p-4">
            <div className="flex justify-between items-center mb-4">
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1">
                <Wallet size={12} className="text-teal-500" />
                Wealth Lifecycle Simulator: Retirement Age {retirementAge}
              </h4>
              <span className="text-[10px] font-bold px-2 py-1 bg-teal-100 dark:bg-teal-950 text-teal-600 dark:text-teal-400 rounded-full flex items-center gap-1">
                <ArrowUpRight size={10} /> Peak: {formatShortValue(corpusNeeded)}
              </span>
            </div>

            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={simData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <XAxis dataKey="age" stroke="#888888" fontSize={11} tickLine={false} />
                  <YAxis
                    stroke="#888888"
                    fontSize={10}
                    tickLine={false}
                    tickFormatter={(val) => formatShortValue(val)}
                  />
                  <Tooltip
                    formatter={(value: any) => [formatCurrency(Number(value)), "Savings Balance"]}
                    contentStyle={{
                      backgroundColor: "rgba(18, 18, 20, 0.95)",
                      borderRadius: "16px",
                      border: "1px solid #2d2d34",
                      color: "#fff",
                    }}
                  />
                  {/* Mark the transition retirement year */}
                  <ReferenceLine x={retirementAge} stroke="#f43f5e" strokeDasharray="3 3" label={{ value: 'Retires', fill: '#f43f5e', fontSize: 10, position: 'top' }} />
                  <Area
                    type="monotone"
                    dataKey="Savings"
                    stroke="#10b981"
                    fill="url(#colorSavings)"
                    name="Savings"
                  />
                  <defs>
                    <linearGradient id="colorSavings" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-between text-[10px] text-gray-400 mt-2 italic px-1">
              <span>Accumulation Phase (Investment Grows)</span>
              <span>Distribution/Depletion Phase (Funding Life Expenses)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

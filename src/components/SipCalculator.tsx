import { useState } from "react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { motion } from "motion/react";
import { TrendingUp, Award, HelpCircle, Sparkles, Building, Briefcase } from "lucide-react";

export function SipCalculator() {
  const [activeTab, setActiveTab] = useState<"sip" | "lumpsum" | "planner">("sip");

  // SIP State
  const [sipMonthly, setSipMonthly] = useState<number>(10000);
  const [sipRate, setSipRate] = useState<number>(12);
  const [sipYears, setSipYears] = useState<number>(15);

  // Lumpsum State
  const [lumpPrincipal, setLumpPrincipal] = useState<number>(100000);
  const [lumpRate, setLumpRate] = useState<number>(12);
  const [lumpYears, setLumpYears] = useState<number>(15);

  // SIP Planner State
  const [targetGoal, setTargetGoal] = useState<number>(10000000);
  const [plannerRate, setPlannerRate] = useState<number>(12);
  const [plannerYears, setPlannerYears] = useState<number>(15);

  // Formatting helpers
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(val);
  };

  const formatShortValue = (value: number) => {
    if (value >= 10000000) {
      return `${(value / 10000000).toFixed(2)} Cr`;
    } else if (value >= 100000) {
      return `${(value / 100000).toFixed(2)} L`;
    } else if (value >= 1000) {
      return `${(value / 1000).toFixed(1)} K`;
    }
    return value.toString();
  };

  // 1. SIP calculation
  const calculateSip = () => {
    const P = sipMonthly;
    const r = sipRate;
    const t = sipYears;
    const i = r / 12 / 100;
    const n = t * 12;

    if (i === 0) {
      const totalInvested = P * n;
      return { totalInvested, futureValue: totalInvested, wealthGained: 0 };
    }

    const futureValue = P * ((Math.pow(1 + i, n) - 1) / i) * (1 + i);
    const totalInvested = P * n;
    const wealthGained = Math.max(0, futureValue - totalInvested);

    return {
      totalInvested: Math.round(totalInvested),
      futureValue: Math.round(futureValue),
      wealthGained: Math.round(wealthGained),
    };
  };

  // 2. Lumpsum calculation
  const calculateLumpsum = () => {
    const P = lumpPrincipal;
    const r = lumpRate;
    const t = lumpYears;

    const futureValue = P * Math.pow(1 + r / 100, t);
    const totalInvested = P;
    const wealthGained = Math.max(0, futureValue - totalInvested);

    return {
      totalInvested: Math.round(totalInvested),
      futureValue: Math.round(futureValue),
      wealthGained: Math.round(wealthGained),
    };
  };

  // 3. SIP Planner calculation
  const calculatePlanner = () => {
    const target = targetGoal;
    const r = plannerRate;
    const t = plannerYears;
    const i = r / 12 / 100;
    const n = t * 12;

    if (i === 0) {
      return { requiredMonthly: target / n, totalInvested: target };
    }

    // Required P = target / [((1 + i)^n - 1) / i * (1 + i)]
    const factor = ((Math.pow(1 + i, n) - 1) / i) * (1 + i);
    const requiredMonthly = target / factor;
    const totalInvested = requiredMonthly * n;

    return {
      requiredMonthly: Math.round(requiredMonthly),
      totalInvested: Math.round(totalInvested),
    };
  };

  // Charts generation
  const getSipChartData = () => {
    const data = [];
    const P = sipMonthly;
    const i = sipRate / 12 / 100;
    
    for (let y = 1; y <= sipYears; y++) {
      const monthCount = y * 12;
      let fv = 0;
      if (i === 0) {
        fv = P * monthCount;
      } else {
        fv = P * ((Math.pow(1 + i, monthCount) - 1) / i) * (1 + i);
      }
      const invested = P * monthCount;
      const wealth = Math.max(0, fv - invested);
      data.push({
        year: `Yr ${y}`,
        Invested: Math.round(invested),
        Wealth: Math.round(wealth),
        Total: Math.round(fv),
      });
    }
    return data;
  };

  const getLumpsumChartData = () => {
    const data = [];
    const P = lumpPrincipal;
    const r = lumpRate;

    for (let y = 1; y <= lumpYears; y++) {
      const fv = P * Math.pow(1 + r / 100, y);
      const wealth = Math.max(0, fv - P);
      data.push({
        year: `Yr ${y}`,
        Invested: P,
        Wealth: Math.round(wealth),
        Total: Math.round(fv),
      });
    }
    return data;
  };

  const getPlannerChartData = () => {
    const data = [];
    const { requiredMonthly } = calculatePlanner();
    const P = requiredMonthly;
    const i = plannerRate / 12 / 100;

    for (let y = 1; y <= plannerYears; y++) {
      const monthCount = y * 12;
      let fv = 0;
      if (i === 0) {
        fv = P * monthCount;
      } else {
        fv = P * ((Math.pow(1 + i, monthCount) - 1) / i) * (1 + i);
      }
      const invested = P * monthCount;
      const wealth = Math.max(0, fv - invested);
      data.push({
        year: `Yr ${y}`,
        Invested: Math.round(invested),
        Wealth: Math.round(wealth),
        Total: Math.round(fv),
      });
    }
    return data;
  };

  // Render values
  const sipResults = calculateSip();
  const lumpResults = calculateLumpsum();
  const plannerResults = calculatePlanner();

  return (
    <div className="glass-card rounded-3xl p-6" id="sip-investment-calculator">
      {/* Tab Selectors */}
      <div className="flex border-b border-gray-100 dark:border-zinc-800/60 mb-6 gap-2">
        <button
          id="sip-tab"
          onClick={() => setActiveTab("sip")}
          className={`pb-3 px-4 font-semibold text-sm transition-all focus:outline-none relative ${
            activeTab === "sip"
              ? "text-teal-600 dark:text-teal-400 font-bold"
              : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
          }`}
        >
          SIP Calculator
          {activeTab === "sip" && (
            <motion.div
              layoutId="activeSipTabBorder"
              className="absolute bottom-0 left-0 right-0 h-1 bg-teal-500 rounded-t"
            />
          )}
        </button>
        <button
          id="lump-tab"
          onClick={() => setActiveTab("lumpsum")}
          className={`pb-3 px-4 font-semibold text-sm transition-all focus:outline-none relative ${
            activeTab === "lumpsum"
              ? "text-teal-600 dark:text-teal-400 font-bold"
              : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
          }`}
        >
          Lumpsum Calculator
          {activeTab === "lumpsum" && (
            <motion.div
              layoutId="activeSipTabBorder"
              className="absolute bottom-0 left-0 right-0 h-1 bg-teal-500 rounded-t"
            />
          )}
        </button>
        <button
          id="planner-tab"
          onClick={() => setActiveTab("planner")}
          className={`pb-3 px-4 font-semibold text-sm transition-all focus:outline-none relative ${
            activeTab === "planner"
              ? "text-teal-600 dark:text-teal-400 font-bold"
              : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
          }`}
        >
          SIP Planner (Goal Based)
          {activeTab === "planner" && (
            <motion.div
              layoutId="activeSipTabBorder"
              className="absolute bottom-0 left-0 right-0 h-1 bg-teal-500 rounded-t"
            />
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sliders Area (LHS) */}
        <div className="lg:col-span-5 space-y-6">
          {activeTab === "sip" && (
            <>
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-600 dark:text-gray-300 text-sm font-medium">Monthly Investment</span>
                  <span className="text-teal-600 dark:text-teal-400 font-bold font-mono">{formatCurrency(sipMonthly)}</span>
                </div>
                <input
                  type="range"
                  min="500"
                  max="1000000"
                  step="500"
                  value={sipMonthly}
                  onChange={(e) => setSipMonthly(Number(e.target.value))}
                  className="w-full h-2 bg-gray-200 dark:bg-gray-800 rounded-lg appearance-none cursor-pointer accent-teal-500"
                />
                <div className="flex justify-between text-[10px] text-gray-400 font-mono mt-1">
                  <span>₹500</span>
                  <span>₹10L</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-600 dark:text-gray-300 text-sm font-medium">Expected Return Rate (p.a.)</span>
                  <span className="text-teal-600 dark:text-teal-400 font-bold font-mono">{sipRate}%</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="30"
                  step="0.5"
                  value={sipRate}
                  onChange={(e) => setSipRate(Number(e.target.value))}
                  className="w-full h-2 bg-gray-200 dark:bg-gray-800 rounded-lg appearance-none cursor-pointer accent-teal-500"
                />
                <div className="flex justify-between text-[10px] text-gray-400 font-mono mt-1">
                  <span>1%</span>
                  <span>30%</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-600 dark:text-gray-300 text-sm font-medium">Time Period</span>
                  <span className="text-teal-600 dark:text-teal-400 font-bold font-mono">{sipYears} Years</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="40"
                  step="1"
                  value={sipYears}
                  onChange={(e) => setSipYears(Number(e.target.value))}
                  className="w-full h-2 bg-gray-200 dark:bg-gray-800 rounded-lg appearance-none cursor-pointer accent-teal-500"
                />
                <div className="flex justify-between text-[10px] text-gray-400 font-mono mt-1">
                  <span>1 Yr</span>
                  <span>40 Yrs</span>
                </div>
              </div>
            </>
          )}

          {activeTab === "lumpsum" && (
            <>
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-600 dark:text-gray-300 text-sm font-medium">Total Investment</span>
                  <span className="text-teal-600 dark:text-teal-400 font-bold font-mono">{formatCurrency(lumpPrincipal)}</span>
                </div>
                <input
                  type="range"
                  min="5000"
                  max="50000000"
                  step="5000"
                  value={lumpPrincipal}
                  onChange={(e) => setLumpPrincipal(Number(e.target.value))}
                  className="w-full h-2 bg-gray-200 dark:bg-gray-800 rounded-lg appearance-none cursor-pointer accent-teal-500"
                />
                <div className="flex justify-between text-[10px] text-gray-400 font-mono mt-1">
                  <span>₹5K</span>
                  <span>₹5Cr</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-600 dark:text-gray-300 text-sm font-medium">Expected Return Rate (p.a.)</span>
                  <span className="text-teal-600 dark:text-teal-400 font-bold font-mono">{lumpRate}%</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="30"
                  step="0.5"
                  value={lumpRate}
                  onChange={(e) => setLumpRate(Number(e.target.value))}
                  className="w-full h-2 bg-gray-200 dark:bg-gray-800 rounded-lg appearance-none cursor-pointer accent-teal-500"
                />
                <div className="flex justify-between text-[10px] text-gray-400 font-mono mt-1">
                  <span>1%</span>
                  <span>30%</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-600 dark:text-gray-300 text-sm font-medium">Time Period</span>
                  <span className="text-teal-600 dark:text-teal-400 font-bold font-mono">{lumpYears} Years</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="40"
                  step="1"
                  value={lumpYears}
                  onChange={(e) => setLumpYears(Number(e.target.value))}
                  className="w-full h-2 bg-gray-200 dark:bg-gray-800 rounded-lg appearance-none cursor-pointer accent-teal-500"
                />
                <div className="flex justify-between text-[10px] text-gray-400 font-mono mt-1">
                  <span>1 Yr</span>
                  <span>40 Yrs</span>
                </div>
              </div>
            </>
          )}

          {activeTab === "planner" && (
            <>
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-600 dark:text-gray-300 text-sm font-medium">Financial Target Goal</span>
                  <span className="text-teal-600 dark:text-teal-400 font-bold font-mono">{formatCurrency(targetGoal)}</span>
                </div>
                <input
                  type="range"
                  min="50000"
                  max="100000000"
                  step="50000"
                  value={targetGoal}
                  onChange={(e) => setTargetGoal(Number(e.target.value))}
                  className="w-full h-2 bg-gray-200 dark:bg-gray-800 rounded-lg appearance-none cursor-pointer accent-teal-500"
                />
                <div className="flex justify-between text-[10px] text-gray-400 font-mono mt-1">
                  <span>₹50K</span>
                  <span>₹10Cr</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-600 dark:text-gray-300 text-sm font-medium">Expected Annual Return</span>
                  <span className="text-teal-600 dark:text-teal-400 font-bold font-mono">{plannerRate}%</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="30"
                  step="0.5"
                  value={plannerRate}
                  onChange={(e) => setPlannerRate(Number(e.target.value))}
                  className="w-full h-2 bg-gray-200 dark:bg-gray-800 rounded-lg appearance-none cursor-pointer accent-teal-500"
                />
                <div className="flex justify-between text-[10px] text-gray-400 font-mono mt-1">
                  <span>1%</span>
                  <span>30%</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-600 dark:text-gray-300 text-sm font-medium">Years to Target Goal</span>
                  <span className="text-teal-600 dark:text-teal-400 font-bold font-mono">{plannerYears} Years</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="40"
                  step="1"
                  value={plannerYears}
                  onChange={(e) => setPlannerYears(Number(e.target.value))}
                  className="w-full h-2 bg-gray-200 dark:bg-gray-800 rounded-lg appearance-none cursor-pointer accent-teal-500"
                />
                <div className="flex justify-between text-[10px] text-gray-400 font-mono mt-1">
                  <span>1 Yr</span>
                  <span>40 Yrs</span>
                </div>
              </div>
            </>
          )}

          {/* Core computations summaries */}
          <div className="glass-card-subtle rounded-2xl p-4 space-y-3 mt-4">
            {activeTab === "sip" && (
              <>
                <div className="flex justify-between text-xs py-1">
                  <span className="text-gray-500">Invested Capital:</span>
                  <span className="font-semibold text-gray-800 dark:text-gray-200 font-mono">{formatCurrency(sipResults.totalInvested)}</span>
                </div>
                <div className="flex justify-between text-xs py-1">
                  <span className="text-gray-500">Wealth Gained:</span>
                  <span className="font-semibold text-teal-600 dark:text-teal-400 font-mono">+{formatCurrency(sipResults.wealthGained)}</span>
                </div>
                <div className="border-t border-dashed border-gray-200 dark:border-gray-800 pt-2 flex justify-between text-sm font-bold">
                  <span className="text-gray-700 dark:text-gray-300">Expected Corpus:</span>
                  <span className="text-teal-600 dark:text-teal-400 font-mono">{formatCurrency(sipResults.futureValue)}</span>
                </div>
              </>
            )}

            {activeTab === "lumpsum" && (
              <>
                <div className="flex justify-between text-xs py-1">
                  <span className="text-gray-500">Invested Capital:</span>
                  <span className="font-semibold text-gray-800 dark:text-gray-200 font-mono">{formatCurrency(lumpResults.totalInvested)}</span>
                </div>
                <div className="flex justify-between text-xs py-1">
                  <span className="text-gray-500">Wealth Gained:</span>
                  <span className="font-semibold text-teal-600 dark:text-teal-400 font-mono">+{formatCurrency(lumpResults.wealthGained)}</span>
                </div>
                <div className="border-t border-dashed border-gray-200 dark:border-gray-800 pt-2 flex justify-between text-sm font-bold">
                  <span className="text-gray-700 dark:text-gray-300">Expected Corpus:</span>
                  <span className="text-teal-600 dark:text-teal-400 font-mono">{formatCurrency(lumpResults.futureValue)}</span>
                </div>
              </>
            )}

            {activeTab === "planner" && (
              <>
                <div className="flex justify-between text-xs py-1">
                  <span className="text-gray-500">Estimated Total Capital Paid:</span>
                  <span className="font-semibold text-gray-800 dark:text-gray-200 font-mono">{formatCurrency(plannerResults.totalInvested)}</span>
                </div>
                <div className="flex justify-between text-xs py-1">
                  <span className="text-gray-500">Goal Target Value:</span>
                  <span className="font-semibold text-gray-800 dark:text-gray-200 font-mono">{formatCurrency(targetGoal)}</span>
                </div>
                <div className="border-t border-dashed border-gray-200 dark:border-gray-800 pt-2 flex justify-between text-sm font-bold items-center bg-teal-50 dark:bg-teal-950/20 p-2 rounded-xl">
                  <span className="text-gray-800 dark:text-gray-200 flex items-center gap-1">
                    <Sparkles size={14} className="text-teal-500" />
                    Required Monthly:
                  </span>
                  <span className="text-teal-600 dark:text-teal-400 font-mono text-base">{formatCurrency(plannerResults.requiredMonthly)}/mo</span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Charts & Graphical Projection Area (RHS) */}
        <div className="lg:col-span-7 flex flex-col justify-between">
          <div className="glass-card-subtle rounded-3xl p-4">
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
              <TrendingUp size={14} className="text-teal-500" />
              Wealth Projection Over Time
            </h4>
            
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={
                    activeTab === "sip"
                      ? getSipChartData()
                      : activeTab === "lumpsum"
                      ? getLumpsumChartData()
                      : getPlannerChartData()
                  }
                  margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                >
                  <XAxis dataKey="year" stroke="#888888" fontSize={11} tickLine={false} />
                  <YAxis
                    stroke="#888888"
                    fontSize={10}
                    tickLine={false}
                    tickFormatter={(val) => formatShortValue(val)}
                  />
                  <Tooltip
                    formatter={(value: any) => [formatCurrency(Number(value)), ""]}
                    contentStyle={{
                      backgroundColor: "rgba(18, 18, 20, 0.95)",
                      borderRadius: "16px",
                      border: "1px solid #2d2d34",
                      color: "#fff",
                    }}
                  />
                  <Legend verticalAlign="top" height={36} />
                  <Area
                    type="monotone"
                    dataKey="Invested"
                    stackId="1"
                    stroke="#82ca9d"
                    fill="#82ca9d"
                    fillOpacity={0.25}
                    name="Invested Amount"
                  />
                  <Area
                    type="monotone"
                    dataKey="Wealth"
                    stackId="1"
                    stroke="#14b8a6"
                    fill="#14b8a6"
                    fillOpacity={0.6}
                    name="Wealth Gained"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="mt-4 p-4 rounded-2xl bg-teal-50/40 dark:bg-teal-950/20 border border-teal-100/30 text-xs text-teal-800 dark:text-teal-200 flex items-start gap-2.5">
            <Award size={18} className="text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Calculators Principle of Compounding:</span>
              <p className="mt-0.5 text-gray-500 dark:text-gray-400 leading-relaxed">
                Notice how the depth of the <span className="font-bold text-teal-600 dark:text-teal-400">Wealth Gained</span> curve accelerates in the latter half of the duration. This is the power of compounding. Investing earlier and holding for longer periods maximizes wealth growth.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

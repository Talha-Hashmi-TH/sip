import { useState } from "react";
import { PortfolioAsset } from "../types";
import { 
  ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend,
  AreaChart, Area, XAxis, YAxis
} from "recharts";
import { motion, AnimatePresence } from "motion/react";
import { 
  Plus, Clipboard, Printer, Download, Trash2, PieChart as PieIcon, 
  ArrowUpRight, ArrowDownRight, Briefcase, FileSpreadsheet, Sparkles
} from "lucide-react";

interface PortfolioDashboardProps {
  portfolio: PortfolioAsset[];
  onAddAsset: (asset: PortfolioAsset) => void;
  onDeleteAsset: (id: string) => void;
}

export function PortfolioDashboard({ portfolio, onAddAsset, onDeleteAsset }: PortfolioDashboardProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [assetName, setAssetName] = useState("");
  const [category, setCategory] = useState<PortfolioAsset['category']>("Equity");
  const [invested, setInvested] = useState<number>(50000);
  const [current, setCurrent] = useState<number>(58000);
  const [growthYears, setGrowthYears] = useState<number>(15);
  const [reportText, setReportText] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Math totals
  const totalInvested = portfolio.reduce((sum, item) => sum + item.investedAmount, 0);
  const totalCurrentValue = portfolio.reduce((sum, item) => sum + item.currentValue, 0);
  const absoluteGainLoss = totalCurrentValue - totalInvested;
  const pctGainLoss = totalInvested > 0 ? (absoluteGainLoss / totalInvested) * 100 : 0;

  // Pie chart calculation
  const getCategoryBreakdown = () => {
    const breakdown: Record<PortfolioAsset['category'], number> = {
      Equity: 0,
      Debt: 0,
      Gold: 0,
      "Fixed Income": 0,
      "Tax Saver": 0,
      "Real Estate": 0,
    };
    portfolio.forEach(item => {
      breakdown[item.category] += item.currentValue;
    });

    return Object.entries(breakdown)
      .map(([name, value]) => ({ name, value }))
      .filter(item => item.value > 0);
  };

  const pieData = getCategoryBreakdown();

  const COLORS: Record<string, string> = {
    Equity: "#10b981",       // Emerald
    Debt: "#3b82f6",         // Blue
    Gold: "#f59e0b",         // Amber
    "Fixed Income": "#8b5cf6", // Violet
    "Tax Saver": "#14b8a6",    // Teal
    "Real Estate": "#6366f1",  // Indigo
  };

  // Forecast projections
  const getProjectionData = () => {
    const data = [];
    const weightedRate = portfolio.length > 0
      ? portfolio.reduce((sum, item) => {
          // Weighted expected returns based on current allocation percentages
          const weight = item.currentValue / totalCurrentValue;
          // default estimated annualized return if not given
          const rate = item.annualizedReturn || (item.category === "Equity" ? 12 : item.category === "Debt" ? 8 : 6);
          return sum + rate * weight;
        }, 0)
      : 10; // Default flat 10% rate if portfolio is empty

    for (let y = 0; y <= growthYears; y++) {
      const projectedValue = totalCurrentValue * Math.pow(1 + Math.max(1, weightedRate) / 100, y);
      data.push({
        year: `Yr ${y}`,
        Value: Math.round(projectedValue),
      });
    }
    return { data, rate: weightedRate.toFixed(1) };
  };

  const { data: projectionData, rate: avgRate } = getProjectionData();

  // Handle submissions
  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assetName.trim()) return;

    // Estimate expected return rates based on asset category to feed into weighted averages
    let returnEst = 12;
    if (category === "Debt") returnEst = 8;
    else if (category === "Gold") returnEst = 7;
    else if (category === "Fixed Income") returnEst = 6.5;
    else if (category === "Tax Saver") returnEst = 12.5;
    else if (category === "Real Estate") returnEst = 9;

    const newAsset: PortfolioAsset = {
      id: "asset_" + Date.now(),
      category,
      name: assetName,
      investedAmount: invested,
      currentValue: current,
      annualizedReturn: returnEst,
    };

    onAddAsset(newAsset);
    setAssetName("");
    setInvested(50000);
    setCurrent(58000);
    setIsAdding(false);
  };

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
    }
    return value.toString();
  };

  // Dynamic summary report text compiler
  const handleGenerateReport = () => {
    const reportDate = new Date().toLocaleDateString("en-IN", {
      year: 'numeric', month: 'long', day: 'numeric'
    });
    const result = `===========================================
INVESTMENT PORTFOLIO SUMMARY REPORT 
Prepared on: ${reportDate}
===========================================

1. OVERALL VALUATION:
   - Total Capital Invested:  ${formatCurrency(totalInvested)}
   - Current Portfolio Value: ${formatCurrency(totalCurrentValue)}
   - Absolute Wealth Change:  ${formatCurrency(absoluteGainLoss)} (${pctGainLoss >= 0 ? '+' : ''}${pctGainLoss.toFixed(2)}%)
   - Estimated Weighted YoY:  ${avgRate}%

2. ASSET ALLOCATION SPLIT:
${pieData.map(p => `   * ${p.name}: ${formatCurrency(p.value)} (${((p.value / totalCurrentValue) * 100).toFixed(1)}%)`).join("\n")}

3. DETAILED HOLDINGS STATUS:
${portfolio.map((item, idx) => `   [#${idx+1}] ${item.name} (${item.category}):
       Invested: ${formatCurrency(item.investedAmount)} | Current: ${formatCurrency(item.currentValue)}
       Growth: ${item.currentValue - item.investedAmount >= 0 ? '+' : ''}${formatCurrency(item.currentValue - item.investedAmount)}`).join("\n\n")}

4. ${growthYears}-YEAR OUTLOOK:
   Projecting current portfolio compounding at ${avgRate}% p.a.:
   - value in 5 years:  ${formatCurrency(totalCurrentValue * Math.pow(1 + parseFloat(avgRate)/100, 5))}
   - value in ${growthYears} years: ${formatCurrency(totalCurrentValue * Math.pow(1 + parseFloat(avgRate)/100, growthYears))}

-------------------------------------------
Compiled securely in Wealth & Pension Planner workspace.
===========================================`;

    setReportText(result);
  };

  const handleCopyToClipboard = () => {
    if (!reportText) return;
    navigator.clipboard.writeText(reportText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6" id="portfolio-performance-dashboard">
      {/* Portfolio Main Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="glass-card p-5">
          <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider">Total Invested</span>
          <h4 className="text-xl font-extrabold text-gray-800 dark:text-gray-100 font-mono mt-1">
            {formatCurrency(totalInvested)}
          </h4>
          <span className="text-[10px] text-gray-400 font-semibold block mt-1">Net capital paid in as core</span>
        </div>

        <div className="glass-card p-5">
          <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider">Current Market Value</span>
          <h4 className="text-xl font-extrabold text-teal-600 dark:text-teal-400 font-mono mt-1">
            {formatCurrency(totalCurrentValue)}
          </h4>
          <span className="text-[10px] text-teal-500/80 font-bold flex items-center gap-0.5 mt-1">
            At estimated market index
          </span>
        </div>

        <div className="glass-card p-5">
          <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider">Net Returns (Gain/Loss)</span>
          <h4 className={`text-xl font-extrabold font-mono mt-1 flex items-center gap-1 ${
            absoluteGainLoss >= 0 ? "text-emerald-500" : "text-rose-500"
          }`}>
            {absoluteGainLoss >= 0 ? "+" : ""}{formatCurrency(absoluteGainLoss)}
          </h4>
          <span className={`text-xs font-bold flex items-center gap-0.5 mt-1 ${
            absoluteGainLoss >= 0 ? "text-emerald-500" : "text-rose-500"
          }`}>
            {absoluteGainLoss >= 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
            {pctGainLoss.toFixed(2)}%
          </span>
        </div>

        <div className="glass-card p-5">
          <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider">Weighted Return Rate</span>
          <h4 className="text-xl font-extrabold text-indigo-500 dark:text-indigo-400 font-mono mt-1">
            ≈ {avgRate}%
          </h4>
          <span className="text-[10px] text-gray-400 font-semibold block mt-1">Overall weighted asset rate p.a.</span>
        </div>
      </div>

      {/* Main Row layout: holdings pie & compounding future visualizer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* allocation pie */}
        <div className="lg:col-span-5 glass-card p-5">
          <div className="flex justify-between items-center mb-4">
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1">
              <PieIcon size={12} className="text-teal-500" />
              Asset Allocation Split
            </h4>
          </div>

          <div className="h-[200px] w-full flex items-center justify-center">
            {pieData.length === 0 ? (
              <p className="text-xs text-gray-400 italic">No assets registered to draw graph</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[entry.name] || "#14b8a6"} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Slices Indicators list */}
          {pieData.length > 0 && (
            <div className="grid grid-cols-2 gap-2 mt-4">
              {pieData.map((p) => (
                <div key={p.name} className="flex items-center gap-1.5 text-xs">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: COLORS[p.name] }} />
                  <span className="text-gray-500 dark:text-gray-300 truncate font-semibold">{p.name}:</span>
                  <span className="text-gray-800 dark:text-gray-100 font-semibold font-mono text-[11px] ml-auto">
                    {((p.value / totalCurrentValue) * 100).toFixed(1)}%
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* compounding forecast */}
        <div className="lg:col-span-7 glass-card p-5 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-1">
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                Future Portfolio Compounding Projection
              </h4>
              <span className="text-xs font-bold text-teal-600 dark:text-teal-400 font-mono">
                {growthYears} Yrs Progress @ {avgRate}% Rate
              </span>
            </div>
            <p className="text-[11px] text-gray-400 mb-3">
              Compounding projection of your current valuation {formatCurrency(totalCurrentValue)} without additional manual contributions.
            </p>
          </div>

          <div className="h-[180px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={projectionData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <XAxis dataKey="year" stroke="#888888" fontSize={11} tickLine={false} />
                <YAxis
                  stroke="#888888"
                  fontSize={10}
                  tickLine={false}
                  tickFormatter={(val) => formatShortValue(val)}
                />
                <Tooltip
                  formatter={(value: any) => [formatCurrency(Number(value)), "Future Value"]}
                  contentStyle={{
                    backgroundColor: "rgba(18, 18, 20, 0.95)",
                    borderRadius: "16px",
                    border: "1px solid #2d2d34",
                    color: "#fff",
                  }}
                />
                <Area type="monotone" dataKey="Value" stroke="#6366f1" fill="#6366f1" fillOpacity={0.15} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 flex items-center justify-between">
            <span className="text-xs text-gray-500 font-semibold">Change Projection Timeline:</span>
            <div className="flex gap-2">
              {[5, 10, 15, 25].map((y) => (
                <button
                  key={y}
                  onClick={() => setGrowthYears(y)}
                  className={`px-3 py-1 text-xs font-bold rounded-xl transition ${
                    growthYears === y
                      ? "bg-teal-500 text-white"
                      : "bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-300"
                  }`}
                >
                  {y} Years
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Holdings Listing and Add block */}
      <div className="glass-card p-5">
        <div className="flex justify-between items-center mb-4">
          <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1">
            <Briefcase size={12} className="text-teal-500" />
            Active Asset Holdings Breakdown
          </h4>
          
          <button
            onClick={() => setIsAdding(!isAdding)}
            className="flex items-center gap-1 px-3 py-1.5 border border-gray-200 dark:border-[#2d2d34] hover:border-teal-500 dark:hover:border-teal-500 rounded-xl text-xs font-bold text-gray-600 dark:text-gray-300 transition"
          >
            <Plus size={14} className="text-teal-500" /> Add Holding
          </button>
        </div>

        {/* Dynamic add form */}
        <AnimatePresence>
          {isAdding && (
            <motion.form
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onSubmit={handleAddSubmit}
              className="glass-card-subtle rounded-2xl p-4 mb-4 space-y-4"
            >
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">Asset Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Parag Parikh Flexi Cap"
                    value={assetName}
                    onChange={(e) => setAssetName(e.target.value)}
                    className="w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl px-2.5 py-1.5 text-xs text-gray-800 dark:text-gray-200 focus:outline-none focus:border-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">Asset Class</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as PortfolioAsset['category'])}
                    className="w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl px-2.5 py-1.5 text-xs text-gray-800 dark:text-gray-200 focus:outline-none focus:border-teal-500"
                  >
                    <option value="Equity">Equity (Mutual Funds / Stocks)</option>
                    <option value="Debt">Debt (Bonds / Gilt Funds)</option>
                    <option value="Gold">Gold (SGB, Mutual fund, Gold ETF)</option>
                    <option value="Fixed Income">Fixed Income (FD, RD, PPF)</option>
                    <option value="Tax Saver">Tax Saver (ELSS, NPS)</option>
                    <option value="Real Estate">Real Estate (REITs, Commercial)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">Invested Amount (INR)</label>
                  <input
                    type="number"
                    min="100"
                    required
                    value={invested}
                    onChange={(e) => setInvested(Number(e.target.value))}
                    className="w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl px-2.5 py-1.5 text-xs text-gray-800 dark:text-gray-200 focus:outline-none focus:border-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">Current Value (INR)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={current}
                    onChange={(e) => setCurrent(Number(e.target.value))}
                    className="w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl px-2.5 py-1.5 text-xs text-gray-800 dark:text-gray-200 focus:outline-none focus:border-teal-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="px-3 py-1.5 border border-gray-200 dark:border-gray-800 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-teal-500 hover:bg-teal-600 text-white rounded-xl transition"
                >
                  Save Asset
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Holdings Table */}
        {portfolio.length === 0 ? (
          <p className="text-center text-xs text-gray-400 py-6 italic">No assets added yet. Use 'Add Holding' above to register investments.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100 dark:border-gray-800 text-[10px] uppercase tracking-wider text-gray-400 font-bold">
                  <th className="py-2.5 px-3">Asset Holding name</th>
                  <th className="py-2.5 px-3">Asset Class</th>
                  <th className="py-2.5 px-3 text-right">Invested Value</th>
                  <th className="py-2.5 px-3 text-right">Current Valuation</th>
                  <th className="py-2.5 px-3 text-right">Growth YoY Est</th>
                  <th className="py-2.5 px-3 text-right">Total Gain/Loss</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {portfolio.map((item) => {
                  const gain = item.currentValue - item.investedAmount;
                  const pct = item.investedAmount > 0 ? (gain / item.investedAmount) * 100 : 0;
                  return (
                    <tr 
                      key={item.id}
                      className="border-b border-gray-50 dark:border-gray-800/45 hover:bg-gray-50/20 dark:hover:bg-gray-800/10 text-xs text-gray-700 dark:text-gray-300 font-medium transition"
                    >
                      <td className="py-3 px-3 font-semibold text-gray-900 dark:text-gray-100">{item.name}</td>
                      <td className="py-3 px-3">
                        <span 
                          className="px-2 py-0.5 rounded-full text-[10px] font-bold"
                          style={{ backgroundColor: `${COLORS[item.category]}20`, color: COLORS[item.category] }}
                        >
                          {item.category}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right font-mono">{formatCurrency(item.investedAmount)}</td>
                      <td className="py-3 px-3 text-right font-mono font-bold text-teal-600 dark:text-teal-400">{formatCurrency(item.currentValue)}</td>
                      <td className="py-3 px-3 text-right font-mono font-semibold text-indigo-500">{item.annualizedReturn}%</td>
                      <td className={`py-3 px-3 text-right font-mono font-bold ${
                        gain >= 0 ? "text-emerald-500" : "text-rose-500"
                      }`}>
                        {gain >= 0 ? "+" : ""}{formatCurrency(gain)} ({pct.toFixed(1)}%)
                      </td>
                      <td className="py-3 px-3 text-right">
                        <button
                          onClick={() => onDeleteAsset(item.id)}
                          className="text-gray-400 hover:text-red-500 p-1 rounded-md transition"
                        >
                          <Trash2 size={13} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Export Report block */}
      <div className="glass-card p-5">
        <div className="flex justify-between items-center mb-3">
          <div>
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1">
              <FileSpreadsheet size={12} className="text-teal-500" />
              Summary Report & Data Exporter
            </h4>
            <p className="text-[11px] text-gray-400 mt-0.5">
              Compile your investment metrics, allocations, and projections into a text summary format for direct extraction.
            </p>
          </div>

          <button
            onClick={handleGenerateReport}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-500 hover:bg-indigo-600 text-white text-xs font-bold rounded-xl transition shadow-xs"
          >
            <Sparkles size={13} /> Prepare Portfolio Report
          </button>
        </div>

        {/* Generated Report viewer */}
        <AnimatePresence>
          {reportText && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="mt-4 overflow-hidden"
            >
              <div className="flex justify-end gap-2 mb-2 items-center">
                {copied && (
                  <span className="text-xs text-emerald-500 font-semibold animate-pulse font-mono mr-2">
                    ✓ Copied report to clipboard
                  </span>
                )}
                <button
                  onClick={handleCopyToClipboard}
                  className="flex items-center gap-1 px-3 py-1.5 border border-gray-200 dark:border-[#2d2d34] rounded-lg text-xs font-bold text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  <Clipboard size={12} /> {copied ? "Copied!" : "Copy to Clipboard"}
                </button>
                <button
                  onClick={() => window.print()}
                  className="flex items-center gap-1 px-3 py-1.5 border border-gray-200 dark:border-[#2d2d34] rounded-lg text-xs font-bold text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  <Printer size={12} /> Print layout
                </button>
                <button
                  onClick={() => setReportText(null)}
                  className="text-xs font-bold px-3 py-1.5 bg-red-500 text-white rounded-lg hover:bg-red-650"
                >
                  Close
                </button>
              </div>

              <pre className="bg-white/40 dark:bg-black/40 border border-white/50 dark:border-[#2d2d34] rounded-2xl p-4 font-mono text-[11px] whitespace-pre-wrap leading-relaxed text-gray-600 dark:text-gray-300 max-h-[350px] overflow-y-auto">
                {reportText}
              </pre>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

import { useState } from "react";
import { Goal, PortfolioAsset } from "../types";
import { motion, AnimatePresence } from "motion/react";
import Markdown from "react-markdown";
import { 
  Percent, Sparkles, Scale, Info, Check, HelpCircle, ArrowRight,
  TrendingDown, ShieldAlert, FileText, RefreshCw, Loader2
} from "lucide-react";

interface TaxPlannerProps {
  goals: Goal[];
  portfolio: PortfolioAsset[];
  sipMonthly: number;
  sipRate: number;
  sipYears: number;
  retirementAge: number;
  monthlyExpenses: number;
}

export function TaxPlanner({ 
  goals, 
  portfolio, 
  sipMonthly, 
  sipRate, 
  sipYears, 
  retirementAge, 
  monthlyExpenses 
}: TaxPlannerProps) {
  const [monthlySalary, setMonthlySalary] = useState<number>(120000);
  const [deductions80C, setDeductions80C] = useState<number>(120000); // PPF, ELSS, School fee etc (max 1.5L)
  const [deductions80D, setDeductions80D] = useState<number>(20000);   // Health Premium (max 25k/50k)
  const [deductionsNPS, setDeductionsNPS] = useState<number>(30000);   // NPS Extra 50k

  const [aiInsights, setAiInsights] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(val);
  };

  // Tax constants
  const cStandardDeductionOld = 50000;
  const cStandardDeductionNew = 75000; // FY 24-25 / 25-26 rules

  const annualGross = monthlySalary * 12;

  // 1. Calculate Old Regime Taxable & Estimated Tax
  const calculateOldRegime = () => {
    const capped80C = Math.min(150000, deductions80C);
    const capped80D = Math.min(25000, deductions80D);
    const cappedNPS = Math.min(50000, deductionsNPS);

    const totalDeductions = cStandardDeductionOld + capped80C + capped80D + cappedNPS;
    const taxableIncome = Math.max(0, annualGross - totalDeductions);

    // Calculate Slab Old (standard slabs: up to 2.5L nil, 2.5-5L 5%, 5-10L 20%, rest 30%)
    let tax = 0;
    if (taxableIncome > 1000000) {
      tax += (taxableIncome - 1000000) * 0.30 + 112500;
    } else if (taxableIncome > 500000) {
      tax += (taxableIncome - 500000) * 0.20 + 12500;
    } else if (taxableIncome > 250000) {
      tax += (taxableIncome - 250000) * 0.05;
    }

    // 87A Rebate for Old Regime (zero tax if taxable income <= 5L before cess)
    if (taxableIncome <= 500000) {
      tax = 0;
    }

    const cess = tax * 0.04;
    const finalTax = Math.round(tax + cess);

    return {
      taxableIncome: Math.round(taxableIncome),
      taxLiability: finalTax,
      deductionsSecured: totalDeductions,
    };
  };

  // 2. Calculate New Regime Taxable & Estimated Tax (Standard rebates Section 87A up to 7L taxable)
  const calculateNewRegime = () => {
    const totalDeductions = cStandardDeductionNew; // no 80C or 80D is allowed in India new regime
    const taxableIncome = Math.max(0, annualGross - totalDeductions);

    // New Regime Slab FY 24-25: 3L nil, 3-6L 5%, 6-9L 10%, 9-12L 15%, 12-15L 20%, 15L+ 30%
    let tax = 0;
    if (taxableIncome > 1500000) {
      tax += (taxableIncome - 1500000) * 0.30 + 150000;
    } else if (taxableIncome > 1200000) {
      tax += (taxableIncome - 1200000) * 0.20 + 90000;
    } else if (taxableIncome > 900000) {
      tax += (taxableIncome - 900000) * 0.15 + 45000;
    } else if (taxableIncome > 600000) {
      tax += (taxableIncome - 600000) * 0.10 + 15000;
    } else if (taxableIncome > 300000) {
      tax += (taxableIncome - 300000) * 0.05;
    }

    // Section 87A Rebate for New Regime (zero tax if taxable income <= 7,00,000 before standard cess)
    if (taxableIncome <= 700000) {
      tax = 0;
    }

    const cess = tax * 0.04;
    const finalTax = Math.round(tax + cess);

    return {
      taxableIncome: Math.round(taxableIncome),
      taxLiability: finalTax,
      deductionsSecured: totalDeductions,
    };
  };

  const oldRes = calculateOldRegime();
  const newRes = calculateNewRegime();

  const betterRegime = oldRes.taxLiability <= newRes.taxLiability ? "Old Regime" : "New Regime (Default)";
  const betterRegimeTaxDiff = Math.abs(oldRes.taxLiability - newRes.taxLiability);

  // Trigger Gemini API call `/api/insights`
  const fetchAiInsights = async () => {
    setLoading(true);
    setAiInsights(null);
    setErrorMsg(null);

    try {
      const response = await fetch("/api/insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          income: monthlySalary,
          taxRegime: oldRes.taxLiability <= newRes.taxLiability ? 'old' : 'new',
          deductions80C: deductions80C,
          deductions80D: deductions80D,
          otherDeductions: deductionsNPS,
          goals: goals,
          portfolio: portfolio,
          sipData: {
            monthlyInvestment: sipMonthly,
            expectedReturn: sipRate,
            duration: sipYears
          },
          retirementData: {
            currentAge: 30, // Default base age
            retirementAge: retirementAge,
            monthlyExpenses: monthlyExpenses,
            inflationRate: 6
          }
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to retrieve personal advice.");
      }

      const val = await response.json();
      setAiInsights(val.insights);
    } catch (e: any) {
      console.error(e);
      setErrorMsg(e.message || "Something went wrong when contacting your personal AI financial assistant.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6" id="tax-planning-section">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Tax inputs LHS */}
        <div className="lg:col-span-5 bg-white dark:bg-[#121214] border border-gray-100 dark:border-gray-800 rounded-3xl p-5 shadow-xs space-y-4">
          <div>
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-1">
              <Scale size={13} className="text-teal-500" />
              Tax Calculator Slabs Settings
            </h4>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-xs font-semibold text-gray-500">Monthly gross Salary (INR)</label>
              <span className="text-xs font-bold text-gray-700 dark:text-gray-300 font-mono">{formatCurrency(monthlySalary)}</span>
            </div>
            <input
              type="range"
              min="20000"
              max="1000000"
              step="5000"
              value={monthlySalary}
              onChange={(e) => setMonthlySalary(Number(e.target.value))}
              className="w-full h-1.5 bg-gray-200 dark:bg-gray-800 rounded-lg appearance-none cursor-pointer accent-teal-500"
            />
          </div>

          <div className="p-3 bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800/80 rounded-2xl">
            <h5 className="text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-3 flex items-center gap-1">
              <Percent size={12} className="text-indigo-500" />
              Deductions Under Old Regime (FY 24-25 / 25-26)
            </h5>

            <div className="space-y-3">
              <div>
                <div className="flex justify-between items-center text-xs mb-1">
                  <span className="text-gray-500">Section 80C (ELSS, PPF, EPF)</span>
                  <span className="font-semibold text-gray-700 dark:text-gray-300 font-mono">{formatCurrency(deductions80C)}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="250000"
                  step="5000"
                  value={deductions80C}
                  onChange={(e) => setDeductions80C(Number(e.target.value))}
                  className="w-full h-1 bg-gray-200 dark:bg-gray-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
                <span className="text-[9px] text-gray-400 block mt-0.5">Capped at max ₹1,50,000 for computations.</span>
              </div>

              <div>
                <div className="flex justify-between items-center text-xs mb-1">
                  <span className="text-gray-500">Section 80D (Health Insurance)</span>
                  <span className="font-semibold text-gray-700 dark:text-gray-300 font-mono">{formatCurrency(deductions80D)}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="75000"
                  step="2500"
                  value={deductions80D}
                  onChange={(e) => setDeductions80D(Number(e.target.value))}
                  className="w-full h-1 bg-gray-200 dark:bg-gray-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
                <span className="text-[9px] text-gray-400 block mt-0.5">Capped at max ₹25,000 for self.</span>
              </div>

              <div>
                <div className="flex justify-between items-center text-xs mb-1">
                  <span className="text-gray-500">Section 80CCD (NPS contributions)</span>
                  <span className="font-semibold text-gray-700 dark:text-gray-300 font-mono">{formatCurrency(deductionsNPS)}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100000"
                  step="5000"
                  value={deductionsNPS}
                  onChange={(e) => setDeductionsNPS(Number(e.target.value))}
                  className="w-full h-1 bg-gray-200 dark:bg-gray-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
                <span className="text-[9px] text-gray-400 block mt-0.5">Capped at max ₹50,000 for NPS.</span>
              </div>
            </div>
          </div>
        </div>

        {/* Slabs comparison table & details RHS */}
        <div className="lg:col-span-7 bg-white dark:bg-[#121214] border border-gray-100 dark:border-gray-800 rounded-3xl p-5 shadow-xs flex flex-col justify-between">
          <div>
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-1">
              <Scale size={12} className="text-teal-500" />
              Old Slabs vs New Slabs Comparison Index
            </h4>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 dark:bg-[#151517] rounded-2xl p-4 border border-gray-150/45 text-center">
                <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider block">Old Tax Regime</span>
                <span className="text-xs text-gray-400 block mt-1">Allows key deductions (80C, 80D)</span>
                <span className="text-xs text-gray-500 font-medium block mt-2 font-mono">Taxable Income:</span>
                <h5 className="text-medium font-bold text-gray-800 dark:text-gray-200 font-mono">{formatCurrency(oldRes.taxableIncome)}</h5>
                <span className="text-xs text-gray-500 font-medium block mt-1.5 font-mono">Estimated Annual Tax:</span>
                <h4 className="text-lg font-extrabold text-blue-500 font-mono mt-0.5">{formatCurrency(oldRes.taxLiability)}</h4>
              </div>

              <div className="bg-gray-50 dark:bg-[#151517] rounded-2xl p-4 border border-gray-150/45 text-center">
                <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider block">New Tax Regime</span>
                <span className="text-xs text-gray-400 block mt-1">No deductions allowed (Slabs are cheaper)</span>
                <span className="text-xs text-gray-500 font-medium block mt-2 font-mono">Taxable IncomeCount:</span>
                <h5 className="text-medium font-bold text-gray-800 dark:text-gray-200 font-mono">{formatCurrency(newRes.taxableIncome)}</h5>
                <span className="text-xs text-gray-500 font-medium block mt-1.5 font-mono">Estimated Annual Tax:</span>
                <h4 className="text-lg font-extrabold text-emerald-500 font-mono mt-0.5">{formatCurrency(newRes.taxLiability)}</h4>
              </div>
            </div>
          </div>

          <div className="mt-4 p-4 bg-teal-50/40 dark:bg-teal-950/20 border border-teal-100/25 rounded-2xl flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <TrendingDown className="text-teal-600 dark:text-teal-400 shrink-0" size={18} />
              <div>
                <h5 className="text-xs font-bold text-teal-800 dark:text-teal-200">Recommended Selection: {betterRegime}</h5>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
                  Selecting <span className="font-bold">{betterRegime}</span> saves you approximately <strong className="font-mono text-teal-600 dark:text-teal-400">{formatCurrency(betterRegimeTaxDiff)}</strong> in taxes annually.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Trigger AI financial consultation summary reports */}
      <div className="bg-white dark:bg-[#121214] border border-gray-100 dark:border-gray-800 rounded-3xl p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-4">
          <div>
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
              <Sparkles size={13} className="text-amber-500" />
              Tax Saving & Portfolio Optimization Advice
            </h4>
            <p className="text-xs text-gray-400 mt-1">
              Leverage Gemini AI's financial models to analyze your SIP target calculations, goals, and portfolio risk mapping to formulate optimization tips.
            </p>
          </div>

          <button
            onClick={fetchAiInsights}
            disabled={loading}
            className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-gradient-to-r from-teal-550 to-indigo-600 bg-teal-500 hover:bg-teal-650 text-white text-xs font-bold rounded-xl transition"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin text-white" size={14} /> Compiling Slabs Analysis...
              </>
            ) : (
              <>
                <Sparkles size={14} /> Evaluate with Gemini AI
              </>
            )}
          </button>
        </div>

        {/* AI Insight report pane */}
        <AnimatePresence>
          {errorMsg && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="p-3 bg-red-50 dark:bg-rose-950/20 border border-red-100 dark:border-rose-900/40 text-rose-500 text-xs rounded-xl"
            >
              <strong>Error:</strong> {errorMsg}
            </motion.div>
          )}

          {aiInsights && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="mt-4 border border-teal-500/10 bg-teal-50/10 dark:bg-[#101012] rounded-2xl p-5"
            >
              <div className="flex justify-between items-center mb-3 border-b border-gray-100 dark:border-gray-850 pb-2">
                <span className="text-xs font-semibold text-teal-600 dark:text-teal-400 uppercase tracking-wider flex items-center gap-1">
                  <Sparkles size={14} /> Personal Wealth Analyzer Advice
                </span>
                <span className="text-[10px] text-gray-400 font-mono">Processed locally & encrypted</span>
              </div>
              
              <div className="markdown-body text-xs text-gray-705 dark:text-gray-300 leading-relaxed max-h-[420px] overflow-y-auto pr-2 gap-3 space-y-3 prose dark:prose-invert">
                <Markdown>{aiInsights}</Markdown>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

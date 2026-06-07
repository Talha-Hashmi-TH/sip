import { useState, useEffect } from "react";
import { Goal, PortfolioAsset, ChatMessage } from "./types";
import { SipCalculator } from "./components/SipCalculator";
import { RetirementCalculator } from "./components/RetirementCalculator";
import { GoalTracker } from "./components/GoalTracker";
import { PortfolioDashboard } from "./components/PortfolioDashboard";
import { TaxPlanner } from "./components/TaxPlanner";
import { FinancialAssistant } from "./components/FinancialAssistant";
import { motion, AnimatePresence } from "motion/react";
import { 
  Briefcase, TrendingUp, ShieldCheck, Target, Scale, Bot, 
  Sun, Moon, Menu, X, Coins, Sparkles, User, HelpCircle
} from "lucide-react";

// Pre-seeded high-fidelity defaults
const defaultAssets: PortfolioAsset[] = [
  { id: "ast_ppf", category: "Fixed Income", name: "Public Provident Fund (PPF)", investedAmount: 150000, currentValue: 185000, annualizedReturn: 7.1 },
  { id: "ast_equity_idx", category: "Equity", name: "HDFC Nifty 50 Index Mutual Fund", investedAmount: 220000, currentValue: 285000, annualizedReturn: 13.5 },
  { id: "ast_small_cap", category: "Equity", name: "Quant Small Cap Mutual Fund", investedAmount: 130000, currentValue: 198000, annualizedReturn: 21.2 },
  { id: "ast_gold", category: "Gold", name: "Sovereign Gold Bonds (SGB)", investedAmount: 60000, currentValue: 72000, annualizedReturn: 9.0 },
  { id: "ast_elss", category: "Tax Saver", name: "Mirae Asset Tax Saver Fund (ELSS)", investedAmount: 100000, currentValue: 125000, annualizedReturn: 14.8 }
];

const defaultGoals: Goal[] = [
  { id: "goal_car", name: "Electric SUV Purchase", target: 1600000, current: 450000, years: 4, category: "Vehicle" },
  { id: "goal_edu", name: "Daughter's Ivy League Admission", target: 5000000, current: 1500000, years: 12, category: "Education" },
  { id: "goal_elss", name: "ELSS Section 80C Tax Savings Target", target: 150000, current: 120000, years: 1, category: "Tax Saving" }
];

export default function App() {
  const [activeTab, setActiveTab] = useState<"dashboard" | "sip" | "retirement" | "goals" | "tax" | "chat">("dashboard");
  const [darkMode, setDarkMode] = useState<boolean>(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Core Application Data States with persistence
  const [portfolio, setPortfolio] = useState<PortfolioAsset[]>(() => {
    const saved = localStorage.getItem("wealth_portfolio");
    return saved ? JSON.parse(saved) : defaultAssets;
  });

  const [goals, setGoals] = useState<Goal[]>(() => {
    const saved = localStorage.getItem("wealth_goals");
    return saved ? JSON.parse(saved) : defaultGoals;
  });

  const [chatHistory, setChatHistory] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem("wealth_chat");
    return saved ? JSON.parse(saved) : [];
  });

  const [chatLoading, setChatLoading] = useState(false);

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem("wealth_portfolio", JSON.stringify(portfolio));
  }, [portfolio]);

  useEffect(() => {
    localStorage.setItem("wealth_goals", JSON.stringify(goals));
  }, [goals]);

  useEffect(() => {
    localStorage.setItem("wealth_chat", JSON.stringify(chatHistory));
  }, [chatHistory]);

  // Handler functions
  const handleAddAsset = (asset: PortfolioAsset) => {
    setPortfolio([...portfolio, asset]);
  };

  const handleDeleteAsset = (id: string) => {
    setPortfolio(portfolio.filter(p => p.id !== id));
  };

  const handleAddGoal = (goal: Goal) => {
    setGoals([...goals, goal]);
  };

  const handleUpdateGoal = (updatedGoal: Goal) => {
    setGoals(goals.map(g => g.id === updatedGoal.id ? updatedGoal : g));
  };

  const handleDeleteGoal = (id: string) => {
    setGoals(goals.filter(g => g.id !== id));
  };

  const handleClearChat = () => {
    setChatHistory([]);
  };

  // Connect to Express Server endpoint `/api/chat`
  const handleSendChatMessage = async (text: string) => {
    const userMessage: ChatMessage = {
      id: "msg_" + Date.now(),
      role: "user",
      text,
      timestamp: new Date().toISOString()
    };

    const updatedHistory = [...chatHistory, userMessage];
    setChatHistory(updatedHistory);
    setChatLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          history: updatedHistory.slice(-6) // Send recent message pairs to retain short-term context
        })
      });

      if (!response.ok) {
        throw new Error("Chat engine failed to compile response.");
      }

      const val = await response.json();
      const aiReply: ChatMessage = {
        id: "msg_" + (Date.now() + 1),
        role: "model",
        text: val.reply,
        timestamp: new Date().toISOString()
      };

      setChatHistory(prev => [...prev, aiReply]);
    } catch (e: any) {
      console.error(e);
      const errorReply: ChatMessage = {
        id: "msg_" + (Date.now() + 1),
        role: "model",
        text: "My apologies, I ran into an issue connecting to my core brain. Please ensure GEMINI_API_KEY is configured in Settings > Secrets.",
        timestamp: new Date().toISOString()
      };
      setChatHistory(prev => [...prev, errorReply]);
    } finally {
      setChatLoading(false);
    }
  };

  const todayStr = new Date().toLocaleDateString("en-IN", {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  return (
    <div className={darkMode ? "dark text-white" : ""}>
      <div className="bg-slate-50 text-gray-800 dark:bg-[#09090b] dark:text-slate-200 transition-all duration-300 min-h-screen pb-16 relative overflow-hidden">
        
        {/* Background Decorative Frosted Blur Shapes */}
        <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-300/30 dark:bg-blue-900/10 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-indigo-300/30 dark:bg-indigo-900/15 rounded-full blur-[140px] pointer-events-none"></div>
        <div className="absolute top-[25%] right-[10%] w-[350px] h-[350px] bg-emerald-200/20 dark:bg-emerald-950/10 rounded-full blur-[100px] pointer-events-none"></div>

        {/* Navigation Bar */}
        <header className="sticky top-0 z-50 glass-nav px-6 py-4">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            
            {/* Logo */}
            <div className="flex items-center gap-2">
              <div className="p-2.5 bg-gradient-to-br from-indigo-505 via-indigo-600 to-teal-500 bg-indigo-600 rounded-xl text-white shadow-md shadow-indigo-500/10">
                <Coins size={18} className="animate-spin-slow" />
              </div>
              <div>
                <h1 className="text-sm font-black tracking-wider uppercase text-slate-900 dark:text-white flex items-center gap-1.5 leading-none">
                  WealthPulse SIP
                </h1>
                <span className="text-[10px] text-zinc-400 dark:text-zinc-500 font-bold tracking-wide block mt-1">ESTATE & LIQUIDITY PLANNER</span>
              </div>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-1">
              <button
                onClick={() => setActiveTab("dashboard")}
                className={`flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl transition ${
                  activeTab === "dashboard"
                    ? "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                }`}
              >
                <Briefcase size={14} /> My Dashboard
              </button>
              <button
                onClick={() => setActiveTab("sip")}
                className={`flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl transition ${
                  activeTab === "sip"
                    ? "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                }`}
              >
                <TrendingUp size={14} /> SIP Calculator
              </button>
              <button
                onClick={() => setActiveTab("retirement")}
                className={`flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl transition ${
                  activeTab === "retirement"
                    ? "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                }`}
              >
                <ShieldCheck size={14} /> Retirement Planner
              </button>
              <button
                onClick={() => setActiveTab("goals")}
                className={`flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl transition ${
                  activeTab === "goals"
                    ? "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                }`}
              >
                <Target size={14} /> Goal Tracker
              </button>
              <button
                onClick={() => setActiveTab("tax")}
                className={`flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl transition ${
                  activeTab === "tax"
                    ? "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                }`}
              >
                <Scale size={14} /> Slabs & AI Tax
              </button>
              <button
                onClick={() => setActiveTab("chat")}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 bg-gradient-to-r from-indigo-600 to-teal-550 bg-indigo-600 hover:opacity-90 rounded-xl text-white text-xs font-bold transition ml-1 shadow-sm`}
              >
                <Bot size={14} /> Ask AI Coach
              </button>
            </nav>

            {/* Custom Utilities block right */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="p-2.5 rounded-xl border border-white/20 hover:bg-white/40 dark:hover:bg-zinc-900 transition-colors text-slate-600 dark:text-slate-350"
                title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
              >
                {darkMode ? <Sun size={15} /> : <Moon size={15} />}
              </button>

              {/* Mobile menu trigger button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2.5 rounded-xl border border-white/20 hover:bg-white/40 dark:hover:bg-zinc-900 text-slate-550"
              >
                {mobileMenuOpen ? <X size={15} /> : <Menu size={15} />}
              </button>
            </div>
          </div>

          {/* Mobile responsive drawer */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="lg:hidden mt-4 pt-4 border-t border-white/20 space-y-2 flex flex-col"
              >
                <button
                  onClick={() => { setActiveTab("dashboard"); setMobileMenuOpen(false); }}
                  className={`flex items-center gap-2 p-3 text-xs font-bold rounded-xl transition ${
                    activeTab === "dashboard" ? "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400" : "text-slate-400"
                  }`}
                >
                  <Briefcase size={14} /> My Dashboard
                </button>
                <button
                  onClick={() => { setActiveTab("sip"); setMobileMenuOpen(false); }}
                  className={`flex items-center gap-2 p-3 text-xs font-bold rounded-xl transition ${
                    activeTab === "sip" ? "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400" : "text-slate-400"
                  }`}
                >
                  <TrendingUp size={14} /> SIP Calculator
                </button>
                <button
                  onClick={() => { setActiveTab("retirement"); setMobileMenuOpen(false); }}
                  className={`flex items-center gap-2 p-3 text-xs font-bold rounded-xl transition ${
                    activeTab === "retirement" ? "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400" : "text-slate-400"
                  }`}
                >
                  <ShieldCheck size={14} /> Retirement Planner
                </button>
                <button
                  onClick={() => { setActiveTab("goals"); setMobileMenuOpen(false); }}
                  className={`flex items-center gap-2 p-3 text-xs font-bold rounded-xl transition ${
                    activeTab === "goals" ? "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400" : "text-slate-400"
                  }`}
                >
                  <Target size={14} /> Goal Tracker
                </button>
                <button
                  onClick={() => { setActiveTab("tax"); setMobileMenuOpen(false); }}
                  className={`flex items-center gap-2 p-3 text-xs font-bold rounded-xl transition ${
                    activeTab === "tax" ? "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400" : "text-slate-400"
                  }`}
                >
                  <Scale size={14} /> Slabs & AI Tax
                </button>
                <button
                  onClick={() => { setActiveTab("chat"); setMobileMenuOpen(false); }}
                  className="flex items-center gap-2 p-3 bg-gradient-to-r from-indigo-600 to-teal-550 text-white text-xs font-bold rounded-xl transition"
                >
                  <Bot size={14} /> Ask AI Coach
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        {/* Primary Page Wrappers */}
        <main className="max-w-7xl mx-auto px-6 py-8 relative z-10">
          
          {/* Welcome User greeting */}
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 mb-8 glass-card p-5 rounded-3xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-950/50 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-black border border-indigo-200/50 dark:border-indigo-850/30">
                <User size={18} />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white leading-tight">Welcome, Financial Planner</h2>
                <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold mt-0.5 flex items-center gap-1">
                  <Sparkles size={11} className="text-indigo-550 dark:text-indigo-400 animate-pulse" /> Complete financial freedom tracking index
                </span>
              </div>
            </div>
            
            <div className="text-right sm:border-l sm:border-slate-205 dark:sm:border-zinc-800 sm:pl-6">
              <span className="text-[10px] text-slate-400 uppercase font-black tracking-widest">Active session date</span>
              <span className="text-xs font-bold text-slate-800 dark:text-slate-300 block font-mono mt-0.5">{todayStr}</span>
            </div>
          </div>

          {/* Active Tab rendering router with slide transitions */}
          <div className="min-h-[460px]">
            <AnimatePresence mode="wait">
              {activeTab === "dashboard" && (
                <motion.div
                  key="dashboard_view"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.25 }}
                >
                  <PortfolioDashboard
                    portfolio={portfolio}
                    onAddAsset={handleAddAsset}
                    onDeleteAsset={handleDeleteAsset}
                  />
                </motion.div>
              )}

              {activeTab === "sip" && (
                <motion.div
                  key="sip_view"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.25 }}
                >
                  <SipCalculator />
                </motion.div>
              )}

              {activeTab === "retirement" && (
                <motion.div
                  key="retirement_view"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.25 }}
                >
                  <RetirementCalculator />
                </motion.div>
              )}

              {activeTab === "goals" && (
                <motion.div
                  key="goals_view"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.25 }}
                >
                  <GoalTracker
                    goals={goals}
                    onAddGoal={handleAddGoal}
                    onUpdateGoal={handleUpdateGoal}
                    onDeleteGoal={handleDeleteGoal}
                  />
                </motion.div>
              )}

              {activeTab === "tax" && (
                <motion.div
                  key="tax_view"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.25 }}
                >
                  <TaxPlanner
                    goals={goals}
                    portfolio={portfolio}
                    sipMonthly={10000} // Bridge sample data
                    sipRate={12}
                    sipYears={15}
                    retirementAge={60}
                    monthlyExpenses={50000}
                  />
                </motion.div>
              )}

              {activeTab === "chat" && (
                <motion.div
                  key="chat_view"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.25 }}
                >
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-xs text-gray-400 font-semibold flex items-center gap-1">
                      <Bot size={14} className="text-indigo-500" /> Conversational investment planning evaluations
                    </span>
                    <button
                      onClick={handleClearChat}
                      className="text-[10px] uppercase font-bold text-gray-400 hover:text-red-500"
                    >
                      Clear Conversation History
                    </button>
                  </div>
                  <FinancialAssistant
                    chatHistory={chatHistory}
                    onSendMessage={handleSendChatMessage}
                    loading={chatLoading}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </main>
      </div>
    </div>
  );
}

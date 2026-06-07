import { useState } from "react";
import { Goal } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { Plus, Target, Trash2, Edit2, CheckCircle2, ChevronRight, Award, Home, GraduationCap, Car, ShieldCheck, DollarSign, Wallet } from "lucide-react";

interface GoalTrackerProps {
  goals: Goal[];
  onAddGoal: (g: Goal) => void;
  onUpdateGoal: (g: Goal) => void;
  onDeleteGoal: (id: string) => void;
}

export function GoalTracker({ goals, onAddGoal, onUpdateGoal, onDeleteGoal }: GoalTrackerProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [name, setName] = useState("");
  const [target, setTarget] = useState<number>(1000000);
  const [current, setCurrent] = useState<number>(100000);
  const [years, setYears] = useState<number>(5);
  const [category, setCategory] = useState<Goal['category']>("Home");

  // Selection state for quick contribution
  const [quickAmount, setQuickAmount] = useState<string>("");
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);

  const keyIcons: Record<Goal['category'], any> = {
    Home: Home,
    Education: GraduationCap,
    Vehicle: Car,
    Retirement: ShieldCheck,
    "Tax Saving": Wallet,
    Other: Target,
  };

  const colors: Record<Goal['category'], string> = {
    Home: "text-amber-500 bg-amber-50 dark:bg-amber-950/25 border-amber-200/20",
    Education: "text-blue-500 bg-blue-50 dark:bg-blue-950/25 border-blue-200/20",
    Vehicle: "text-indigo-500 bg-indigo-50 dark:bg-indigo-950/25 border-indigo-200/20",
    Retirement: "text-emerald-500 bg-emerald-50 dark:bg-emerald-950/25 border-emerald-200/20",
    "Tax Saving": "text-teal-500 bg-teal-50 dark:bg-teal-950/25 border-teal-200/20",
    Other: "text-purple-500 bg-purple-50 dark:bg-purple-950/25 border-purple-200/20",
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newGoal: Goal = {
      id: "goal_" + Date.now(),
      name,
      target,
      current,
      years,
      category,
    };

    onAddGoal(newGoal);
    setName("");
    setTarget(1000000);
    setCurrent(100000);
    setYears(5);
    setCategory("Home");
    setIsAdding(false);
  };

  const handleQuickSave = (goal: Goal) => {
    const amt = parseFloat(quickAmount);
    if (isNaN(amt) || amt <= 0) return;
    
    const updated: Goal = {
      ...goal,
      current: Math.min(goal.target, goal.current + amt),
    };
    onUpdateGoal(updated);
    setQuickAmount("");
    setSelectedGoalId(null);
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(val);
  };

  return (
    <div className="glass-card rounded-3xl p-6" id="goal-tracking-panel">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2">
            <Target className="text-teal-500" />
            Financial Goals Tracker
          </h3>
          <p className="text-xs text-gray-400 mt-1">
            Map your investments to concrete goals and visualize your progression to complete financial freedom.
          </p>
        </div>

        <button
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-teal-500 hover:bg-teal-600 text-white text-xs font-semibold rounded-xl shadow-xs transition"
        >
          <Plus size={14} /> Add Target Goal
        </button>
      </div>

      {/* Slide down Add Goal Form */}
      <AnimatePresence>
        {isAdding && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={handleSubmit}
            className="overflow-hidden glass-card-subtle rounded-2xl p-4 mb-6 space-y-4"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Goal Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Electric Car Fund"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl px-3 py-2 text-sm text-gray-800 dark:text-gray-200 focus:outline-none focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as Goal['category'])}
                  className="w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl px-3 py-2 text-sm text-gray-800 dark:text-gray-200 focus:outline-none focus:border-teal-500"
                >
                  <option value="Home">Home & Real Estate</option>
                  <option value="Education">Education</option>
                  <option value="Vehicle">Vehicle</option>
                  <option value="Retirement">Retirement</option>
                  <option value="Tax Saving">Tax Saving ELSS/PPF</option>
                  <option value="Other">Other Goal</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Target Capital (INR)</label>
                <input
                  type="number"
                  min="1000"
                  required
                  value={target}
                  onChange={(e) => setTarget(Number(e.target.value))}
                  className="w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl px-3 py-2 text-sm text-gray-800 dark:text-gray-200 focus:outline-none focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Current Balance Saved (INR)</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={current}
                  onChange={(e) => setCurrent(Number(e.target.value))}
                  className="w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl px-3 py-2 text-sm text-gray-800 dark:text-gray-200 focus:outline-none focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Time Horizon (Years)</label>
                <input
                  type="number"
                  min="1"
                  max="40"
                  required
                  value={years}
                  onChange={(e) => setYears(Number(e.target.value))}
                  className="w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl px-3 py-2 text-sm text-gray-800 dark:text-gray-200 focus:outline-none focus:border-teal-500"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="px-3 py-1.5 border border-gray-200 dark:border-gray-800 text-gray-500 rounded-xl text-xs font-semibold hover:bg-gray-100 dark:hover:bg-gray-800 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 bg-teal-500 hover:bg-teal-600 text-white rounded-xl text-xs font-semibold transition"
              >
                Create Goal
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Goals Display */}
      {goals.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 border-2 border-dashed border-gray-100 dark:border-gray-800/60 rounded-3xl">
          <Target size={40} className="text-gray-300 dark:text-gray-700" />
          <h4 className="text-sm font-bold text-gray-700 dark:text-gray-300 mt-3">No targets registered</h4>
          <p className="text-xs text-gray-400 mt-1 max-w-[280px] text-center leading-relaxed">
            Create goals like "Dream House" or "Higher Education" with a budget and map your progress!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {goals.map((g) => {
            const pct = Math.max(0, Math.min(100, Math.round((g.current / g.target) * 100)));
            const Icon = keyIcons[g.category] || Target;
            const styleGroup = colors[g.category] || "text-gray-500 bg-gray-50 border-gray-100";

            return (
              <div
                key={g.id}
                id={`goal-item-${g.id}`}
                className="p-5 glass-card-subtle rounded-2xl flex flex-col justify-between hover:border-teal-500/20 transition-all duration-300"
              >
                <div>
                  <div className="flex justify-between items-start">
                    <div className="flex gap-2.5 items-center">
                      <div className={`p-2.5 rounded-xl border ${styleGroup}`}>
                        <Icon size={16} />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-gray-800 dark:text-gray-100 leading-tight">{g.name}</h4>
                        <span className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">{g.category} • {g.years} Yrs</span>
                      </div>
                    </div>

                    <button
                      onClick={() => onDeleteGoal(g.id)}
                      className="p-1 px-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition"
                      title="Delete Goal"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>

                  <div className="mt-4 flex justify-between text-xs font-semibold">
                    <span className="text-gray-500">Progress</span>
                    <span className="text-gray-800 dark:text-gray-200 font-mono">{formatCurrency(g.current)} / {formatCurrency(g.target)}</span>
                  </div>

                  {/* Visual progress bar */}
                  <div className="w-full bg-gray-100 dark:bg-gray-800 h-2.5 rounded-full mt-1.5 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 1, ease: "easeOut" }}
                      className={`h-full rounded-full ${
                        pct >= 100 ? "bg-emerald-500" : pct >= 50 ? "bg-teal-500" : "bg-indigo-500"
                      }`}
                    />
                  </div>

                  <div className="flex justify-between text-[11px] font-semibold text-gray-400 mt-1 font-mono">
                    <span>{pct}% complete</span>
                    <span>{pct >= 100 ? "Goal Met! 🎉" : `${formatCurrency(g.target - g.current)} gap`}</span>
                  </div>
                </div>

                {/* Quick contribute button inline block */}
                <div className="mt-4 border-t border-gray-100/60 dark:border-gray-800/60 pt-3 flex justify-between items-center">
                  {selectedGoalId === g.id ? (
                    <div className="flex gap-2 w-full mt-1">
                      <input
                        type="number"
                        placeholder="Amt in INR"
                        value={quickAmount}
                        onChange={(e) => setQuickAmount(e.target.value)}
                        className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl px-2.5 py-1 text-xs text-gray-800 dark:text-gray-200 w-full focus:outline-none font-mono"
                      />
                      <button
                        onClick={() => handleQuickSave(g)}
                        className="p-1 px-2.5 bg-teal-500 hover:bg-teal-600 text-white rounded-xl text-[11px] font-bold shrink-0 transition"
                      >
                        Add
                      </button>
                      <button
                        onClick={() => setSelectedGoalId(null)}
                        className="p-1 px-2 text-gray-400 border border-gray-200 dark:border-gray-800 rounded-xl text-[11px] font-semibold hover:bg-gray-100 dark:hover:bg-gray-800 shrink-0 transition"
                      >
                        X
                      </button>
                    </div>
                  ) : (
                    <>
                      <span className="text-[10px] text-gray-400 flex items-center gap-1">
                        <Award size={12} className="text-teal-500" />
                        Required Saving: <strong className="text-gray-600 dark:text-gray-300 font-mono">{formatCurrency(Math.max(0, Math.round((g.target - g.current) / (g.years * 12))))}/mo</strong>
                      </span>
                      <button
                        onClick={() => {
                          setSelectedGoalId(g.id);
                          setQuickAmount("");
                        }}
                        className="text-[11px] text-teal-600 dark:text-teal-400 font-bold hover:underline flex items-center gap-0.5"
                      >
                        Contribute <ChevronRight size={12} />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

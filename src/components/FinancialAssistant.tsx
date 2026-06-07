import { useState, useRef, useEffect } from "react";
import { ChatMessage } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, Send, Bot, User, Loader2, ArrowRightCircle, BookOpen } from "lucide-react";

interface FinancialAssistantProps {
  chatHistory: ChatMessage[];
  onSendMessage: (msg: string) => Promise<void>;
  loading: boolean;
}

export function FinancialAssistant({ chatHistory, onSendMessage, loading }: FinancialAssistantProps) {
  const [inputVal, setInputVal] = useState("");
  const endRef = useRef<HTMLDivElement | null>(null);

  const suggestionChips = [
    "What is an ELSS Tax-Saving Mutual Fund?",
    "Explain the 'Power of Compounding' simply",
    "Should I choose Old or New Tax Regime?",
    "How does inflation affect my retirement corpus?",
  ];

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim()) return;
    setInputVal("");
    await onSendMessage(textToSend);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend(inputVal);
    }
  };

  // Scroll to bottom whenever chatHistory or loading updates
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, loading]);

  return (
    <div className="bg-white dark:bg-[#121214] border border-gray-100 dark:border-gray-800 rounded-3xl p-5 shadow-xs flex flex-col justify-between h-[520px]" id="finance-ai-assistant">
      {/* Header index */}
      <div className="border-b border-gray-100 dark:border-gray-850 pb-3 flex items-center gap-2">
        <div className="p-2 bg-gradient-to-r from-teal-500 to-indigo-500 rounded-xl text-white shadow-xs">
          <Bot size={18} />
        </div>
        <div>
          <h4 className="text-xs font-bold text-gray-800 dark:text-gray-100 uppercase tracking-widest flex items-center gap-1">
            Financial Coach AI
            <Sparkles size={11} className="text-amber-500 animate-pulse" />
          </h4>
          <span className="text-[10px] text-gray-400 font-semibold">Compounding, Pensions, Slabs Adviser</span>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto py-4 space-y-4 pr-1 scrollbar-thin scrollbar-thumb-gray-250">
        {chatHistory.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center h-full space-y-3 px-4">
            <BookOpen size={30} className="text-indigo-400 dark:text-indigo-650" />
            <h5 className="text-xs font-bold text-gray-700 dark:text-gray-300">Ask your Investment Advisor Anything</h5>
            <p className="text-[11px] text-gray-400 max-w-[280px] leading-relaxed">
              Ask about Section 80C ELSS options, SIP calculation math, retirement savings strategies, and customized goals.
            </p>

            {/* Quick Suggestions Chips */}
            <div className="grid grid-cols-1 gap-2 w-full pt-2">
              {suggestionChips.map((chip, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(chip)}
                  className="p-2 text-left bg-gray-50 hover:bg-gray-100 dark:bg-[#1a1a1e] dark:hover:bg-gray-800 border border-gray-100 dark:border-gray-800/80 rounded-xl text-[11px] text-gray-600 dark:text-gray-300 transition-all font-semibold flex items-center gap-1.5"
                >
                  <ArrowRightCircle size={12} className="text-teal-500 shrink-0" />
                  <span className="truncate">{chip}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {chatHistory.map((msg) => {
              const isAI = msg.role === "model";
              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex gap-2.5 items-start ${isAI ? "" : "flex-row-reverse"}`}
                >
                  <div className={`p-1.5 rounded-lg border shrink-0 text-white shadow-xs ${
                    isAI 
                      ? "bg-indigo-500 border-indigo-600" 
                      : "bg-teal-500 border-teal-600"
                  }`}>
                    {isAI ? <Bot size={13} /> : <User size={13} />}
                  </div>

                  <div className={`max-w-[80%] rounded-2xl p-3 border text-xs leading-relaxed ${
                    isAI 
                      ? "bg-gray-50 dark:bg-gray-900 border-gray-100 dark:border-gray-800 text-gray-800 dark:text-gray-200" 
                      : "bg-teal-500 border-teal-605 text-white"
                  }`}>
                    <p className="whitespace-pre-wrap font-medium">{msg.text}</p>
                    <span className={`text-[9px] block mt-1 text-right ${
                      isAI ? "text-gray-400" : "text-teal-100/80"
                    } font-mono`}>
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </motion.div>
              );
            })}

            {/* Simulated typing status */}
            {loading && (
              <div className="flex gap-2.5 items-start">
                <div className="p-1.5 rounded-lg border shrink-0 text-white bg-indigo-500 border-indigo-600 shadow-xs">
                  <Bot size={13} />
                </div>
                <div className="bg-gray-50 dark:bg-gray-905 border border-gray-100 dark:border-gray-800 rounded-2xl p-3 text-xs text-gray-400 flex items-center gap-1.5 font-semibold">
                  <Loader2 className="animate-spin text-indigo-500" size={13} />
                  AI Coach is typing...
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>
        )}
      </div>

      {/* Input row block */}
      <div className="border-t border-gray-100 dark:border-gray-850 pt-3 flex gap-2">
        <input
          type="text"
          placeholder="Ask something..."
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={loading}
          className="flex-1 bg-gray-50 dark:bg-[#141416] border border-gray-100 dark:border-gray-800 rounded-2xl px-4 py-2 text-xs text-gray-800 dark:text-gray-200 focus:outline-none focus:border-teal-500 disabled:opacity-50"
        />

        <button
          onClick={() => handleSend(inputVal)}
          disabled={loading || !inputVal.trim()}
          className="p-3 bg-teal-500 hover:bg-teal-600 disabled:bg-gray-205 disabled:opacity-40 text-white rounded-2xl shrink-0 transition flex items-center justify-center shadow-xs"
        >
          <Send size={13} />
        </button>
      </div>
    </div>
  );
}

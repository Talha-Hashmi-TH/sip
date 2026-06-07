import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Initialize the Gemini client on the server side
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
} else {
  console.warn("WARNING: GEMINI_API_KEY environment variable is not set. AI Features will be disabled.");
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", aiEnabled: !!ai });
  });

  // Financial Insights copilot endpoint
  app.post("/api/insights", async (req, res) => {
    try {
      if (!ai) {
        return res.status(503).json({
          error: "Gemini AI service is not initialized. Please ensure GEMINI_API_KEY is configured in Settings > Secrets."
        });
      }

      const {
        income,
        taxRegime,
        deductions80C,
        deductions80D,
        otherDeductions,
        goals,
        portfolio,
        sipData,
        retirementData
      } = req.body;

      // Construct systemic prompt
      const prompt = `
Please analyze my financial profile and provide optimized tax-saving insights, portfolio suggestions, and action plan.

Financial Snapshot:
- Monthly Income: Rs. ${income || 0}
- Preferred Tax Regime: ${taxRegime || 'new'}
- Section 80C investments (ELSS, PPF, etc.): Rs. ${deductions80C || 0}
- Section 80D investments (Health Insurance): Rs. ${deductions80D || 0}
- Other Tax Deductions (NPS, etc.): Rs. ${otherDeductions || 0}

Goals Tracked:
${goals && goals.length > 0
  ? goals.map((g: any) => `- Name: "${g.name}", Target: Rs. ${g.target}, Target Year Offset: ${g.years} years, Current Value: Rs. ${g.current}`).join('\n')
  : "- None registered yet"}

Portfolio Breakdown:
${portfolio && portfolio.length > 0
  ? portfolio.map((p: any) => `- Asset Class: "${p.assetClass}", Current Amount: Rs. ${p.value}`).join('\n')
  : "- None registered yet"}

Current SIP Calculator Settings:
- Monthly SIP Amount: Rs. ${sipData?.monthlyInvestment || 0}
- Expected Return Rate: ${sipData?.expectedReturn || 0}%
- Duration: ${sipData?.duration || 0} years

Retirement Calculator Settings:
- Age: ${retirementData?.currentAge || 30}, Retirement Target Age: ${retirementData?.retirementAge || 60}
- Estimated Current Monthly Expenses: Rs. ${retirementData?.monthlyExpenses || 50000}
- Inflation Rate: ${retirementData?.inflationRate || 6}%

Analyze the data and provide:
1. **Tax Optimization Analysis**: Calculate if they are getting appropriate tax deductions. If they choose 'old' vs 'new' regime, briefly explain which could benefit them and list recommendations (such as maximizing 80C ELSS mutual funds up to 1.5 Lakhs, health insurance premiums under 80D, or Section 80CCD for NPS for extra Rs 50,000 deduction).
2. **Goal & SIP Feasibility**: Review if their goals are reasonably funded by their SIP and portfolio rate. Point out any shortfall and how they should plan.
3. **Retirement Corpus Validity**: Give feedback on whether their post-retirement expenses (inflation adjusted) will be supported by their investments and suggest next steps.
4. **Actionable Financial Checklist**: Provide 3-4 bullet-point checklist.

Please return the response as a direct markdown string.
`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are a professional, motivating Certified Financial Planner (CFP) and Tax Consultant. You offer clear, structured, and compliant personal finance insights. Never speak in legal jargon, always give simple, highly empathetic and actionable guidance with transparent calculations where needed.",
          temperature: 0.7,
        }
      });

      res.json({ insights: response.text });
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      res.status(500).json({ error: error.message || "Failed to generate financial insights." });
    }
  });

  // User Interactive Assistant chat endpoint
  app.post("/api/chat", async (req, res) => {
    try {
      if (!ai) {
        return res.status(503).json({
          error: "Gemini AI service is not initialized."
        });
      }

      const { message, history } = req.body;

      // Leverage chat structure or general model generateContent for conversation
      const contents = [
        ...(history || []).map((msg: any) => ({
          role: msg.role === "user" ? "user" : "model",
          parts: [{ text: msg.text }]
        })),
        {
          role: "user",
          parts: [{ text: message }]
        }
      ];

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: contents,
        config: {
          systemInstruction: "You are an automated interactive Personal Wealth Coach. Answer helpfully, explain finance terms simply (like SIP, compounding, tax-saving ELSS, PPF, NPS), and provide brief example calculations as needed. Be brief, professional and encouraging.",
          temperature: 0.7,
        }
      });

      res.json({ reply: response.text });
    } catch (error: any) {
      console.error("Gemini Chat Error:", error);
      res.status(500).json({ error: error.message || "Chat response failed." });
    }
  });

  // Vite integration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

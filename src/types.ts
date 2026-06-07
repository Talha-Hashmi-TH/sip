export interface Goal {
  id: string;
  name: string;
  target: number;
  current: number;
  years: number;
  category: 'Home' | 'Education' | 'Retirement' | 'Vehicle' | 'Tax Saving' | 'Other';
}

export interface PortfolioAsset {
  id: string;
  category: 'Equity' | 'Debt' | 'Gold' | 'Fixed Income' | 'Tax Saver' | 'Real Estate';
  name: string;
  investedAmount: number;
  currentValue: number;
  annualizedReturn?: number; // Estimated YoY growth rate
}

export interface TaxProfile {
  monthlyIncome: number;
  taxRegime: 'new' | 'old';
  deductions80C: number; // Max 1,50,000 in India
  deductions80D: number; // Max 25,000 or 50,000 health premium
  otherDeductions: number; // NPS, etc.
}

export interface CalculatorState {
  sipAmount: number;
  sipReturn: number;
  sipYears: number;
  lumpsumAmount: number;
  lumpsumReturn: number;
  lumpsumYears: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
}

// ── AI Service ────────────────────────────────────────────────────────────────
// Frontend sends structured requests; backend handles LLM, financial tools, RAG.
// This mock simulates the response contract.
import type { AIChatRequest, AIChatResponse, Conversation } from '@/types/ai';

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Simple intent matching for mock responses
function buildMockResponse(message: string): AIChatResponse {
  const lower = message.toLowerCase();

  if (lower.includes('afford') || lower.includes('can i buy')) {
    return {
      message:
        'To check affordability accurately, I use your verified financial data. Based on your current balance of ₹17,500, monthly expenses of ₹27,500, EMI of ₹10,250, and savings goals — your estimated disposable amount this month is ₹5,250. You can use the **Affordability Checker** for a detailed analysis of any specific item.',
      intent: 'affordability_query',
      data: [
        {
          type: 'financial_data',
          title: 'Your Financial Snapshot',
          values: {
            'Available Balance': '₹17,500',
            'Monthly Expenses': '₹27,500',
            'Loan EMI': '₹10,250',
            'Estimated Disposable': '₹5,250',
          },
        },
      ],
      disclaimer:
        'This is a summary based on your verified financial data. For a precise affordability analysis, use the Affordability Checker.',
    };
  }

  if (lower.includes('loan') && (lower.includes('where') || lower.includes('went') || lower.includes('usage'))) {
    return {
      message:
        'Your education loan of ₹5,00,000 has been disbursed in tranches. So far, ₹3,20,000 has been used. The largest portion — about 63% — went towards education fees. Accommodation accounts for 16%, and food and books together make up around 15%.',
      intent: 'loan_usage_query',
      data: [
        {
          type: 'financial_data',
          title: 'Education Loan Usage',
          values: {
            'Total Loan': '₹5,00,000',
            'Amount Used': '₹3,20,000',
            'Remaining': '₹1,80,000',
            'Top Category': 'Education Fees (63%)',
          },
        },
      ],
      disclaimer: 'Values sourced from your verified loan and transaction records.',
    };
  }

  if (lower.includes('emi') || lower.includes('repayment') || lower.includes('interest')) {
    return {
      message:
        'Your SBI Education Loan has an interest rate of 8.5% per annum. Based on your loan amount of ₹5,00,000 over 5 years, the backend has calculated your monthly EMI as ₹10,250. Your total repayment will be ₹6,15,000 — of which ₹1,15,000 is interest. Repayment starts in July 2026.',
      intent: 'loan_emi_query',
      data: [
        {
          type: 'calculation',
          title: 'EMI Calculation (Backend-Verified)',
          values: {
            'Principal': '₹5,00,000',
            'Interest Rate': '8.5% p.a.',
            'Tenure': '5 years',
            'Monthly EMI': '₹10,250',
            'Total Interest': '₹1,15,000',
            'Total Repayment': '₹6,15,000',
          },
        },
      ],
      disclaimer:
        'All EMI and interest values are calculated by the backend financial service and should not be independently verified by this AI.',
    };
  }

  if (lower.includes('expense') && (lower.includes('increase') || lower.includes('why') || lower.includes('more'))) {
    return {
      message:
        'Your expenses increased by 10% this month compared to last month. The main drivers were food expenses (up 32%) and shopping (up 38%). Your accommodation and education costs remained stable. The shopping spike appears to be unusual compared to your 3-month average.',
      intent: 'expense_analysis',
      data: [
        {
          type: 'insight',
          title: 'AI Spending Insight',
          values: {
            'This Month': '₹27,500',
            'Last Month': '₹25,000',
            'Change': '+10%',
            'Biggest Increase': 'Shopping (+38%)',
          },
        },
      ],
      disclaimer: 'This insight is generated from your verified transaction data.',
    };
  }

  if (lower.includes('food') && lower.includes('spend')) {
    return {
      message:
        'This month you spent ₹5,000 on food — ₹3,200 on groceries and ₹1,800 on online grocery orders. This is about 18% of your total expenses and up ₹1,200 from last month. Your food budget is ₹6,000, so you are currently at 83% of your budget with a few days remaining.',
      intent: 'category_spending_query',
      data: [
        {
          type: 'financial_data',
          title: 'Food Spending This Month',
          values: {
            'Total Spent': '₹5,000',
            'Budget': '₹6,000',
            'Budget Used': '83%',
            'vs Last Month': '+₹1,200',
          },
        },
      ],
    };
  }

  if (lower.includes('scholarship')) {
    return {
      message:
        'Based on your profile, you may be eligible for the Central Sector Scheme of Scholarships (₹12,000/year) and potentially the HDFC Educational Crisis Scholarship (₹75,000). You have already applied for the Central Sector scheme. Visit the Scholarships page to check eligibility for all available options.',
      intent: 'scholarship_query',
      data: [
        {
          type: 'retrieved_information',
          title: 'Scholarship Information',
          values: {
            'Applied': 'Central Sector Scheme (₹12,000)',
            'Check Eligibility': 'HDFC Educational Crisis Scholarship',
          },
        },
      ],
      sources: [
        {
          title: 'National Scholarship Portal',
          url: 'https://scholarships.gov.in',
          publisher: 'Ministry of Education, Govt. of India',
        },
      ],
      disclaimer: 'Scholarship information is retrieved from official sources. Eligibility results are indicative, not official.',
    };
  }

  if (lower.includes('health score') || lower.includes('financial health')) {
    return {
      message:
        'Your financial health score is 78/100 — up 4 points from last month. The improvement was mainly driven by your higher savings rate this month (22%, up from 20.7%). Your debt burden score (68) is the area with most room for improvement — this is because your education loan EMI represents 22.8% of your income.',
      intent: 'health_score_query',
      data: [
        {
          type: 'financial_data',
          title: 'Financial Health Summary',
          values: {
            'Overall Score': '78/100',
            'Previous Score': '74/100',
            'Change': '+4 points',
            'Best Metric': 'Emergency Reserve (85)',
            'Needs Work': 'Debt Burden (68)',
          },
        },
      ],
      disclaimer: 'Financial health score is calculated by the backend service using verified financial data.',
    };
  }

  if (lower.includes('save') || lower.includes('saving')) {
    return {
      message:
        'This month you can realistically save around ₹7,000–₹10,000. Your current savings rate is 22% of income. After essential expenses (₹20,000), discretionary spending (₹8,000), and your loan EMI (₹10,250), you have approximately ₹10,000 remaining. I recommend allocating at least ₹7,000 to your goals and keeping ₹3,000 as a buffer.',
      intent: 'savings_query',
      data: [
        {
          type: 'financial_data',
          title: 'Savings Potential This Month',
          values: {
            'Monthly Income': '₹45,000',
            'Essential Expenses': '₹20,000',
            'Discretionary': '₹8,000',
            'Loan EMI': '₹10,250',
            'Estimated Saveable': '₹7,000–₹10,000',
          },
        },
      ],
    };
  }

  if (lower.includes('budget')) {
    return {
      message:
        'Your budget this month: You have exceeded your entertainment budget (₹649 vs ₹500 limit). Shopping is at 80% of budget. Accommodation has hit its limit. All other categories are within range. I recommend reviewing your entertainment and shopping budgets for next month.',
      intent: 'budget_query',
      data: [
        {
          type: 'financial_data',
          title: 'Budget Status',
          values: {
            'Over Budget': 'Entertainment',
            'Near Limit': 'Shopping, Accommodation, Education',
            'Within Budget': 'Food, Transport, Healthcare, Utilities',
          },
        },
      ],
    };
  }

  // Default fallback
  return {
    message:
      "I can help you with your finances. Try asking about your spending, loan details, savings goals, budget, scholarship eligibility, affordability of a purchase, or your financial health score. All my responses are based on your verified FinWise financial data.",
    intent: 'general',
    disclaimer: 'FinWise Copilot uses verified financial data to answer your questions. I do not independently calculate authoritative financial figures.',
  };
}

let conversations: Conversation[] = [];

export const aiService = {
  async chat(request: AIChatRequest): Promise<AIChatResponse> {
    await delay(1200 + Math.random() * 800);
    return buildMockResponse(request.message);
  },

  async getConversations(): Promise<Conversation[]> {
    await delay(400);
    return conversations;
  },

  async deleteConversation(id: string): Promise<void> {
    await delay(300);
    conversations = conversations.filter((c) => c.id !== id);
  },
};

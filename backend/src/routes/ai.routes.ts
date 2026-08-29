// ── AI Chat Routes ────────────────────────────────────────────────────────────
// Handles structured chat requests. Uses OpenAI if configured, falls back to
// a rule-based engine using verified financial data from the DB.
import { Router } from 'express';
import { z } from 'zod';
import prisma from '../config/prisma';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/auth';
import { env } from '../config/env';
import logger from '../config/logger';

const router = Router();
router.use(authenticate);

const chatSchema = z.object({
  message: z.string().min(1).max(2000).trim(),
  conversationId: z.string().uuid().optional(),
  context: z.object({
    page: z.string().max(100).optional(),
    transactionIds: z.array(z.string().uuid()).max(20).optional(),
    loanId: z.string().uuid().optional(),
    goalId: z.string().uuid().optional(),
  }).optional(),
});

// ── Gather user's financial snapshot for AI context ───────────────────────────
async function getUserFinancialContext(userId: string): Promise<string> {
  const now = new Date();
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

  const [incAgg, expAgg, savAgg, activeLoans, goals, budgets] = await Promise.all([
    prisma.incomeSource.aggregate({ where: { userId, month }, _sum: { amount: true } }),
    prisma.transaction.aggregate({ where: { userId, type: 'expense', date: { gte: start, lte: end } }, _sum: { amount: true } }),
    prisma.transaction.aggregate({ where: { userId, type: 'savings', date: { gte: start, lte: end } }, _sum: { amount: true } }),
    prisma.loan.findMany({ where: { userId, status: 'active' } }),
    prisma.goal.findMany({ where: { userId, status: 'active' } }),
    prisma.budget.findMany({ where: { userId, month } }),
  ]);

  const income = Number(incAgg._sum.amount ?? 0);
  const expenses = Number(expAgg._sum.amount ?? 0);
  const savings = Number(savAgg._sum.amount ?? 0);

  return JSON.stringify({
    currentMonth: month,
    monthlyIncome: income,
    totalExpenses: expenses,
    currentSavings: savings,
    remainingBalance: income - expenses - savings,
    activeLoans: activeLoans.map((l) => ({
      name: l.name,
      principalAmount: Number(l.principalAmount),
      amountUsed: Number(l.amountUsed),
      interestRate: Number(l.interestRate) * 100,
      tenureMonths: l.tenureMonths,
      status: l.status,
    })),
    activeGoals: goals.map((g) => ({
      name: g.name,
      category: g.category,
      targetAmount: Number(g.targetAmount),
      currentAmount: Number(g.currentAmount),
      monthlyContribution: Number(g.monthlyContribution),
      deadline: g.deadline.toISOString().split('T')[0],
    })),
    budgetCount: budgets.length,
  });
}

// ── Rule-based fallback AI response ──────────────────────────────────────────
function buildRuleBasedResponse(message: string, context: string): {
  message: string;
  intent: string;
  disclaimer?: string;
} {
  const lower = message.toLowerCase();
  const ctx = JSON.parse(context);

  if (lower.includes('afford') || lower.includes('can i buy') || lower.includes('purchase')) {
    const disposable = Math.max(0, ctx.remainingBalance - ctx.activeLoans.reduce((s: number, l: { interestRate: number; principalAmount: number; tenureMonths: number }) => {
      const r = l.interestRate / 100 / 12;
      const n = l.tenureMonths;
      return s + (r > 0 ? (l.principalAmount * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1) : l.principalAmount / n);
    }, 0));
    return {
      message: `Based on your current financials: you have ₹${ctx.remainingBalance.toLocaleString('en-IN')} remaining after expenses. After accounting for loan EMIs, your estimated disposable amount is approximately ₹${Math.round(disposable).toLocaleString('en-IN')}. Use the **Affordability Checker** for a precise analysis of any specific purchase.`,
      intent: 'affordability_query',
      disclaimer: 'This estimate is based on your verified FinWise data.',
    };
  }

  if (lower.includes('loan') && (lower.includes('emi') || lower.includes('repayment') || lower.includes('interest'))) {
    if (ctx.activeLoans.length === 0) {
      return { message: 'You have no active loans recorded in FinWise.', intent: 'loan_emi_query' };
    }
    const loan = ctx.activeLoans[0];
    const r = (loan.interestRate / 100) / 12;
    const n = loan.tenureMonths;
    const emi = r > 0 ? Math.round((loan.principalAmount * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1)) : Math.round(loan.principalAmount / n);
    return {
      message: `Your ${loan.name}: ₹${loan.principalAmount.toLocaleString('en-IN')} at ${loan.interestRate}% per annum over ${Math.round(n / 12)} years. Your calculated monthly EMI is ₹${emi.toLocaleString('en-IN')}.`,
      intent: 'loan_emi_query',
      disclaimer: 'EMI calculated by the FinWise backend using your actual loan parameters.',
    };
  }

  if (lower.includes('save') || lower.includes('saving') || lower.includes('savings')) {
    const savingsRate = ctx.monthlyIncome > 0
      ? Math.round((ctx.currentSavings / ctx.monthlyIncome) * 100)
      : 0;
    return {
      message: `This month you have saved ₹${ctx.currentSavings.toLocaleString('en-IN')} — a savings rate of ${savingsRate}% of your income. ${savingsRate >= 20 ? 'Great job!' : 'The recommended target is 20% of income.'}`,
      intent: 'savings_query',
    };
  }

  if (lower.includes('budget')) {
    return {
      message: `You have ${ctx.budgetCount} budget categories set for this month. Your total income is ₹${ctx.monthlyIncome.toLocaleString('en-IN')} and you have spent ₹${ctx.totalExpenses.toLocaleString('en-IN')} so far. Visit the Budget page for a category breakdown.`,
      intent: 'budget_query',
    };
  }

  if (lower.includes('goal') || lower.includes('target')) {
    if (ctx.activeGoals.length === 0) {
      return { message: 'You have no active savings goals. Visit the Savings Goals page to create one!', intent: 'goal_query' };
    }
    const goalSummary = ctx.activeGoals.map((g: { name: string; currentAmount: number; targetAmount: number }) =>
      `${g.name}: ₹${g.currentAmount.toLocaleString('en-IN')} / ₹${g.targetAmount.toLocaleString('en-IN')} (${Math.round((g.currentAmount / g.targetAmount) * 100)}%)`
    ).join('; ');
    return { message: `Your active savings goals: ${goalSummary}.`, intent: 'goal_query' };
  }

  if (lower.includes('expense') || lower.includes('spend')) {
    return {
      message: `This month you have spent ₹${ctx.totalExpenses.toLocaleString('en-IN')} out of ₹${ctx.monthlyIncome.toLocaleString('en-IN')} income — leaving ₹${(ctx.monthlyIncome - ctx.totalExpenses).toLocaleString('en-IN')} remaining. Check the Analytics page for a category breakdown.`,
      intent: 'expense_query',
    };
  }

  return {
    message: `I can help you with your FinWise finances. Try asking about your spending, loan EMI, savings goals, budget status, or affordability of a purchase. All responses use your verified financial data.`,
    intent: 'general',
    disclaimer: 'FinWise AI uses your verified data to answer questions.',
  };
}

// ── POST /api/v1/ai/chat ──────────────────────────────────────────────────────
router.post('/chat', validate(chatSchema), async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const { message, conversationId, context: requestContext } = req.body as z.infer<typeof chatSchema>;

    // Get or create conversation
    let convId = conversationId;
    if (!convId) {
      const conv = await prisma.conversation.create({
        data: { userId, title: message.slice(0, 60) },
      });
      convId = conv.id;
    } else {
      // Verify ownership
      const conv = await prisma.conversation.findUnique({ where: { id: convId } });
      if (!conv || conv.userId !== userId) {
        res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Conversation not found' } });
        return;
      }
    }

    // Save user message
    await prisma.chatMessage.create({
      data: { conversationId: convId, role: 'user', content: message },
    });

    // Get financial context for AI
    const financialContext = await getUserFinancialContext(userId);

    let aiResponse: { message: string; intent: string; disclaimer?: string };

    // Try OpenAI if configured, fallback to rule-based
    if (env.OPENAI_API_KEY) {
      try {
        // Dynamic import to avoid hard dependency when key not set
        const { default: axios } = await import('axios');
        const systemPrompt = `You are FinWise AI, a financial copilot for students in India. 
You ONLY answer questions about the user's personal finances using the verified data provided.
Never fabricate financial figures — always use the JSON context provided.
Be concise, factual, and use Indian Rupee formatting.
User's current financial data: ${financialContext}
Page context: ${requestContext?.page ?? 'general'}`;

        const openAiRes = await axios.post(
          'https://api.openai.com/v1/chat/completions',
          {
            model: 'gpt-4o-mini',
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: message },
            ],
            max_tokens: 400,
            temperature: 0.3,
          },
          {
            headers: {
              Authorization: `Bearer ${env.OPENAI_API_KEY}`,
              'Content-Type': 'application/json',
            },
            timeout: 15000,
          }
        );

        const content = openAiRes.data.choices?.[0]?.message?.content ?? '';
        aiResponse = { message: content, intent: 'openai', disclaimer: 'Response generated using verified FinWise data.' };
      } catch (openAiErr) {
        logger.warn({ err: openAiErr }, 'OpenAI call failed, using rule-based fallback');
        aiResponse = buildRuleBasedResponse(message, financialContext);
      }
    } else {
      aiResponse = buildRuleBasedResponse(message, financialContext);
    }

    // Save assistant message
    const assistantMsg = await prisma.chatMessage.create({
      data: {
        conversationId: convId,
        role: 'assistant',
        content: aiResponse.message,
        disclaimer: aiResponse.disclaimer ?? null,
      },
    });

    // Update conversation timestamp
    await prisma.conversation.update({
      where: { id: convId },
      data: { updatedAt: new Date() },
    });

    res.json({
      success: true,
      data: {
        conversationId: convId,
        message: assistantMsg.content,
        intent: aiResponse.intent,
        disclaimer: aiResponse.disclaimer,
        messageId: assistantMsg.id,
        timestamp: assistantMsg.createdAt.toISOString(),
      },
    });
  } catch (err) {
    next(err);
  }
});

// ── GET /api/v1/ai/conversations ──────────────────────────────────────────────
router.get('/conversations', async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const conversations = await prisma.conversation.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
      take: 20,
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
          select: { id: true, role: true, content: true, createdAt: true, disclaimer: true },
        },
      },
    });

    const result = conversations.map((c) => ({
      id: c.id,
      title: c.title,
      createdAt: c.createdAt.toISOString(),
      updatedAt: c.updatedAt.toISOString(),
      messages: c.messages.map((m) => ({
        id: m.id,
        role: m.role,
        content: m.content,
        timestamp: m.createdAt.toISOString(),
        disclaimer: m.disclaimer,
      })),
    }));

    res.json({ success: true, data: { items: result } });
  } catch (err) {
    next(err);
  }
});

// ── DELETE /api/v1/ai/conversations/:id ───────────────────────────────────────
router.delete('/conversations/:id', async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const conv = await prisma.conversation.findUnique({ where: { id: req.params.id } });
    // IDOR check
    if (!conv || conv.userId !== userId) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Conversation not found' } });
      return;
    }
    await prisma.conversation.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

export default router;

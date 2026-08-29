// ── Affordability Routes ──────────────────────────────────────────────────────
// Backend performs all calculations — frontend sends input, receives result.
import { Router } from 'express';
import { z } from 'zod';
import prisma from '../config/prisma';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/auth';

const router = Router();
router.use(authenticate);

const checkSchema = z.object({
  itemName: z.string().min(1).max(255).trim(),
  itemPrice: z.number().positive().max(100_000_000),
  category: z.string().min(1).max(100).trim(),
  isRecurring: z.boolean(),
});

// ── POST /api/v1/affordability/check ──────────────────────────────────────────
router.post('/check', validate(checkSchema), async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const data = req.body as z.infer<typeof checkSchema>;

    const now = new Date();
    const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

    // Gather real financial data server-side
    const [incAgg, expAgg, savAgg, activeLoans, goals] = await Promise.all([
      prisma.incomeSource.aggregate({ where: { userId, month }, _sum: { amount: true } }),
      prisma.transaction.aggregate({ where: { userId, type: 'expense', date: { gte: start, lte: end } }, _sum: { amount: true } }),
      prisma.transaction.aggregate({ where: { userId, type: 'savings', date: { gte: start, lte: end } }, _sum: { amount: true } }),
      prisma.loan.findMany({ where: { userId, status: 'active' }, select: { principalAmount: true, interestRate: true, tenureMonths: true } }),
      prisma.goal.findMany({ where: { userId, status: 'active' }, select: { monthlyContribution: true } }),
    ]);

    const monthlyIncome = Number(incAgg._sum.amount ?? 0);
    const totalExpenses = Number(expAgg._sum.amount ?? 0);
    const savings = Number(savAgg._sum.amount ?? 0);
    const availableBalance = monthlyIncome - totalExpenses - savings;

    // Compute upcoming EMI obligations
    let upcomingObligations = 0;
    for (const loan of activeLoans) {
      const p = Number(loan.principalAmount);
      const r = Number(loan.interestRate) / 12;
      const n = loan.tenureMonths;
      const emi = r > 0 ? (p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1) : p / n;
      upcomingObligations += emi;
    }

    const savingsGoalContribution = goals.reduce((s, g) => s + Number(g.monthlyContribution), 0);

    // Expected monthly expenses = past trend (use current month as proxy)
    const expectedMonthlyExpenses = totalExpenses;

    const estimatedDisposableAmount = Math.max(
      0,
      availableBalance - upcomingObligations - savingsGoalContribution
    );

    const ratio = estimatedDisposableAmount > 0 ? data.itemPrice / estimatedDisposableAmount : Infinity;
    let recommendation: 'comfortable' | 'proceed_with_caution' | 'not_recommended';
    if (ratio <= 0.5) recommendation = 'comfortable';
    else if (ratio <= 1.5) recommendation = 'proceed_with_caution';
    else recommendation = 'not_recommended';

    const aiExplanation =
      recommendation === 'comfortable'
        ? `This purchase of ₹${data.itemPrice.toLocaleString('en-IN')} represents ${Math.round(ratio * 100)}% of your estimated disposable income — comfortably within your budget.`
        : recommendation === 'proceed_with_caution'
        ? `This purchase would consume ${Math.round(ratio * 100)}% of your estimated disposable income. Proceed with caution given your current financial obligations.`
        : `This purchase exceeds your estimated disposable income${estimatedDisposableAmount > 0 ? ` by ${Math.round((ratio - 1) * 100)}%` : ''}. Not recommended given your current obligations.`;

    const resultJson = {
      recommendation,
      itemPrice: data.itemPrice,
      availableBalance,
      expectedMonthlyExpenses,
      upcomingObligations: Math.round(upcomingObligations),
      savingsGoalContribution,
      estimatedDisposableAmount: Math.round(estimatedDisposableAmount),
      aiExplanation,
    };

    // Persist for history
    const record = await prisma.affordabilityCheck.create({
      data: {
        userId,
        itemName: data.itemName,
        itemPrice: data.itemPrice,
        category: data.category,
        isRecurring: data.isRecurring,
        recommendation,
        resultJson,
      },
    });

    res.json({ success: true, data: { id: record.id, ...resultJson } });
  } catch (err) {
    next(err);
  }
});

// ── GET /api/v1/affordability/history ────────────────────────────────────────
router.get('/history', async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const records = await prisma.affordabilityCheck.findMany({
      where: { userId },
      orderBy: { checkedAt: 'desc' },
      take: 20,
      select: {
        id: true,
        itemName: true,
        itemPrice: true,
        category: true,
        isRecurring: true,
        recommendation: true,
        checkedAt: true,
        resultJson: true,
      },
    });

    const items = records.map((r) => ({
      id: r.id,
      itemName: r.itemName,
      itemPrice: Number(r.itemPrice),
      category: r.category,
      isRecurring: r.isRecurring,
      date: r.checkedAt.toISOString().split('T')[0],
      recommendation: r.recommendation,
      result: r.resultJson,
    }));

    res.json({ success: true, data: { items } });
  } catch (err) {
    next(err);
  }
});

// ── GET /api/v1/affordability/history/:id ────────────────────────────────────
router.get('/history/:id', async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const record = await prisma.affordabilityCheck.findUnique({ where: { id: req.params.id } });
    // IDOR protection: verify ownership before returning
    if (!record || record.userId !== userId) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Record not found' } });
      return;
    }
    res.json({
      success: true,
      data: {
        id: record.id,
        itemName: record.itemName,
        itemPrice: Number(record.itemPrice),
        category: record.category,
        isRecurring: record.isRecurring,
        date: record.checkedAt.toISOString().split('T')[0],
        recommendation: record.recommendation,
        result: record.resultJson,
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;

// ── Analytics Routes ──────────────────────────────────────────────────────────
// All analytics are derived server-side from verified transaction data.
import { Router } from 'express';
import { z } from 'zod';
import prisma from '../config/prisma';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/auth';
import type { TransactionCategory } from '@prisma/client';

const router = Router();
router.use(authenticate);

const CATEGORY_ORDER: TransactionCategory[] = [
  'education','food','accommodation','transportation','shopping','entertainment','healthcare','utilities','personal','other',
];

// Get start/end of a YYYY-MM string
function monthRange(month: string) {
  const [y, m] = month.split('-').map(Number);
  return { start: new Date(y, m - 1, 1), end: new Date(y, m, 0, 23, 59, 59) };
}

// ── GET /api/v1/analytics/summary ────────────────────────────────────────────
router.get('/summary', async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const now = new Date();
    const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const prevDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const prevMonth = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}`;

    const getMonthStats = async (month: string) => {
      const { start, end } = monthRange(month);
      const [sources, txAgg] = await Promise.all([
        prisma.incomeSource.aggregate({ where: { userId, month }, _sum: { amount: true } }),
        prisma.transaction.aggregate({
          where: { userId, type: 'expense', date: { gte: start, lte: end } },
          _sum: { amount: true },
        }),
      ]);
      return {
        income: Number(sources._sum.amount ?? 0),
        expenses: Number(txAgg._sum.amount ?? 0),
      };
    };

    const [curr, prev] = await Promise.all([getMonthStats(thisMonth), getMonthStats(prevMonth)]);
    const pctChange = (a: number, b: number) => b === 0 ? 0 : Math.round(((a - b) / b) * 1000) / 10;

    res.json({
      success: true,
      data: {
        currentMonthIncome: curr.income,
        previousMonthIncome: prev.income,
        incomeChange: pctChange(curr.income, prev.income),
        currentMonthExpenses: curr.expenses,
        previousMonthExpenses: prev.expenses,
        expensesChange: pctChange(curr.expenses, prev.expenses),
      },
    });
  } catch (err) {
    next(err);
  }
});

// ── GET /api/v1/analytics/category-breakdown ─────────────────────────────────
const monthQuerySchema = z.object({ month: z.string().regex(/^\d{4}-\d{2}$/).optional() });

router.get('/category-breakdown', validate(monthQuerySchema, 'query'), async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const now = new Date();
    const month = (req.query.month as string) ?? `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const prevDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const prevMonth = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}`;

    const { start: s1, end: e1 } = monthRange(month);
    const { start: s2, end: e2 } = monthRange(prevMonth);

    const [curr, prev] = await Promise.all([
      prisma.transaction.groupBy({
        by: ['category'],
        where: { userId, type: 'expense', date: { gte: s1, lte: e1 } },
        _sum: { amount: true },
      }),
      prisma.transaction.groupBy({
        by: ['category'],
        where: { userId, type: 'expense', date: { gte: s2, lte: e2 } },
        _sum: { amount: true },
      }),
    ]);

    const prevMap = Object.fromEntries(prev.map((r) => [r.category, Number(r._sum.amount ?? 0)]));
    const total = curr.reduce((s, r) => s + Number(r._sum.amount ?? 0), 0);

    const breakdown = CATEGORY_ORDER.map((cat) => {
      const entry = curr.find((r) => r.category === cat);
      const amount = entry ? Number(entry._sum.amount ?? 0) : 0;
      return {
        category: cat,
        amount,
        percentage: total > 0 ? Math.round((amount / total) * 1000) / 10 : 0,
        previousAmount: prevMap[cat] ?? 0,
      };
    }).filter((b) => b.amount > 0);

    res.json({ success: true, data: { items: breakdown } });
  } catch (err) {
    next(err);
  }
});

// ── GET /api/v1/analytics/monthly-trend ──────────────────────────────────────
const trendQuerySchema = z.object({ months: z.coerce.number().int().min(1).max(12).default(6) });

router.get('/monthly-trend', validate(trendQuerySchema, 'query'), async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const months = Number(req.query.months ?? 6);

    const points = await Promise.all(
      Array.from({ length: months }, async (_, i) => {
        const d = new Date();
        d.setMonth(d.getMonth() - (months - 1 - i));
        const monthStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        const { start, end } = monthRange(monthStr);

        const [incomeAgg, expenseAgg, savingsAgg] = await Promise.all([
          prisma.incomeSource.aggregate({ where: { userId, month: monthStr }, _sum: { amount: true } }),
          prisma.transaction.aggregate({ where: { userId, type: 'expense', date: { gte: start, lte: end } }, _sum: { amount: true } }),
          prisma.transaction.aggregate({ where: { userId, type: 'savings', date: { gte: start, lte: end } }, _sum: { amount: true } }),
        ]);

        const monthLabel = d.toLocaleString('default', { month: 'short' });
        return {
          month: monthLabel,
          income: Number(incomeAgg._sum.amount ?? 0),
          expenses: Number(expenseAgg._sum.amount ?? 0),
          savings: Number(savingsAgg._sum.amount ?? 0),
        };
      })
    );

    res.json({ success: true, data: { items: points } });
  } catch (err) {
    next(err);
  }
});

// ── GET /api/v1/analytics/insights ────────────────────────────────────────────
// Rule-based AI insights derived from real transaction data
router.get('/insights', async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const now = new Date();
    const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const prevDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const prevMonth = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}`;
    const { start: s1, end: e1 } = monthRange(thisMonth);
    const { start: s2, end: e2 } = monthRange(prevMonth);

    const [curr, prev, incCurr, incPrev] = await Promise.all([
      prisma.transaction.groupBy({ by: ['category'], where: { userId, type: 'expense', date: { gte: s1, lte: e1 } }, _sum: { amount: true } }),
      prisma.transaction.groupBy({ by: ['category'], where: { userId, type: 'expense', date: { gte: s2, lte: e2 } }, _sum: { amount: true } }),
      prisma.incomeSource.aggregate({ where: { userId, month: thisMonth }, _sum: { amount: true } }),
      prisma.incomeSource.aggregate({ where: { userId, month: prevMonth }, _sum: { amount: true } }),
    ]);

    const prevMap = Object.fromEntries(prev.map((r) => [r.category, Number(r._sum.amount ?? 0)]));
    const totalCurrExpenses = curr.reduce((s, r) => s + Number(r._sum.amount ?? 0), 0);
    const totalCurrIncome = Number(incCurr._sum.amount ?? 0);
    const totalPrevIncome = Number(incPrev._sum.amount ?? 0);
    const savingsRate = totalCurrIncome > 0 ? Math.round(((totalCurrIncome - totalCurrExpenses) / totalCurrIncome) * 100) : 0;

    const insights: { id: string; type: string; title: string; message: string; generatedAt: string }[] = [];
    const ts = new Date().toISOString();

    // Detect spending spikes
    for (const row of curr) {
      const amount = Number(row._sum.amount ?? 0);
      const prev2 = prevMap[row.category] ?? 0;
      if (prev2 > 0 && amount / prev2 > 1.3) {
        const pct = Math.round(((amount - prev2) / prev2) * 100);
        insights.push({
          id: `spike_${row.category}`,
          type: 'warning',
          title: `${row.category.charAt(0).toUpperCase() + row.category.slice(1)} Spike Detected`,
          message: `Your ${row.category} expenses increased by ${pct}% compared to last month.`,
          generatedAt: ts,
        });
      }
    }

    // Savings rate insight
    if (savingsRate >= 20) {
      insights.push({
        id: 'savings_rate_good',
        type: 'saving_insight',
        title: 'Good Savings Rate',
        message: `Your savings rate is ${savingsRate}% this month — above the recommended 20%. Keep it up!`,
        generatedAt: ts,
      });
    } else if (savingsRate >= 0 && totalCurrIncome > 0) {
      insights.push({
        id: 'savings_rate_low',
        type: 'recommendation',
        title: 'Savings Rate Below Target',
        message: `Your savings rate is ${savingsRate}% this month. Consider reducing discretionary expenses to reach 20%.`,
        generatedAt: ts,
      });
    }

    // Income change
    if (totalPrevIncome > 0 && totalCurrIncome > totalPrevIncome) {
      const pct = Math.round(((totalCurrIncome - totalPrevIncome) / totalPrevIncome) * 100);
      insights.push({
        id: 'income_increase',
        type: 'spending_insight',
        title: 'Income Increased',
        message: `Your income is up ${pct}% this month compared to last month.`,
        generatedAt: ts,
      });
    }

    res.json({ success: true, data: { items: insights.slice(0, 5) } });
  } catch (err) {
    next(err);
  }
});

export default router;

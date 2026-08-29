// ── Reports Routes ────────────────────────────────────────────────────────────
// Aggregated monthly reports for the Reports page.
import { Router } from 'express';
import { z } from 'zod';
import prisma from '../config/prisma';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/auth';

const router = Router();
router.use(authenticate);

const querySchema = z.object({
  month: z.string().regex(/^\d{4}-\d{2}$/).optional(),
});

// ── GET /api/v1/reports/monthly ───────────────────────────────────────────────
router.get('/monthly', validate(querySchema, 'query'), async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const now = new Date();
    const month = (req.query.month as string) ?? `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const [y, m] = month.split('-').map(Number);
    const start = new Date(y, m - 1, 1);
    const end = new Date(y, m, 0, 23, 59, 59);

    const [incAgg, txByType, txByCategory, savAgg, sources] = await Promise.all([
      prisma.incomeSource.aggregate({ where: { userId, month }, _sum: { amount: true } }),
      prisma.transaction.groupBy({
        by: ['type'],
        where: { userId, date: { gte: start, lte: end } },
        _sum: { amount: true },
        _count: true,
      }),
      prisma.transaction.groupBy({
        by: ['category'],
        where: { userId, type: 'expense', date: { gte: start, lte: end } },
        _sum: { amount: true },
        _count: true,
      }),
      prisma.transaction.aggregate({ where: { userId, type: 'savings', date: { gte: start, lte: end } }, _sum: { amount: true } }),
      prisma.incomeSource.findMany({ where: { userId, month }, orderBy: { amount: 'desc' } }),
    ]);

    const totalIncome = Number(incAgg._sum.amount ?? 0);
    const totalExpenses = Number(txByType.find((r) => r.type === 'expense')?._sum.amount ?? 0);
    const totalSavings = Number(savAgg._sum.amount ?? 0);

    res.json({
      success: true,
      data: {
        month,
        totalIncome,
        totalExpenses,
        totalSavings,
        netBalance: totalIncome - totalExpenses - totalSavings,
        savingsRate: totalIncome > 0 ? Math.round((totalSavings / totalIncome) * 100) : 0,
        incomeBySource: sources.map((s) => ({ label: s.label, type: s.type, amount: Number(s.amount) })),
        expensesByCategory: txByCategory.map((r) => ({
          category: r.category,
          amount: Number(r._sum.amount ?? 0),
          count: r._count,
          percentage: totalExpenses > 0
            ? Math.round((Number(r._sum.amount ?? 0) / totalExpenses) * 1000) / 10
            : 0,
        })).sort((a, b) => b.amount - a.amount),
        transactionSummary: txByType.map((r) => ({
          type: r.type,
          total: Number(r._sum.amount ?? 0),
          count: r._count,
        })),
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;

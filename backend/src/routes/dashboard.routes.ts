// ── Dashboard Routes ──────────────────────────────────────────────────────────
import { Router } from 'express';
import prisma from '../config/prisma';
import { authenticate } from '../middleware/auth';

const router = Router();
router.use(authenticate);

// ── GET /api/v1/dashboard/summary ────────────────────────────────────────────
router.get('/summary', async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const now = new Date();
    const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

    const [user, incomeAgg, expenseAgg, savingsAgg, activeLoans, goals] = await Promise.all([
      prisma.user.findUnique({ where: { id: userId }, select: { name: true } }),
      prisma.incomeSource.aggregate({ where: { userId, month }, _sum: { amount: true } }),
      prisma.transaction.aggregate({ where: { userId, type: 'expense', date: { gte: start, lte: end } }, _sum: { amount: true } }),
      prisma.transaction.aggregate({ where: { userId, type: 'savings', date: { gte: start, lte: end } }, _sum: { amount: true } }),
      prisma.loan.count({ where: { userId, status: 'active' } }),
      prisma.goal.findMany({ where: { userId, status: 'active' } }),
    ]);

    const monthlyIncome = Number(incomeAgg._sum.amount ?? 0);
    const totalExpenses = Number(expenseAgg._sum.amount ?? 0);
    const currentSavings = Number(savingsAgg._sum.amount ?? 0);
    const remainingBalance = monthlyIncome - totalExpenses;

    // Goal progress: average across active goals
    const goalProgress =
      goals.length === 0
        ? 0
        : Math.round(
            goals.reduce((sum, g) => {
              const target = Number(g.targetAmount);
              const current = Number(g.currentAmount);
              return sum + (target > 0 ? Math.min((current / target) * 100, 100) : 0);
            }, 0) / goals.length
          );

    // Simple financial health score (0-100)
    const savingsRate = monthlyIncome > 0 ? (currentSavings / monthlyIncome) * 100 : 0;
    const financialHealthScore = Math.min(
      100,
      Math.round(
        (savingsRate >= 20 ? 30 : savingsRate * 1.5) +
          (goalProgress * 0.3) +
          (activeLoans === 0 ? 20 : Math.max(0, 20 - activeLoans * 5)) +
          (remainingBalance >= 0 ? 20 : 0)
      )
    );

    res.json({
      success: true,
      data: {
        monthlyIncome,
        totalExpenses,
        remainingBalance,
        currentSavings,
        activeLoans,
        savingsGoalProgress: goalProgress,
        financialHealthScore,
        userName: user?.name ?? '',
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;

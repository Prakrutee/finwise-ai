// ── Financial Health Routes ───────────────────────────────────────────────────
// Score is computed server-side from verified transaction, goal, and loan data.
import { Router } from 'express';
import prisma from '../config/prisma';
import { authenticate } from '../middleware/auth';

const router = Router();
router.use(authenticate);

function clamp(v: number, min: number, max: number) {
  return Math.min(Math.max(v, min), max);
}

// ── GET /api/v1/financial-health ──────────────────────────────────────────────
router.get('/', async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const now = new Date();
    const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const prevDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const prevMonth = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}`;

    const monthRange = (m: string) => {
      const [y, mo] = m.split('-').map(Number);
      return { start: new Date(y, mo - 1, 1), end: new Date(y, mo, 0, 23, 59, 59) };
    };

    const { start: s1, end: e1 } = monthRange(thisMonth);
    const { start: s2, end: e2 } = monthRange(prevMonth);

    const [
      incCurr, incPrev,
      expCurr, savCurr,
      goals, activeLoans,
      budgets, txCurr,
    ] = await Promise.all([
      prisma.incomeSource.aggregate({ where: { userId, month: thisMonth }, _sum: { amount: true } }),
      prisma.incomeSource.aggregate({ where: { userId, month: prevMonth }, _sum: { amount: true } }),
      prisma.transaction.aggregate({ where: { userId, type: 'expense', date: { gte: s1, lte: e1 } }, _sum: { amount: true } }),
      prisma.transaction.aggregate({ where: { userId, type: 'savings', date: { gte: s1, lte: e1 } }, _sum: { amount: true } }),
      prisma.goal.findMany({ where: { userId, status: { in: ['active', 'completed'] } } }),
      prisma.loan.findMany({ where: { userId, status: 'active' }, select: { principalAmount: true, interestRate: true, tenureMonths: true } }),
      prisma.budget.findMany({ where: { userId, month: thisMonth } }),
      prisma.transaction.groupBy({
        by: ['category'],
        where: { userId, type: 'expense', date: { gte: s1, lte: e1 } },
        _sum: { amount: true },
      }),
    ]);

    const monthlyIncome = Number(incCurr._sum.amount ?? 0);
    const prevIncome = Number(incPrev._sum.amount ?? 0);
    const totalExpenses = Number(expCurr._sum.amount ?? 0);
    const currentSavings = Number(savCurr._sum.amount ?? 0);

    // ── Metric 1: Savings Rate (weight 0.25) ──────────────────────────────────
    const savingsRate = monthlyIncome > 0 ? (currentSavings / monthlyIncome) * 100 : 0;
    const savingsRateScore = clamp(Math.round(savingsRate * 5), 0, 100); // 20% rate → 100

    // ── Metric 2: Budget Adherence (weight 0.2) ───────────────────────────────
    const spentMap = Object.fromEntries(txCurr.map((r) => [r.category, Number(r._sum.amount ?? 0)]));
    let budgetScore = 100;
    if (budgets.length > 0) {
      const adherences = budgets.map((b) => {
        const spent = spentMap[b.category] ?? 0;
        const budget = Number(b.budgetAmount);
        return budget > 0 ? clamp(1 - (spent - budget) / budget, 0, 1) : 1;
      });
      budgetScore = Math.round((adherences.reduce((s, v) => s + v, 0) / adherences.length) * 100);
    }

    // ── Metric 3: Spending Stability (weight 0.15) ────────────────────────────
    const prevExpenses = Number(
      (await prisma.transaction.aggregate({ where: { userId, type: 'expense', date: { gte: s2, lte: e2 } }, _sum: { amount: true } }))._sum.amount ?? 0
    );
    const stabilityRatio = prevExpenses > 0 ? Math.abs(totalExpenses - prevExpenses) / prevExpenses : 0;
    const stabilityScore = clamp(Math.round((1 - stabilityRatio) * 100), 0, 100);

    // ── Metric 4: Debt Burden (weight 0.2) ────────────────────────────────────
    let totalEMI = 0;
    for (const loan of activeLoans) {
      const p = Number(loan.principalAmount);
      const r = Number(loan.interestRate) / 12;
      const n = loan.tenureMonths;
      const emi = r > 0 ? (p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1) : p / n;
      totalEMI += emi;
    }
    const debtRatio = monthlyIncome > 0 ? totalEMI / monthlyIncome : 0;
    const debtScore = clamp(Math.round((1 - debtRatio) * 100), 0, 100);

    // ── Metric 5: Goal Progress (weight 0.1) ──────────────────────────────────
    const goalPct =
      goals.length === 0
        ? 100
        : goals.reduce((s, g) => {
            const t = Number(g.targetAmount);
            const c = Number(g.currentAmount);
            return s + (t > 0 ? Math.min((c / t) * 100, 100) : 100);
          }, 0) / goals.length;

    // ── Metric 6: Emergency Reserve (weight 0.1) ──────────────────────────────
    const emergencyGoal = goals.find((g) => g.category === 'emergency_fund');
    const emergencyScore = emergencyGoal
      ? clamp(
          Math.round(
            (Number(emergencyGoal.currentAmount) / Math.max(Number(emergencyGoal.targetAmount), 1)) * 100
          ),
          0,
          100
        )
      : 50; // neutral if no emergency goal

    // ── Weighted overall score ─────────────────────────────────────────────────
    const overallScore = Math.round(
      savingsRateScore * 0.25 +
        budgetScore * 0.2 +
        stabilityScore * 0.15 +
        debtScore * 0.2 +
        goalPct * 0.1 +
        emergencyScore * 0.1
    );

    // Previous month score (simplified: based on prev income/expense ratio)
    const prevSavingsRate = prevIncome > 0 ? Math.max(0, (prevIncome - prevExpenses) / prevIncome) * 100 : 0;
    const previousScore = Math.round(clamp(prevSavingsRate * 2 + 40, 0, 100));

    const aiExplanation =
      `Your financial health score is ${overallScore}/100. ` +
      (savingsRateScore >= 80
        ? 'Your savings rate is excellent. '
        : savingsRateScore >= 50
        ? 'Your savings rate is moderate — aim for 20% of income. '
        : 'Your savings rate needs improvement — try to save more each month. ') +
      (debtScore < 70
        ? 'Your debt burden is impacting your score — consider reducing loan dependence. '
        : 'Debt burden is manageable. ') +
      (budgetScore >= 80 ? 'Budget adherence is good.' : 'Review your budget — some categories are over limit.');

    res.json({
      success: true,
      data: {
        overallScore,
        previousScore,
        scoreChange: overallScore - previousScore,
        metrics: {
          savingsRate: {
            label: 'Savings Rate', score: savingsRateScore, weight: 0.25,
            description: `You are saving ${Math.round(savingsRate)}% of your monthly income.`,
          },
          budgetAdherence: {
            label: 'Budget Adherence', score: budgetScore, weight: 0.2,
            description: budgets.length > 0
              ? `Budget adherence across all tracked categories.`
              : 'No budgets set for this month.',
          },
          spendingStability: {
            label: 'Spending Stability', score: stabilityScore, weight: 0.15,
            description: `Your spending patterns are ${stabilityScore >= 70 ? 'stable' : 'variable'} month-over-month.`,
          },
          debtBurden: {
            label: 'Debt Burden', score: debtScore, weight: 0.2,
            description:
              monthlyIncome > 0
                ? `Your EMI-to-income ratio is ${Math.round(debtRatio * 100)}%.`
                : 'No income data for this month.',
          },
          goalProgress: {
            label: 'Goal Progress', score: Math.round(goalPct), weight: 0.1,
            description: goals.length > 0
              ? `Average progress across ${goals.length} active goal(s).`
              : 'No savings goals set.',
          },
          emergencyReserve: {
            label: 'Emergency Reserve', score: emergencyScore, weight: 0.1,
            description: emergencyGoal
              ? `Emergency fund is ${Math.round((Number(emergencyGoal.currentAmount) / Number(emergencyGoal.targetAmount)) * 100)}% funded.`
              : 'Consider setting up an emergency fund goal.',
          },
        },
        aiExplanation,
        generatedAt: new Date().toISOString(),
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;

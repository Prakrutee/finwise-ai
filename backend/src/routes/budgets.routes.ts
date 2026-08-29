// ── Budget Routes ─────────────────────────────────────────────────────────────
import { Router } from 'express';
import { z } from 'zod';
import prisma from '../config/prisma';
import { Errors } from '../errors/AppError';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/auth';
import { auditLog } from '../utils/audit';
import type { TransactionCategory } from '@prisma/client';
import type { Prisma } from '@prisma/client';

const router = Router();
router.use(authenticate);

const CATEGORIES = ['education','food','shopping','healthcare','transportation','accommodation','entertainment','utilities','personal','other'] as const;

const createSchema = z.object({
  category: z.enum(CATEGORIES),
  budgetAmount: z.number().positive().max(10_000_000),
  month: z.string().regex(/^\d{4}-\d{2}$/, 'Month must be YYYY-MM'),
});

const updateSchema = z.object({
  budgetAmount: z.number().positive().max(10_000_000).optional(),
});

const querySchema = z.object({
  month: z.string().regex(/^\d{4}-\d{2}$/).optional(),
});

/** Derive status from spent/budget ratio — authoritative on backend */
function deriveStatus(spent: number, budget: number): 'normal' | 'near_limit' | 'exceeded' {
  const ratio = spent / budget;
  if (ratio >= 1) return 'exceeded';
  if (ratio >= 0.8) return 'near_limit';
  return 'normal';
}

/** Calculate actual spent amount for a user+category+month from transactions */
async function getSpentAmount(userId: string, category: TransactionCategory, month: string): Promise<number> {
  const [year, mon] = month.split('-').map(Number);
  const start = new Date(year, mon - 1, 1);
  const end = new Date(year, mon, 0, 23, 59, 59);

  const result = await prisma.transaction.aggregate({
    where: {
      userId,
      category,
      type: 'expense',
      date: { gte: start, lte: end },
    },
    _sum: { amount: true },
  });
  return Number(result._sum.amount ?? 0);
}

// ── GET /api/v1/budgets ───────────────────────────────────────────────────────
router.get('/', validate(querySchema, 'query'), async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const month = (req.query.month as string) ?? new Date().toISOString().slice(0, 7);

    const budgets = await prisma.budget.findMany({
      where: { userId, month },
      orderBy: { category: 'asc' },
    });

    // Enrich with live spent amounts
    const enriched = await Promise.all(
      budgets.map(async (b) => {
        const spentAmount = await getSpentAmount(userId, b.category, month);
        return {
          id: b.id,
          category: b.category,
          budgetAmount: Number(b.budgetAmount),
          spentAmount,
          month: b.month,
          status: deriveStatus(spentAmount, Number(b.budgetAmount)),
        };
      })
    );

    res.json({ success: true, data: { items: enriched } });
  } catch (err) {
    next(err);
  }
});

// ── POST /api/v1/budgets ──────────────────────────────────────────────────────
router.post('/', validate(createSchema), async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const data = req.body as z.infer<typeof createSchema>;

    const budget = await prisma.budget.create({
      data: { userId, category: data.category, budgetAmount: data.budgetAmount, month: data.month },
    });

    const spentAmount = await getSpentAmount(userId, budget.category, budget.month);
    auditLog({ action: 'resource.create', userId, resource: 'budget', resourceId: budget.id, result: 'success' });
    res.status(201).json({
      success: true,
      data: {
        id: budget.id, category: budget.category,
        budgetAmount: Number(budget.budgetAmount), spentAmount,
        month: budget.month, status: deriveStatus(spentAmount, Number(budget.budgetAmount)),
      },
    });
  } catch (err) {
    next(err);
  }
});

// ── PATCH /api/v1/budgets/:id ─────────────────────────────────────────────────
router.patch('/:id', validate(updateSchema), async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const id = String(req.params.id);
    const data = req.body as z.infer<typeof updateSchema>;

    // Ownership check
    const existing = await prisma.budget.findUnique({ where: { id } });
    if (!existing || existing.userId !== userId) throw Errors.notFound('Budget not found');

    const updated: Prisma.BudgetUpdateInput = {};
    if (data.budgetAmount !== undefined) updated.budgetAmount = data.budgetAmount;

    const budget = await prisma.budget.update({ where: { id }, data: updated });
    const spentAmount = await getSpentAmount(userId, budget.category, budget.month);
    auditLog({ action: 'resource.update', userId, resource: 'budget', resourceId: id, result: 'success' });
    res.json({
      success: true,
      data: {
        id: budget.id, category: budget.category,
        budgetAmount: Number(budget.budgetAmount), spentAmount,
        month: budget.month, status: deriveStatus(spentAmount, Number(budget.budgetAmount)),
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;

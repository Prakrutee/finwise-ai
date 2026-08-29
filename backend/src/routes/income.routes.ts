// ── Income Routes ─────────────────────────────────────────────────────────────
import { Router } from 'express';
import { z } from 'zod';
import prisma from '../config/prisma';
import { Errors } from '../errors/AppError';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/auth';
import { auditLog } from '../utils/audit';

const router = Router();
router.use(authenticate);

const INCOME_TYPES = ['salary','stipend','allowance','freelance','part_time','scholarship','other'] as const;

const createSourceSchema = z.object({
  type: z.enum(INCOME_TYPES),
  label: z.string().min(1).max(255).trim(),
  amount: z.number().positive().max(100_000_000),
  month: z.string().regex(/^\d{4}-\d{2}$/, 'Month must be YYYY-MM'),
});

const querySchema = z.object({
  month: z.string().regex(/^\d{4}-\d{2}$/).optional(),
});

function toSourceResponse(s: {
  id: string; type: string; label: string; amount: unknown; month: string;
}) {
  return { id: s.id, type: s.type, label: s.label, amount: Number(s.amount), month: s.month };
}

// ── GET /api/v1/income/sources ────────────────────────────────────────────────
router.get('/sources', validate(querySchema, 'query'), async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const month = (req.query.month as string) ?? new Date().toISOString().slice(0, 7);
    const sources = await prisma.incomeSource.findMany({
      where: { userId, month },
      orderBy: { createdAt: 'asc' },
    });
    res.json({ success: true, data: { items: sources.map(toSourceResponse) } });
  } catch (err) {
    next(err);
  }
});

// ── POST /api/v1/income/sources ───────────────────────────────────────────────
router.post('/sources', validate(createSourceSchema), async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const data = req.body as z.infer<typeof createSourceSchema>;
    const src = await prisma.incomeSource.create({
      data: { userId, type: data.type, label: data.label, amount: data.amount, month: data.month },
    });
    auditLog({ action: 'resource.create', userId, resource: 'income_source', resourceId: src.id, result: 'success' });
    res.status(201).json({ success: true, data: toSourceResponse(src) });
  } catch (err) {
    next(err);
  }
});

// ── DELETE /api/v1/income/sources/:id ────────────────────────────────────────
router.delete('/sources/:id', async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const existing = await prisma.incomeSource.findUnique({ where: { id: req.params.id } });
    if (!existing || existing.userId !== userId) throw Errors.notFound('Income source not found');
    await prisma.incomeSource.delete({ where: { id: req.params.id } });
    res.json({ success: true, data: null });
  } catch (err) {
    next(err);
  }
});

// ── GET /api/v1/income/summary ────────────────────────────────────────────────
// Aggregates income, expenses, savings for a given month
router.get('/summary', validate(querySchema, 'query'), async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const month = (req.query.month as string) ?? new Date().toISOString().slice(0, 7);
    const [year, mon] = month.split('-').map(Number);
    const start = new Date(year, mon - 1, 1);
    const end = new Date(year, mon, 0, 23, 59, 59);

    const [sources, txAgg] = await Promise.all([
      prisma.incomeSource.findMany({ where: { userId, month }, orderBy: { createdAt: 'asc' } }),
      prisma.transaction.groupBy({
        by: ['type'],
        where: { userId, date: { gte: start, lte: end } },
        _sum: { amount: true },
      }),
    ]);

    const byType = Object.fromEntries(txAgg.map((r) => [r.type, Number(r._sum.amount ?? 0)]));
    const monthlyIncome = sources.reduce((s, src) => s + Number(src.amount), 0);
    const essentialExpenses = (byType['expense'] ?? 0);
    const savings = byType['savings'] ?? 0;
    const remaining = monthlyIncome - essentialExpenses - savings;

    res.json({
      success: true,
      data: {
        monthlyIncome,
        essentialExpenses,
        discretionaryExpenses: 0,   // could further split by category if needed
        savings,
        remaining,
        incomeSources: sources.map(toSourceResponse),
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;

// ── Transactions Service + Router ─────────────────────────────────────────────
// Ownership enforced at data layer. userId always from req.user, never the body.
import { Router } from 'express';
import { z } from 'zod';
import prisma from '../config/prisma';
import { Errors } from '../errors/AppError';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/auth';
import { auditLog } from '../utils/audit';
import type { Prisma } from '@prisma/client';

const router = Router();
router.use(authenticate);

// ── Schemas ───────────────────────────────────────────────────────────────────
const CATEGORIES = ['education','food','shopping','healthcare','transportation','accommodation','entertainment','utilities','personal','other'] as const;
const TYPES = ['income','expense','loan','scholarship','savings'] as const;
const PAYMENT_METHODS = ['upi','cash','card','bank_transfer','other'] as const;

const createSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
  description: z.string().min(1).max(255).trim(),
  category: z.enum(CATEGORIES),
  amount: z.number().positive().max(100_000_000),
  type: z.enum(TYPES),
  paymentMethod: z.enum(PAYMENT_METHODS),
  source: z.string().max(255).trim().optional(),
  loanId: z.string().uuid().optional(),
  scholarshipId: z.string().uuid().optional(),
  notes: z.string().max(1000).trim().optional(),
});

const querySchema = z.object({
  search: z.string().max(100).trim().optional(),
  category: z.enum(CATEGORIES).optional(),
  type: z.enum(TYPES).optional(),
  dateFrom: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  dateTo: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  loanId: z.string().uuid().optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(50),
});

// ── GET /api/v1/transactions ──────────────────────────────────────────────────
router.get('/', validate(querySchema, 'query'), async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const { search, category, type, dateFrom, dateTo, loanId, page, limit } =
      req.query as unknown as z.infer<typeof querySchema>;

    const where: Prisma.TransactionWhereInput = { userId };
    if (search) {
      where.OR = [
        { description: { contains: search, mode: 'insensitive' } },
        { category: { equals: category } },
      ];
    }
    if (category) where.category = category;
    if (type) where.type = type;
    if (dateFrom) where.date = { ...((where.date as object) ?? {}), gte: new Date(dateFrom) };
    if (dateTo) where.date = { ...((where.date as object) ?? {}), lte: new Date(dateTo + 'T23:59:59') };
    if (loanId) where.loanId = loanId;

    const [total, items] = await Promise.all([
      prisma.transaction.count({ where }),
      prisma.transaction.findMany({
        where,
        orderBy: { date: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          date: true,
          description: true,
          category: true,
          amount: true,
          type: true,
          paymentMethod: true,
          source: true,
          loanId: true,
          scholarshipId: true,
          notes: true,
        },
      }),
    ]);

    res.json({
      success: true,
      data: {
        items: items.map((t) => ({ ...t, amount: Number(t.amount), date: t.date.toISOString().split('T')[0] })),
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    next(err);
  }
});

// ── POST /api/v1/transactions ─────────────────────────────────────────────────
router.post('/', validate(createSchema), async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const data = req.body as z.infer<typeof createSchema>;

    // If loanId provided, verify ownership
    if (data.loanId) {
      const loan = await prisma.loan.findUnique({ where: { id: data.loanId } });
      if (!loan || loan.userId !== userId) throw Errors.forbidden('Loan not found or not yours');
    }
    if (data.scholarshipId) {
      const sc = await prisma.scholarship.findUnique({ where: { id: data.scholarshipId } });
      if (!sc) throw Errors.notFound('Scholarship not found');
    }

    const tx = await prisma.transaction.create({
      data: {
        userId,
        date: new Date(data.date),
        description: data.description,
        category: data.category,
        amount: data.amount,
        type: data.type,
        paymentMethod: data.paymentMethod,
        source: data.source,
        loanId: data.loanId ?? null,
        scholarshipId: data.scholarshipId ?? null,
        notes: data.notes ?? null,
      },
    });

    auditLog({ action: 'resource.create', userId, resource: 'transaction', resourceId: tx.id, result: 'success' });
    res.status(201).json({
      success: true,
      data: { ...tx, amount: Number(tx.amount), date: tx.date.toISOString().split('T')[0] },
    });
  } catch (err) {
    next(err);
  }
});

// ── DELETE /api/v1/transactions/:id ──────────────────────────────────────────
router.delete('/:id', async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const { id } = req.params;

    // Ownership check at DB level — IDOR prevention
    const tx = await prisma.transaction.findUnique({ where: { id } });
    if (!tx || tx.userId !== userId) throw Errors.notFound('Transaction not found');

    await prisma.transaction.delete({ where: { id } });
    auditLog({ action: 'resource.delete', userId, resource: 'transaction', resourceId: id, result: 'success' });
    res.json({ success: true, data: null });
  } catch (err) {
    next(err);
  }
});

export default router;

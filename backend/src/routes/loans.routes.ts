// ── Loan Routes ───────────────────────────────────────────────────────────────
import { Router } from 'express';
import { z } from 'zod';
import prisma from '../config/prisma';
import { Errors } from '../errors/AppError';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/auth';
import { calculateEMI } from '../utils/finance';
import { auditLog } from '../utils/audit';
import type { TransactionCategory } from '@prisma/client';

const router = Router();
router.use(authenticate);

const createSchema = z.object({
  name: z.string().min(1).max(255).trim(),
  principalAmount: z.number().positive().max(100_000_000),
  amountUsed: z.number().min(0).max(100_000_000).default(0),
  interestRate: z.number().min(0).max(50),   // percentage
  tenureMonths: z.number().int().positive().max(360),
  loanStartDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  repaymentStartDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  status: z.enum(['active', 'closed', 'pending']).default('active'),
});

const updateSchema = createSchema.partial();

// Helper: build safe loan response with backend-calculated fields
function buildLoanResponse(loan: {
  id: string; userId: string; name: string;
  principalAmount: unknown; amountUsed: unknown;
  interestRate: unknown; tenureMonths: number;
  loanStartDate: Date; repaymentStartDate: Date; status: string;
}) {
  const principal = Number(loan.principalAmount);
  const amountUsed = Number(loan.amountUsed);
  const interestRateVal = Number(loan.interestRate);
  const { emi, totalRepayment, totalInterest } = calculateEMI(principal, interestRateVal, loan.tenureMonths);
  return {
    id: loan.id,
    name: loan.name,
    principalAmount: principal,
    amountUsed,
    remainingLoan: principal - amountUsed,
    interestRate: interestRateVal,
    tenureMonths: loan.tenureMonths,
    emi,
    totalRepayment,
    totalInterest,
    loanStartDate: loan.loanStartDate.toISOString().split('T')[0],
    repaymentStartDate: loan.repaymentStartDate.toISOString().split('T')[0],
    status: loan.status,
  };
}

// ── GET /api/v1/loans ─────────────────────────────────────────────────────────
router.get('/', async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const loans = await prisma.loan.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } });
    res.json({ success: true, data: { items: loans.map(buildLoanResponse) } });
  } catch (err) {
    next(err);
  }
});

// ── GET /api/v1/loans/:id ─────────────────────────────────────────────────────
router.get('/:id', async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const loan = await prisma.loan.findUnique({ where: { id: String(req.params.id) } });
    if (!loan || loan.userId !== userId) throw Errors.notFound('Loan not found');
    res.json({ success: true, data: buildLoanResponse(loan) });
  } catch (err) {
    next(err);
  }
});

// ── GET /api/v1/loans/:id/usage ───────────────────────────────────────────────
// Loan usage breakdown: derived from transactions tagged with this loanId
router.get('/:id/usage', async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const loan = await prisma.loan.findUnique({ where: { id: String(req.params.id) } });
    if (!loan || loan.userId !== userId) throw Errors.notFound('Loan not found');

    // Aggregate loan transactions by category
    const grouped = await prisma.transaction.groupBy({
      by: ['category'],
      where: { userId, loanId: loan.id },
      _sum: { amount: true },
    });

    const totalUsed = grouped.reduce((sum, g) => sum + Number(g._sum.amount ?? 0), 0);

    // Friendly category labels
    const categoryLabels: Record<TransactionCategory, string> = {
      education: 'Education Fees', food: 'Food', shopping: 'Shopping',
      healthcare: 'Healthcare', transportation: 'Transportation',
      accommodation: 'Accommodation', entertainment: 'Entertainment',
      utilities: 'Utilities', personal: 'Personal', other: 'Other',
    };

    const breakdown = grouped
      .map((g) => ({
        category: categoryLabels[g.category as TransactionCategory] ?? g.category,
        amount: Number(g._sum.amount ?? 0),
        percentage: totalUsed > 0 ? Math.round((Number(g._sum.amount ?? 0) / totalUsed) * 1000) / 10 : 0,
      }))
      .sort((a, b) => b.amount - a.amount);

    res.json({
      success: true,
      data: { loanId: loan.id, totalUsed, breakdown },
    });
  } catch (err) {
    next(err);
  }
});

// ── POST /api/v1/loans ────────────────────────────────────────────────────────
router.post('/', validate(createSchema), async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const data = req.body as z.infer<typeof createSchema>;

    const loan = await prisma.loan.create({
      data: {
        userId,
        name: data.name,
        principalAmount: data.principalAmount,
        amountUsed: data.amountUsed,
        interestRate: data.interestRate / 100,  // store as decimal
        tenureMonths: data.tenureMonths,
        loanStartDate: new Date(data.loanStartDate),
        repaymentStartDate: new Date(data.repaymentStartDate),
        status: data.status,
      },
    });

    auditLog({ action: 'resource.create', userId, resource: 'loan', resourceId: loan.id, result: 'success' });
    res.status(201).json({ success: true, data: buildLoanResponse(loan) });
  } catch (err) {
    next(err);
  }
});

// ── PATCH /api/v1/loans/:id ───────────────────────────────────────────────────
router.patch('/:id', validate(updateSchema), async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const existing = await prisma.loan.findUnique({ where: { id: String(req.params.id) } });
    if (!existing || existing.userId !== userId) throw Errors.notFound('Loan not found');

    const data = req.body as z.infer<typeof updateSchema>;
    const updated = await prisma.loan.update({
      where: { id: String(req.params.id) },
      data: {
        ...(data.name !== undefined && { name: data.name }),
        ...(data.principalAmount !== undefined && { principalAmount: data.principalAmount }),
        ...(data.amountUsed !== undefined && { amountUsed: data.amountUsed }),
        ...(data.interestRate !== undefined && { interestRate: data.interestRate / 100 }),
        ...(data.tenureMonths !== undefined && { tenureMonths: data.tenureMonths }),
        ...(data.loanStartDate !== undefined && { loanStartDate: new Date(data.loanStartDate) }),
        ...(data.repaymentStartDate !== undefined && { repaymentStartDate: new Date(data.repaymentStartDate) }),
        ...(data.status !== undefined && { status: data.status }),
      },
    });

    auditLog({ action: 'resource.update', userId, resource: 'loan', resourceId: String(req.params.id), result: 'success' });
    res.json({ success: true, data: buildLoanResponse(updated) });
  } catch (err) {
    next(err);
  }
});

export default router;

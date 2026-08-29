// ── Goals Routes ──────────────────────────────────────────────────────────────
import { Router } from 'express';
import { z } from 'zod';
import prisma from '../config/prisma';
import { Errors } from '../errors/AppError';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/auth';
import { auditLog } from '../utils/audit';

const router = Router();
router.use(authenticate);

const GOAL_CATEGORIES = ['emergency_fund','education','travel','laptop','other'] as const;
const GOAL_STATUSES = ['active','completed','paused'] as const;

const createSchema = z.object({
  name: z.string().min(1).max(255).trim(),
  category: z.enum(GOAL_CATEGORIES),
  targetAmount: z.number().positive().max(100_000_000),
  currentAmount: z.number().min(0).max(100_000_000).default(0),
  deadline: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  monthlyContribution: z.number().min(0).max(10_000_000).default(0),
});

const updateSchema = createSchema.partial().extend({
  status: z.enum(GOAL_STATUSES).optional(),
});

function toGoalResponse(g: {
  id: string; name: string; category: string;
  targetAmount: unknown; currentAmount: unknown;
  deadline: Date; monthlyContribution: unknown; status: string;
}) {
  return {
    id: g.id,
    name: g.name,
    category: g.category,
    targetAmount: Number(g.targetAmount),
    currentAmount: Number(g.currentAmount),
    deadline: g.deadline.toISOString().split('T')[0],
    monthlyContribution: Number(g.monthlyContribution),
    status: g.status,
  };
}

// ── GET /api/v1/goals ─────────────────────────────────────────────────────────
router.get('/', async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const goals = await prisma.goal.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } });
    res.json({ success: true, data: { items: goals.map(toGoalResponse) } });
  } catch (err) {
    next(err);
  }
});

// ── POST /api/v1/goals ────────────────────────────────────────────────────────
router.post('/', validate(createSchema), async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const data = req.body as z.infer<typeof createSchema>;
    const goal = await prisma.goal.create({
      data: {
        userId, name: data.name, category: data.category,
        targetAmount: data.targetAmount, currentAmount: data.currentAmount,
        deadline: new Date(data.deadline), monthlyContribution: data.monthlyContribution,
      },
    });
    auditLog({ action: 'resource.create', userId, resource: 'goal', resourceId: goal.id, result: 'success' });
    res.status(201).json({ success: true, data: toGoalResponse(goal) });
  } catch (err) {
    next(err);
  }
});

// ── PATCH /api/v1/goals/:id ───────────────────────────────────────────────────
router.patch('/:id', validate(updateSchema), async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const existing = await prisma.goal.findUnique({ where: { id: String(req.params.id) } });
    if (!existing || existing.userId !== userId) throw Errors.notFound('Goal not found');

    const data = req.body as z.infer<typeof updateSchema>;
    const goal = await prisma.goal.update({
      where: { id: String(req.params.id) },
      data: {
        ...(data.name !== undefined && { name: data.name }),
        ...(data.category !== undefined && { category: data.category }),
        ...(data.targetAmount !== undefined && { targetAmount: data.targetAmount }),
        ...(data.currentAmount !== undefined && { currentAmount: data.currentAmount }),
        ...(data.deadline !== undefined && { deadline: new Date(data.deadline) }),
        ...(data.monthlyContribution !== undefined && { monthlyContribution: data.monthlyContribution }),
        ...(data.status !== undefined && { status: data.status }),
      },
    });
    auditLog({ action: 'resource.update', userId, resource: 'goal', resourceId: String(req.params.id), result: 'success' });
    res.json({ success: true, data: toGoalResponse(goal) });
  } catch (err) {
    next(err);
  }
});

// ── DELETE /api/v1/goals/:id ──────────────────────────────────────────────────
router.delete('/:id', async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const existing = await prisma.goal.findUnique({ where: { id: String(req.params.id) } });
    if (!existing || existing.userId !== userId) throw Errors.notFound('Goal not found');
    await prisma.goal.delete({ where: { id: String(req.params.id) } });
    auditLog({ action: 'resource.delete', userId, resource: 'goal', resourceId: String(req.params.id), result: 'success' });
    res.json({ success: true, data: null });
  } catch (err) {
    next(err);
  }
});

export default router;

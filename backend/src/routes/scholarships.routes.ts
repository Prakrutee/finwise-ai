// ── Scholarships Routes ───────────────────────────────────────────────────────
import { Router } from 'express';
import { z } from 'zod';
import prisma from '../config/prisma';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/auth';

const router = Router();
router.use(authenticate);

const eligibilitySchema = z.object({
  course: z.string().min(1).max(255).trim(),
  year: z.number().int().min(1).max(10),
  cgpa: z.number().min(0).max(10),
  familyIncome: z.number().min(0).max(100_000_000),
  location: z.string().min(1).max(255).trim(),
  category: z.string().max(50).trim().optional(),
});

// ── GET /api/v1/scholarships ──────────────────────────────────────────────────
router.get('/', async (req, res, next) => {
  try {
    const userId = req.user!.userId;

    const scholarships = await prisma.scholarship.findMany({
      where: { isActive: true },
      orderBy: { deadline: 'asc' },
    });

    // Attach per-user application status
    const apps = await prisma.scholarshipApplication.findMany({
      where: { userId, scholarshipId: { in: scholarships.map((s) => s.id) } },
    });
    const appMap = Object.fromEntries(apps.map((a) => [a.scholarshipId, a.status]));

    const result = scholarships.map((s) => ({
      id: s.id,
      name: s.name,
      provider: s.provider,
      amount: Number(s.amount),
      eligibilityDescription: s.eligibilityDescription,
      academicRequirements: s.academicRequirements,
      incomeRequirements: s.incomeRequirements,
      deadline: s.deadline.toISOString().split('T')[0],
      requiredDocuments: s.requiredDocuments,
      officialUrl: s.officialUrl,
      category: s.category,
      academicLevel: s.academicLevel,
      applicationStatus: appMap[s.id] ?? 'not_applied',
    }));

    res.json({ success: true, data: { items: result } });
  } catch (err) {
    next(err);
  }
});

// ── PATCH /api/v1/scholarships/:id/application ───────────────────────────────
// Update the authenticated user's application status for a scholarship
router.patch('/:id/application', async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const { id } = req.params;
    const statusSchema = z.object({
      status: z.enum(['not_applied', 'applied', 'approved', 'rejected']),
    });
    const parsed = statusSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid status' } });
      return;
    }

    const scholarship = await prisma.scholarship.findUnique({ where: { id } });
    if (!scholarship) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Scholarship not found' } });
      return;
    }

    const app = await prisma.scholarshipApplication.upsert({
      where: { userId_scholarshipId: { userId, scholarshipId: id } },
      create: {
        userId, scholarshipId: id, status: parsed.data.status,
        appliedAt: parsed.data.status === 'applied' ? new Date() : null,
      },
      update: {
        status: parsed.data.status,
        appliedAt: parsed.data.status === 'applied' ? new Date() : undefined,
      },
    });

    res.json({ success: true, data: { applicationStatus: app.status } });
  } catch (err) {
    next(err);
  }
});

// ── POST /api/v1/scholarships/check-eligibility ───────────────────────────────
// Rule-based eligibility check. Production can be upgraded to LLM/RAG.
router.post('/check-eligibility', validate(eligibilitySchema), async (req, res, next) => {
  try {
    const data = req.body as z.infer<typeof eligibilitySchema>;
    const scholarships = await prisma.scholarship.findMany({ where: { isActive: true } });

    const results = scholarships
      .map((s) => {
        const matchingCriteria: string[] = [];
        let status: 'likely_eligible' | 'may_not_be_eligible' | 'more_information_required' =
          'more_information_required';

        // Simple rule engine: parse numeric thresholds from text fields
        const incomeThresholdMatch = s.incomeRequirements.match(/₹?([\d.]+)\s*(lakh|crore|lac)/i);
        const cgpaFromText = s.academicRequirements.match(/(\d+(?:\.\d+)?)\s*%/);

        let incomeOk = true;
        let academicOk = true;

        if (incomeThresholdMatch) {
          const threshold =
            parseFloat(incomeThresholdMatch[1]) *
            (/crore/i.test(incomeThresholdMatch[2]) ? 10_000_000 : 100_000);
          if (data.familyIncome <= threshold) {
            matchingCriteria.push('Income criterion met');
          } else {
            incomeOk = false;
          }
        } else {
          matchingCriteria.push('Income criterion — unable to verify automatically');
        }

        if (cgpaFromText) {
          const requiredPct = parseFloat(cgpaFromText[1]);
          const studentPct = data.cgpa * 10; // CGPA on 10 → percentage
          if (studentPct >= requiredPct) {
            matchingCriteria.push('Academic score requirement met');
          } else {
            academicOk = false;
          }
        } else {
          matchingCriteria.push('Academic requirement — verify manually');
        }

        matchingCriteria.push('Currently enrolled (self-reported)');

        if (incomeOk && academicOk) {
          status = 'likely_eligible';
        } else if (!incomeOk && !academicOk) {
          status = 'may_not_be_eligible';
        }

        const relevance =
          status === 'likely_eligible' ? 0.85 + Math.random() * 0.1 :
          status === 'more_information_required' ? 0.5 + Math.random() * 0.2 : 0.3;

        return {
          scholarship: {
            name: s.name,
            provider: s.provider,
            amount: Number(s.amount),
            deadline: s.deadline.toISOString().split('T')[0],
          },
          eligibility: {
            status,
            explanation:
              status === 'likely_eligible'
                ? `Based on your profile, you appear to meet the key criteria for this scholarship.`
                : status === 'may_not_be_eligible'
                ? `Based on the provided information, you may not meet one or more criteria. Review requirements carefully.`
                : `Some criteria could not be verified automatically. Please review the scholarship requirements.`,
            matchingCriteria,
          },
          source: { title: s.name, url: s.officialUrl, publisher: s.provider },
          relevance: Math.round(relevance * 100) / 100,
        };
      })
      .sort((a, b) => b.relevance - a.relevance);

    res.json({ success: true, data: { results } });
  } catch (err) {
    next(err);
  }
});

export default router;

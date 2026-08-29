// ── Database Seed ─────────────────────────────────────────────────────────────
// Seeds development data ONLY. Never runs in production.
// Contains scholarship reference data and a test user with sample financial data.
import { PrismaClient } from '@prisma/client';
import argon2 from 'argon2';

const prisma = new PrismaClient();

const ARGON2_OPTIONS = { type: argon2.argon2id, memoryCost: 65536, timeCost: 3, parallelism: 1 };

async function main() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('FATAL: Database seed must never run in production!');
  }

  console.log('🌱 Seeding database...');

  // ── Scholarships (global reference data) ─────────────────────────────────
  const sc1 = await prisma.scholarship.upsert({
    where: { id: '00000000-0000-0000-0000-000000000001' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000001',
      name: 'Central Sector Scheme of Scholarships',
      provider: 'Ministry of Education, Govt. of India',
      amount: 12000,
      eligibilityDescription: 'Students in top 20 percentile of Class XII from state boards',
      academicRequirements: 'Minimum 80% in Class XII; currently enrolled in UG/PG',
      incomeRequirements: 'Family income ≤ ₹8 lakhs per annum',
      deadline: new Date('2024-11-30'),
      requiredDocuments: ['Aadhaar Card', 'Income Certificate', 'Class XII Marksheet', 'College ID'],
      officialUrl: 'https://scholarships.gov.in',
      category: 'merit',
      academicLevel: 'undergraduate',
    },
  });

  void await prisma.scholarship.upsert({
    where: { id: '00000000-0000-0000-0000-000000000002' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000002',
      name: 'AICTE Pragati Scholarship',
      provider: 'AICTE',
      amount: 30000,
      eligibilityDescription: 'For girl students pursuing technical education',
      academicRequirements: 'Admitted to AICTE-approved institution; no backlog in previous year',
      incomeRequirements: 'Family income ≤ ₹8 lakhs per annum',
      deadline: new Date('2024-10-31'),
      requiredDocuments: ['Aadhaar Card', 'Income Certificate', 'Admission Letter', 'Bank Account'],
      officialUrl: 'https://www.aicte-india.org/schemes/students-development-schemes/PG-Scholarship',
      category: 'gender',
      academicLevel: 'undergraduate',
    },
  });

  void await prisma.scholarship.upsert({
    where: { id: '00000000-0000-0000-0000-000000000003' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000003',
      name: 'Post Matric Scholarship for OBC Students',
      provider: 'Ministry of Social Justice & Empowerment',
      amount: 20000,
      eligibilityDescription: 'OBC students pursuing post-matriculation courses',
      academicRequirements: 'Regular full-time student; satisfactory progress in current year',
      incomeRequirements: 'Family income ≤ ₹1 lakh per annum',
      deadline: new Date('2024-12-15'),
      requiredDocuments: ['OBC Certificate', 'Income Certificate', 'Aadhaar', 'Marksheets'],
      officialUrl: 'https://scholarships.gov.in',
      category: 'obc',
      academicLevel: 'postgraduate',
    },
  });

  await prisma.scholarship.upsert({
    where: { id: '00000000-0000-0000-0000-000000000004' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000004',
      name: 'HDFC Educational Crisis Scholarship',
      provider: 'HDFC Bank Parivartan',
      amount: 75000,
      eligibilityDescription: 'Students facing financial crisis in education',
      academicRequirements: 'Minimum 55% aggregate; active enrollment',
      incomeRequirements: 'Family income ≤ ₹3.5 lakhs per annum',
      deadline: new Date('2024-11-15'),
      requiredDocuments: ['Income Certificate', 'Aadhaar', 'Bank Statement', 'Admission Letter'],
      officialUrl: 'https://www.hdfcbank.com/scholarships',
      category: 'need_based',
      academicLevel: 'undergraduate',
    },
  });

  // ── Dev test user ─────────────────────────────────────────────────────────
  const passwordHash = await argon2.hash('Dev@12345', ARGON2_OPTIONS);
  const devUser = await prisma.user.upsert({
    where: { email: 'dev@finwise.test' },
    update: {},
    create: {
      email: 'dev@finwise.test',
      name: 'Dev User',
      passwordHash,
    },
  });

  // Loan
  const loan = await prisma.loan.upsert({
    where: { id: '00000000-0000-0000-0001-000000000001' },
    update: {},
    create: {
      id: '00000000-0000-0000-0001-000000000001',
      userId: devUser.id,
      name: 'SBI Education Loan',
      principalAmount: 500000,
      amountUsed: 320000,
      interestRate: 0.085,    // 8.5% stored as decimal
      tenureMonths: 60,
      loanStartDate: new Date('2024-07-01'),
      repaymentStartDate: new Date('2026-07-01'),
      status: 'active',
    },
  });

  // Income sources for current month
  const thisMonth = new Date().toISOString().slice(0, 7);
  await prisma.incomeSource.createMany({
    skipDuplicates: true,
    data: [
      { userId: devUser.id, type: 'stipend',   label: 'Research Stipend', amount: 8000,  month: thisMonth },
      { userId: devUser.id, type: 'allowance', label: 'Family Allowance', amount: 20000, month: thisMonth },
      { userId: devUser.id, type: 'freelance', label: 'Freelance Project', amount: 5000, month: thisMonth },
      { userId: devUser.id, type: 'scholarship', label: 'PM Scholarship', amount: 12000, month: thisMonth },
    ],
  });

  // Goals
  await prisma.goal.upsert({
    where: { id: '00000000-0000-0000-0002-000000000001' },
    update: {},
    create: {
      id: '00000000-0000-0000-0002-000000000001',
      userId: devUser.id, name: 'Emergency Fund', category: 'emergency_fund',
      targetAmount: 50000, currentAmount: 32000, deadline: new Date('2025-03-31'),
      monthlyContribution: 3000, status: 'active',
    },
  });
  await prisma.goal.upsert({
    where: { id: '00000000-0000-0000-0002-000000000002' },
    update: {},
    create: {
      id: '00000000-0000-0000-0002-000000000002',
      userId: devUser.id, name: 'New Laptop', category: 'laptop',
      targetAmount: 70000, currentAmount: 28000, deadline: new Date('2025-06-30'),
      monthlyContribution: 5000, status: 'active',
    },
  });

  // Sample transactions for the current month
  const today = new Date();
  const txData = [
    { date: new Date(today.getFullYear(), today.getMonth(), 1), description: 'College Semester Fee', category: 'education' as const, amount: 45000, type: 'loan' as const, paymentMethod: 'bank_transfer' as const, loanId: loan.id },
    { date: new Date(today.getFullYear(), today.getMonth(), 5), description: 'Grocery & Food', category: 'food' as const, amount: 3200, type: 'expense' as const, paymentMethod: 'upi' as const, loanId: null },
    { date: new Date(today.getFullYear(), today.getMonth(), 7), description: 'Metro Card Recharge', category: 'transportation' as const, amount: 500, type: 'expense' as const, paymentMethod: 'upi' as const, loanId: null },
    { date: new Date(today.getFullYear(), today.getMonth(), 10), description: 'Hostel Rent', category: 'accommodation' as const, amount: 8000, type: 'expense' as const, paymentMethod: 'bank_transfer' as const, loanId: loan.id },
    { date: new Date(today.getFullYear(), today.getMonth(), 15), description: 'Netflix Subscription', category: 'entertainment' as const, amount: 649, type: 'expense' as const, paymentMethod: 'card' as const, loanId: null },
    { date: new Date(today.getFullYear(), today.getMonth(), 20), description: 'Savings Transfer', category: 'personal' as const, amount: 7000, type: 'savings' as const, paymentMethod: 'bank_transfer' as const, loanId: null },
  ];

  for (const tx of txData) {
    await prisma.transaction.create({
      data: { ...tx, userId: devUser.id, loanId: tx.loanId ?? null },
    });
  }

  // Budgets
  await prisma.budget.createMany({
    skipDuplicates: true,
    data: [
      { userId: devUser.id, category: 'food',          budgetAmount: 6000,  month: thisMonth },
      { userId: devUser.id, category: 'shopping',      budgetAmount: 3000,  month: thisMonth },
      { userId: devUser.id, category: 'transportation',budgetAmount: 2000,  month: thisMonth },
      { userId: devUser.id, category: 'entertainment', budgetAmount: 500,   month: thisMonth },
      { userId: devUser.id, category: 'accommodation', budgetAmount: 8000,  month: thisMonth },
    ],
  });

  // Scholarship application for dev user
  await prisma.scholarshipApplication.upsert({
    where: { userId_scholarshipId: { userId: devUser.id, scholarshipId: sc1.id } },
    update: {},
    create: { userId: devUser.id, scholarshipId: sc1.id, status: 'applied', appliedAt: new Date() },
  });

  console.log('✅ Seed complete');
  console.log('   Dev user: dev@finwise.test / Dev@12345');
}

main()
  .catch((e) => { console.error('❌ Seed failed:', e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });

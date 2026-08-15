// ── Scholarship Service ───────────────────────────────────────────────────────
import type {
  Scholarship,
  EligibilityCheckRequest,
  EligibilityResult,
} from '@/types/scholarship';

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

const MOCK_SCHOLARSHIPS: Scholarship[] = [
  {
    id: 'sc1',
    name: 'Central Sector Scheme of Scholarships',
    provider: 'Ministry of Education, Govt. of India',
    amount: 12000,
    eligibilityDescription: 'Students in top 20 percentile of Class XII from state boards',
    academicRequirements: 'Minimum 80% in Class XII; currently enrolled in UG/PG',
    incomeRequirements: 'Family income ≤ ₹8 lakhs per annum',
    deadline: '2024-11-30',
    requiredDocuments: ['Aadhaar Card', 'Income Certificate', 'Class XII Marksheet', 'College ID'],
    applicationStatus: 'applied',
    officialUrl: 'https://scholarships.gov.in',
    category: 'merit',
    academicLevel: 'undergraduate',
  },
  {
    id: 'sc2',
    name: 'AICTE Pragati Scholarship',
    provider: 'AICTE',
    amount: 30000,
    eligibilityDescription: 'For girl students pursuing technical education',
    academicRequirements: 'Admitted to AICTE-approved institution; no backlog in previous year',
    incomeRequirements: 'Family income ≤ ₹8 lakhs per annum',
    deadline: '2024-10-31',
    requiredDocuments: ['Aadhaar Card', 'Income Certificate', 'Admission Letter', 'Bank Account'],
    applicationStatus: 'not_applied',
    officialUrl: 'https://www.aicte-india.org/schemes/students-development-schemes/PG-Scholarship',
    category: 'gender',
    academicLevel: 'undergraduate',
  },
  {
    id: 'sc3',
    name: 'Post Matric Scholarship for OBC Students',
    provider: 'Ministry of Social Justice & Empowerment',
    amount: 20000,
    eligibilityDescription: 'OBC students pursuing post-matriculation courses',
    academicRequirements: 'Regular full-time student; satisfactory progress in current year',
    incomeRequirements: 'Family income ≤ ₹1 lakh per annum',
    deadline: '2024-12-15',
    requiredDocuments: ['OBC Certificate', 'Income Certificate', 'Aadhaar', 'Marksheets'],
    applicationStatus: 'not_applied',
    officialUrl: 'https://scholarships.gov.in',
    category: 'obc',
    academicLevel: 'postgraduate',
  },
  {
    id: 'sc4',
    name: 'HDFC Educational Crisis Scholarship',
    provider: 'HDFC Bank Parivartan',
    amount: 75000,
    eligibilityDescription: 'Students facing financial crisis in education',
    academicRequirements: 'Minimum 55% aggregate; active enrollment',
    incomeRequirements: 'Family income ≤ ₹3.5 lakhs per annum',
    deadline: '2024-11-15',
    requiredDocuments: ['Income Certificate', 'Aadhaar', 'Bank Statement', 'Admission Letter'],
    applicationStatus: 'not_applied',
    officialUrl: 'https://www.hdfcbank.com/scholarships',
    category: 'need_based',
    academicLevel: 'undergraduate',
  },
];

export const scholarshipService = {
  async getAll(): Promise<Scholarship[]> {
    await delay(600);
    return MOCK_SCHOLARSHIPS;
  },

  async checkEligibility(
    _request: EligibilityCheckRequest
  ): Promise<EligibilityResult[]> {
    await delay(1200);
    // Mock RAG-style response
    return [
      {
        scholarship: {
          name: 'Central Sector Scheme of Scholarships',
          provider: 'Ministry of Education, Govt. of India',
          amount: 12000,
          deadline: '2024-11-30',
        },
        eligibility: {
          status: 'likely_eligible',
          explanation:
            'Based on your academic performance and family income, you appear to meet the eligibility criteria for this scholarship. Your CGPA converts to approximately 80%, which aligns with the top 20 percentile requirement.',
          matchingCriteria: ['Academic score requirement met', 'Income criterion met', 'Currently enrolled'],
        },
        source: {
          title: 'Central Sector Scholarship — Official Guidelines',
          url: 'https://scholarships.gov.in',
          publisher: 'National Scholarship Portal, Govt. of India',
        },
        relevance: 0.92,
      },
      {
        scholarship: {
          name: 'HDFC Educational Crisis Scholarship',
          provider: 'HDFC Bank Parivartan',
          amount: 75000,
          deadline: '2024-11-15',
        },
        eligibility: {
          status: 'more_information_required',
          explanation:
            'You may meet the income and academic criteria, but this scholarship requires documentation of financial hardship. Additional information about your family financial situation is needed.',
          matchingCriteria: ['Academic score requirement met'],
        },
        source: {
          title: 'HDFC Parivartan Scholarship Programme',
          url: 'https://www.hdfcbank.com/scholarships',
          publisher: 'HDFC Bank',
        },
        relevance: 0.71,
      },
    ];
  },
};

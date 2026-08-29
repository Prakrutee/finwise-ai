// ── Finance Utility Unit Tests ────────────────────────────────────────────────
import { calculateEMI } from '../utils/finance';

describe('calculateEMI', () => {
  it('calculates EMI correctly for standard loan', () => {
    // SBI Education Loan: ₹5,00,000 at 8.5% for 60 months
    const { emi, totalRepayment, totalInterest } = calculateEMI(500000, 8.5, 60);
    // EMI should be ~10,245
    expect(emi).toBeGreaterThan(10000);
    expect(emi).toBeLessThan(11000);
    // Total repayment should be EMI * tenure
    expect(Math.round(totalRepayment)).toBeCloseTo(emi * 60, -2);
    // Total interest = total repayment - principal
    expect(Math.round(totalInterest)).toBeCloseTo(totalRepayment - 500000, -2);
  });

  it('handles 0% interest rate', () => {
    const { emi, totalRepayment, totalInterest } = calculateEMI(120000, 0, 12);
    expect(emi).toBe(10000);
    expect(totalRepayment).toBe(120000);
    expect(totalInterest).toBe(0);
  });

  it('handles single month tenure', () => {
    const { emi, totalRepayment } = calculateEMI(10000, 12, 1);
    expect(emi).toBeGreaterThan(10000); // At least principal
    expect(totalRepayment).toBeCloseTo(emi, 0);
  });
});

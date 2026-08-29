// ── EMI Calculation Utility ───────────────────────────────────────────────────
// EMI = P × r × (1 + r)^n / ((1 + r)^n - 1)
// All calculations are authoritative — never trusting frontend values.

/**
 * @param principal  Loan principal in rupees
 * @param annualRatePercent  Annual interest rate (e.g. 8.5 for 8.5%)
 * @param tenureMonths  Loan tenure in months
 */
export function calculateEMI(
  principal: number,
  annualRatePercent: number,
  tenureMonths: number
): { emi: number; totalRepayment: number; totalInterest: number } {
  if (annualRatePercent === 0) {
    const emi = principal / tenureMonths;
    return { emi, totalRepayment: principal, totalInterest: 0 };
  }
  const r = annualRatePercent / 100 / 12; // monthly rate
  const n = tenureMonths;
  const emi = (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  const totalRepayment = emi * n;
  const totalInterest = totalRepayment - principal;
  return {
    emi: Math.round(emi * 100) / 100,
    totalRepayment: Math.round(totalRepayment * 100) / 100,
    totalInterest: Math.round(totalInterest * 100) / 100,
  };
}

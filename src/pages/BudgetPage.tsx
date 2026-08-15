// ── Budget Page ───────────────────────────────────────────────────────────────
import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { budgetService } from '@/services/budgetService';
import { FinancialCard } from '@/components/ui/FinancialCard';
import { Modal, LoadingState, ErrorState, BudgetProgress } from '@/components/ui/index';
import { formatINR, capitalize } from '@/utils/helpers';
import type { Budget } from '@/types/budget';
import type { TransactionCategory } from '@/types/transaction';

const CATEGORIES: TransactionCategory[] = [
  'food','shopping','transportation','entertainment','education','healthcare','accommodation','utilities','personal','other'
];

const budgetSchema = z.object({
  category: z.enum(['education','food','shopping','healthcare','transportation','accommodation','entertainment','utilities','personal','other']),
  budgetAmount: z.coerce.number().positive('Budget must be positive'),
});
type BudgetForm = z.infer<typeof budgetSchema>;

const MONTH = '2024-09';

export default function BudgetPage() {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAdd, setShowAdd] = useState(false);

  const fetchBudgets = async () => {
    setLoading(true);
    try {
      const data = await budgetService.getAll(MONTH);
      setBudgets(data);
    } catch {
      setError('Unable to load budgets.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBudgets(); }, []);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<BudgetForm>({
    resolver: zodResolver(budgetSchema),
    defaultValues: { category: 'food' },
  });

  const onSubmit = async (data: BudgetForm) => {
    try {
      await budgetService.create({ ...data, month: MONTH });
      toast.success('Budget created');
      setShowAdd(false);
      reset();
      fetchBudgets();
    } catch {
      toast.error('Failed to create budget');
    }
  };

  const totalBudget = budgets.reduce((s, b) => s + b.budgetAmount, 0);
  const totalSpent = budgets.reduce((s, b) => s + b.spentAmount, 0);
  const exceeded = budgets.filter((b) => b.status === 'exceeded').length;
  const nearLimit = budgets.filter((b) => b.status === 'near_limit').length;

  if (loading) return <LoadingState message="Loading budgets..." />;
  if (error) return <ErrorState message={error} onRetry={fetchBudgets} />;

  return (
    <div className="space-y-6 fade-in">
      <div className="flex items-start justify-between page-header">
        <div>
          <h2 className="page-title">Budget</h2>
          <p className="page-subtitle">September 2024</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="btn-primary flex items-center gap-2 text-sm">
          <Plus className="w-4 h-4" /> Add Budget
        </button>
      </div>

      {/* Summary row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Budget', value: formatINR(totalBudget) },
        { label: 'Total Spent', value: formatINR(totalSpent) },
        { label: 'Over Budget', value: `${exceeded} categories`, highlight: exceeded > 0 },
        { label: 'Near Limit', value: `${nearLimit} categories`, highlight: nearLimit > 0 },
      ].map((s) => (
        <div key={s.label} className={`card ${s.highlight ? 'border-l-4 border-l-amber-400' : ''}`}>
          <p className="text-xs text-[#9E9E9E] dark:text-[#6B8080] mb-1">{s.label}</p>
          <p className="text-lg font-bold text-[#063737] dark:text-[#E8C9CF]">{s.value}</p>
        </div>
        ))}
      </div>

      {/* Budget progress list */}
      <FinancialCard title="Category Budgets">
        <div className="space-y-6">
          {budgets.map((b) => (
            <BudgetProgress
              key={b.id}
              label={capitalize(b.category)}
              spent={b.spentAmount}
              budget={b.budgetAmount}
              status={b.status}
            />
          ))}
        </div>
      </FinancialCard>

      {/* Add Budget Modal */}
      <Modal open={showAdd} onClose={() => { setShowAdd(false); reset(); }} title="Add Budget" size="sm">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="label">Category</label>
            <select {...register('category')} className="input">
              {CATEGORIES.map((c) => <option key={c} value={c}>{capitalize(c)}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Monthly Budget (₹)</label>
            <input type="number" step="100" {...register('budgetAmount')} className="input" placeholder="e.g. 5000" />
            {errors.budgetAmount && <p className="text-xs text-red-600 mt-1">{errors.budgetAmount.message}</p>}
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => { setShowAdd(false); reset(); }} className="btn-secondary text-sm">Cancel</button>
            <button type="submit" className="btn-primary text-sm">Add Budget</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

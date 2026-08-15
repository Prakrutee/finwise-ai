// ── Savings Goals Page ────────────────────────────────────────────────────────
import { useEffect, useState } from 'react';
import { Plus, CheckCircle } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { goalService } from '@/services/goalService';
import { FinancialCard } from '@/components/ui/FinancialCard';
import { Modal, LoadingState, ErrorState, GoalProgress, ConfirmationDialog } from '@/components/ui/index';
import { formatINR, capitalize } from '@/utils/helpers';
import type { Goal, GoalCategory } from '@/types/goal';

const GOAL_CATEGORIES: GoalCategory[] = ['emergency_fund','education','travel','laptop','other'];

const goalSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  category: z.enum(['emergency_fund','education','travel','laptop','other']),
  targetAmount: z.coerce.number().positive('Target must be positive'),
  currentAmount: z.coerce.number().min(0),
  deadline: z.string().min(1, 'Deadline is required'),
  monthlyContribution: z.coerce.number().min(0),
});
type GoalForm = z.infer<typeof goalSchema>;

const CATEGORY_EMOJIS: Record<GoalCategory, string> = {
  emergency_fund: '🛡️', education: '📚', travel: '✈️', laptop: '💻', other: '🎯',
};

export default function SavingsGoalsPage() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const fetchGoals = async () => {
    setLoading(true);
    try { setGoals(await goalService.getAll()); }
    catch { setError('Unable to load savings goals.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchGoals(); }, []);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<GoalForm>({
    resolver: zodResolver(goalSchema),
    defaultValues: { category: 'emergency_fund', currentAmount: 0, monthlyContribution: 2000 },
  });

  const onSubmit = async (data: GoalForm) => {
    try {
      await goalService.create(data);
      toast.success('Goal created!');
      setShowAdd(false);
      reset();
      fetchGoals();
    } catch {
      toast.error('Failed to create goal');
    }
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      await goalService.delete(deleteId);
      toast.success('Goal deleted');
      setDeleteId(null);
      fetchGoals();
    } catch {
      toast.error('Failed to delete goal');
    }
  };

  const active = goals.filter((g) => g.status === 'active');
  const completed = goals.filter((g) => g.status === 'completed');
  const totalTarget = active.reduce((s, g) => s + g.targetAmount, 0);
  const totalSaved = active.reduce((s, g) => s + g.currentAmount, 0);

  if (loading) return <LoadingState message="Loading savings goals..." />;
  if (error) return <ErrorState message={error} onRetry={fetchGoals} />;

  return (
    <div className="space-y-6 fade-in">
      <div className="flex items-start justify-between page-header">
        <div>
          <h2 className="page-title">Savings Goals</h2>
          <p className="page-subtitle">{active.length} active goals · {formatINR(totalSaved)} saved of {formatINR(totalTarget)}</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="btn-primary flex items-center gap-2 text-sm">
          <Plus className="w-4 h-4" /> New Goal
        </button>
      </div>

      {/* Active goals */}
      {active.length > 0 && (
        <FinancialCard title="Active Goals">
          <div className="grid sm:grid-cols-2 gap-6">
            {active.map((goal) => (
              <div key={goal.id} className="p-4 rounded-xl border border-[#e5e7eb] space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{CATEGORY_EMOJIS[goal.category]}</span>
                    <div>
                      <p className="font-semibold text-[#063737] text-sm">{goal.name}</p>
                      <p className="text-xs text-[#9E9E9E] capitalize">{goal.category.replace('_', ' ')}</p>
                    </div>
                  </div>
                  <button onClick={() => setDeleteId(goal.id)} className="text-xs text-[#E8C9CF] hover:text-red-500 transition-colors" aria-label={`Delete ${goal.name}`}>✕</button>
                </div>
                <GoalProgress
                  name=""
                  current={goal.currentAmount}
                  target={goal.targetAmount}
                  deadline={goal.deadline}
                  monthlyContribution={goal.monthlyContribution}
                />
              </div>
            ))}
          </div>
        </FinancialCard>
      )}

      {/* Completed goals */}
      {completed.length > 0 && (
        <FinancialCard title="Completed Goals">
          <div className="space-y-2">
            {completed.map((goal) => (
              <div key={goal.id} className="flex items-center gap-3 py-2">
                <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" aria-hidden />
                <span className="flex items-center gap-2 text-sm">
                  <span>{CATEGORY_EMOJIS[goal.category]}</span>
                  <span className="font-medium text-[#063737]">{goal.name}</span>
                </span>
                <span className="ml-auto text-sm font-semibold text-green-600">{formatINR(goal.targetAmount)}</span>
              </div>
            ))}
          </div>
        </FinancialCard>
      )}

      {/* Add Goal Modal */}
      <Modal open={showAdd} onClose={() => { setShowAdd(false); reset(); }} title="New Savings Goal" size="md">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="label">Goal Name</label>
            <input type="text" {...register('name')} className="input" placeholder="e.g. Emergency Fund" />
            {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Category</label>
              <select {...register('category')} className="input">
                {GOAL_CATEGORIES.map((c) => <option key={c} value={c}>{capitalize(c)}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Deadline</label>
              <input type="date" {...register('deadline')} className="input" />
              {errors.deadline && <p className="text-xs text-red-600 mt-1">{errors.deadline.message}</p>}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Target Amount (₹)</label>
              <input type="number" step="1000" {...register('targetAmount')} className="input" placeholder="50000" />
              {errors.targetAmount && <p className="text-xs text-red-600 mt-1">{errors.targetAmount.message}</p>}
            </div>
            <div>
              <label className="label">Current Amount (₹)</label>
              <input type="number" step="500" {...register('currentAmount')} className="input" placeholder="0" />
            </div>
          </div>
          <div>
            <label className="label">Monthly Contribution (₹)</label>
            <input type="number" step="500" {...register('monthlyContribution')} className="input" placeholder="2000" />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => { setShowAdd(false); reset(); }} className="btn-secondary text-sm">Cancel</button>
            <button type="submit" className="btn-primary text-sm">Create Goal</button>
          </div>
        </form>
      </Modal>

      <ConfirmationDialog
        open={!!deleteId}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteId(null)}
        title="Delete Goal"
        description="Are you sure you want to delete this savings goal?"
        confirmLabel="Delete"
        danger
      />
    </div>
  );
}

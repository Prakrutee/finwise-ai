// ── Transactions Page ─────────────────────────────────────────────────────────
import { useEffect, useState, useCallback } from 'react';
import { Plus, Search, Filter, Trash2, X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { transactionService } from '@/services/transactionService';
import { CategoryBadge } from '@/components/ui/CategoryBadge';
import { Modal, EmptyState, LoadingState, ErrorState, ConfirmationDialog } from '@/components/ui/index';
import { formatINR, formatDate } from '@/utils/helpers';
import type { Transaction, TransactionCategory, TransactionType, PaymentMethod } from '@/types/transaction';

const CATEGORIES: TransactionCategory[] = [
  'education','food','shopping','healthcare','transportation','accommodation','entertainment','utilities','personal','other'
];
const TYPES: TransactionType[] = ['income','expense','loan','scholarship','savings'];
const PAYMENT_METHODS: PaymentMethod[] = ['upi','cash','card','bank_transfer','other'];

const txSchema = z.object({
  description: z.string().min(2, 'Description is required'),
  amount: z.coerce.number().positive('Amount must be positive'),
  date: z.string().min(1, 'Date is required'),
  category: z.enum(['education','food','shopping','healthcare','transportation','accommodation','entertainment','utilities','personal','other']),
  type: z.enum(['income','expense','loan','scholarship','savings']),
  paymentMethod: z.enum(['upi','cash','card','bank_transfer','other']),
  source: z.string().optional(),
  notes: z.string().optional(),
});
type TxForm = z.infer<typeof txSchema>;

type FilterTab = 'all' | 'loan' | 'education_loan';

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterTab, setFilterTab] = useState<FilterTab>('all');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const PER_PAGE = 10;

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const filters: import('@/types/transaction').TransactionFilters = {
        search: search || undefined,
        category: (categoryFilter as import('@/types/transaction').TransactionCategory) || undefined,
        type: (typeFilter as import('@/types/transaction').TransactionType) || undefined,
      };
      if (filterTab === 'loan') filters.type = 'loan';
      if (filterTab === 'education_loan') { filters.loanId = 'loan1'; filters.type = undefined; }
      const data = await transactionService.getAll(filters);
      setTransactions(data);
      setPage(1);
    } catch {
      setError('Unable to load transactions.');
    } finally {
      setLoading(false);
    }
  }, [search, categoryFilter, typeFilter, filterTab]);

  useEffect(() => { fetchTransactions(); }, [fetchTransactions]);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<TxForm>({
    resolver: zodResolver(txSchema),
    defaultValues: { date: new Date().toISOString().split('T')[0], type: 'expense', category: 'food', paymentMethod: 'upi' },
  });

  const onAddSubmit = async (data: TxForm) => {
    try {
      await transactionService.create(data);
      toast.success('Transaction added');
      setShowAdd(false);
      reset();
      fetchTransactions();
    } catch {
      toast.error('Failed to add transaction');
    }
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      await transactionService.delete(deleteId);
      toast.success('Transaction deleted');
      setDeleteId(null);
      fetchTransactions();
    } catch {
      toast.error('Failed to delete transaction');
    }
  };

  const paginated = transactions.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const totalPages = Math.ceil(transactions.length / PER_PAGE);

  const typeColorClass = (type: TransactionType) =>
    type === 'income' || type === 'scholarship' ? 'text-green-600' : type === 'savings' ? 'text-blue-600' : 'text-red-600';

  return (
    <div className="space-y-5 fade-in">
      <div className="page-header flex items-start justify-between">
        <div>
          <h2 className="page-title">Transactions</h2>
          <p className="page-subtitle">{transactions.length} transactions found</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="btn-primary flex items-center gap-2 text-sm">
          <Plus className="w-4 h-4" aria-hidden /> Add Transaction
        </button>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {(['all', 'loan', 'education_loan'] as FilterTab[]).map((tab) => (
          <button
            key={tab}
            onClick={() => setFilterTab(tab)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${filterTab === tab ? 'bg-[#A25524] text-white' : 'bg-white border border-[#e5e7eb] text-[#5C5C5C] hover:border-[#A25524]'}`}
          >
            {tab === 'all' ? 'All Transactions' : tab === 'loan' ? 'Loan Transactions' : 'Education Loan Usage'}
          </button>
        ))}
      </div>

      {/* Search & filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#9E9E9E]" aria-hidden />
          <input
            type="search"
            placeholder="Search transactions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input pl-9"
            aria-label="Search transactions"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9E9E9E]" aria-label="Clear search">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="input w-auto min-w-[140px]"
          aria-label="Filter by category"
        >
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
        </select>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="input w-auto min-w-[120px]"
          aria-label="Filter by type"
        >
          <option value="">All types</option>
          {TYPES.map((t) => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
        </select>
        {(categoryFilter || typeFilter) && (
          <button onClick={() => { setCategoryFilter(''); setTypeFilter(''); }} className="btn-ghost text-sm flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Clear
          </button>
        )}
      </div>

      {/* Table */}
      {loading ? (
        <LoadingState message="Loading transactions..." />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchTransactions} />
      ) : transactions.length === 0 ? (
        <EmptyState title="No transactions found" description="Try adjusting your filters or add a new transaction." action={<button onClick={() => setShowAdd(true)} className="btn-primary text-sm">Add Transaction</button>} />
      ) : (
        <div className="card overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#f7f8fa] border-b border-[#e5e7eb]">
                <tr>
                  {['Date', 'Description', 'Category', 'Amount', 'Type', 'Method', ''].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-[#5C5C5C] uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5e7eb]">
                {paginated.map((tx) => (
                  <tr key={tx.id} className="hover:bg-[#f7f8fa] transition-colors">
                    <td className="px-4 py-3 text-[#9E9E9E] whitespace-nowrap">{formatDate(tx.date)}</td>
                    <td className="px-4 py-3 text-[#063737] font-medium max-w-[200px] truncate">{tx.description}</td>
                    <td className="px-4 py-3"><CategoryBadge category={tx.category} /></td>
                    <td className={`px-4 py-3 font-semibold whitespace-nowrap ${typeColorClass(tx.type)}`}>
                      {tx.type === 'income' || tx.type === 'scholarship' ? '+' : tx.type === 'savings' ? '→' : '−'}{formatINR(tx.amount)}
                    </td>
                    <td className="px-4 py-3"><CategoryBadge type={tx.type} /></td>
                    <td className="px-4 py-3 text-[#9E9E9E] capitalize">{tx.paymentMethod.replace('_', ' ')}</td>
                    <td className="px-4 py-3">
                      <button onClick={() => setDeleteId(tx.id)} className="p-1.5 rounded hover:bg-red-50 text-[#E8C9CF] hover:text-red-600 transition-colors" aria-label={`Delete ${tx.description}`}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {/* Pagination */}
          {totalPages > 1 && (
            <div className="px-4 py-3 border-t border-[#e5e7eb] flex items-center justify-between text-sm text-[#9E9E9E]">
              <span>Page {page} of {totalPages}</span>
              <div className="flex gap-2">
                <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="btn-secondary text-xs disabled:opacity-40 py-1">Previous</button>
                <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)} className="btn-secondary text-xs disabled:opacity-40 py-1">Next</button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Add Transaction Modal */}
      <Modal open={showAdd} onClose={() => { setShowAdd(false); reset(); }} title="Add Transaction" size="md">
        <form onSubmit={handleSubmit(onAddSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Amount (₹)</label>
              <input type="number" step="0.01" {...register('amount')} className="input" placeholder="0" />
              {errors.amount && <p className="text-xs text-red-600 mt-1">{errors.amount.message}</p>}
            </div>
            <div>
              <label className="label">Date</label>
              <input type="date" {...register('date')} className="input" />
              {errors.date && <p className="text-xs text-red-600 mt-1">{errors.date.message}</p>}
            </div>
          </div>
          <div>
            <label className="label">Description</label>
            <input type="text" {...register('description')} className="input" placeholder="What was this for?" />
            {errors.description && <p className="text-xs text-red-600 mt-1">{errors.description.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Category</label>
              <select {...register('category')} className="input">
                {CATEGORIES.map((c) => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Type</label>
              <select {...register('type')} className="input">
                {TYPES.map((t) => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Payment Method</label>
              <select {...register('paymentMethod')} className="input">
                {PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m.replace('_', ' ').toUpperCase()}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Source (optional)</label>
              <input type="text" {...register('source')} className="input" placeholder="e.g. Freelance" />
            </div>
          </div>
          <div>
            <label className="label">Notes (optional)</label>
            <textarea {...register('notes')} className="input" rows={2} placeholder="Any additional notes..." />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => { setShowAdd(false); reset(); }} className="btn-secondary text-sm">Cancel</button>
            <button type="submit" className="btn-primary text-sm">Add Transaction</button>
          </div>
        </form>
      </Modal>

      <ConfirmationDialog
        open={!!deleteId}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteId(null)}
        title="Delete Transaction"
        description="Are you sure you want to delete this transaction? This action cannot be undone."
        confirmLabel="Delete"
        danger
      />
    </div>
  );
}

import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Plus, Receipt, Wallet } from 'lucide-react'
import {
  BarComparisonChart,
  Button,
  ChartCard,
  DatePicker,
  Input,
  KpiCard,
  Modal,
  Select,
  Table,
  useToast,
  type TableColumn,
} from '@/design-system'
import { ApiError } from '@/types/api'
import { expenseService } from './expenseService'
import type { ExpenseCategory, ExpenseRecord, ExpenseReport } from './types'

const EXPENSE_CATEGORIES: Array<{ label: string; value: ExpenseCategory }> = [
  { label: 'STAFF_SALARIES', value: 'STAFF_SALARIES' },
  { label: 'ELECTRICITY', value: 'ELECTRICITY' },
  { label: 'MAINTENANCE', value: 'MAINTENANCE' },
  { label: 'DECORATION_EXPENSES', value: 'DECORATION_EXPENSES' },
  { label: 'OTHER', value: 'OTHER' },
]

function toIsoDate(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function ExpensesWorkspace() {
  const { toast } = useToast()

  const [expenses, setExpenses] = useState<ExpenseRecord[]>([])
  const [report, setReport] = useState<ExpenseReport | null>(null)
  const [categoryFilter, setCategoryFilter] = useState<ExpenseCategory | ''>('')
  const [loading, setLoading] = useState(true)

  const [modalOpen, setModalOpen] = useState(false)
  const [category, setCategory] = useState<ExpenseCategory>('STAFF_SALARIES')
  const [amount, setAmount] = useState('')
  const [expenseDate, setExpenseDate] = useState<Date | null>(new Date())
  const [description, setDescription] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const loadExpenses = useCallback(async () => {
    setLoading(true)
    try {
      const [list, rep] = await Promise.all([
        expenseService.listExpenses({ category: categoryFilter }),
        expenseService.getReport(),
      ])
      setExpenses(list)
      setReport(rep)
    } catch (err) {
      toast({
        title: 'Failed to load expenses',
        description: err instanceof ApiError ? err.message : 'Error',
        variant: 'error',
      })
    } finally {
      setLoading(false)
    }
  }, [categoryFilter, toast])

  useEffect(() => {
    void loadExpenses()
  }, [loadExpenses])

  const handleRecordExpense = async (e: FormEvent) => {
    e.preventDefault()
    if (!expenseDate) return
    setSubmitting(true)
    try {
      await expenseService.createExpense({
        category,
        amount: Number(amount),
        expense_date: toIsoDate(expenseDate),
        description: description.trim(),
      })
      toast({
        title: 'Operating Expense Recorded',
        description: 'Saved separately from customer payment collections.',
        variant: 'success',
      })
      setModalOpen(false)
      setAmount('')
      setDescription('')
      void loadExpenses()
    } catch (err) {
      toast({
        title: 'Could not record expense',
        description: err instanceof ApiError ? err.message : 'Error',
        variant: 'error',
      })
    } finally {
      setSubmitting(false)
    }
  }

  const columns: TableColumn<ExpenseRecord>[] = [
    { key: 'date', header: 'Date', render: (e) => e.expense_date },
    {
      key: 'category',
      header: 'Category',
      render: (e) => (
        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
          {e.category}
        </span>
      ),
    },
    { key: 'description', header: 'Description', render: (e) => e.description },
    {
      key: 'recorded_by',
      header: 'Recorded By',
      render: (e) => e.recorded_by_name,
    },
    {
      key: 'amount',
      header: 'Amount',
      align: 'right',
      render: (e) => (
        <span className="font-semibold text-rose-700">
          ₹{e.amount.toLocaleString()}
        </span>
      ),
    },
  ]

  const chartData = (report?.by_category ?? []).map((item) => ({
    category: item.category.replace('_', ' '),
    amount: item.total_amount,
  }))

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4">
        <div className="w-64">
          <Select
            label="Filter by Category"
            value={categoryFilter}
            onChange={(e) =>
              setCategoryFilter(e.target.value as ExpenseCategory | '')
            }
            options={[
              { label: 'All Categories', value: '' },
              ...EXPENSE_CATEGORIES,
            ]}
          />
        </div>

        <Button
          variant="primary"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={() => setModalOpen(true)}
        >
          Record Expense
        </Button>
      </div>

      {report && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-4">
            <KpiCard
              title="Total Operating Expenses"
              value={`₹${report.total_expenses.toLocaleString()}`}
              subtitle="Isolated from payment collections"
              icon={<Wallet className="h-4 w-4" />}
            />
            <KpiCard
              title="Total Expense Entries"
              value={report.total_entries}
              icon={<Receipt className="h-4 w-4" />}
            />
          </div>

          <ChartCard
            title="Expenses by Category"
            subtitle="Complete admin operating expense breakdown"
            className="lg:col-span-2"
          >
            <BarComparisonChart
              data={chartData}
              xKey="category"
              yKey="amount"
            />
          </ChartCard>
        </div>
      )}

      <Table
        columns={columns}
        data={expenses}
        getRowKey={(e) => e.id}
        loading={loading}
        emptyTitle="No expenses recorded"
        emptyDescription="Record staff salaries, electricity, maintenance, or decoration costs."
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        size="md"
        title="Record Operating Expense"
      >
        <form onSubmit={handleRecordExpense} className="space-y-4">
          <Select
            label="Expense Category"
            value={category}
            onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
            options={EXPENSE_CATEGORIES}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Amount (₹)"
              type="number"
              min={0.01}
              step="0.01"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
            <DatePicker
              label="Expense Date"
              required
              value={expenseDate}
              onChange={setExpenseDate}
            />
          </div>
          <Input
            label="Description"
            required
            placeholder="Monthly electricity bill, staff payroll..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={submitting}>
              Save Expense
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

export type ExpenseCategory =
  | 'STAFF_SALARIES'
  | 'ELECTRICITY'
  | 'MAINTENANCE'
  | 'DECORATION_EXPENSES'
  | 'OTHER'

export interface ExpenseRecord {
  id: string
  category: ExpenseCategory
  amount: number
  expense_date: string
  description: string
  recorded_by: string
  recorded_by_name: string
  created_at: string
}

export interface ExpenseCategoryBreakdown {
  category: ExpenseCategory
  total_amount: number
  entry_count: number
}

export interface ExpenseReport {
  total_expenses: number
  total_entries: number
  by_category: ExpenseCategoryBreakdown[]
}

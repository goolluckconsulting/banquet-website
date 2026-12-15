import { apiClient } from '@/services/apiClient'
import type {
  ExpenseCategory,
  ExpenseRecord,
  ExpenseReport,
} from './types'

export const expenseService = {
  listExpenses: (filters?: {
    category?: ExpenseCategory | ''
    date_from?: string
    date_to?: string
  }) => {
    const params = new URLSearchParams()
    if (filters?.category) params.set('category', filters.category)
    if (filters?.date_from) params.set('date_from', filters.date_from)
    if (filters?.date_to) params.set('date_to', filters.date_to)
    const qs = params.toString()
    return apiClient.get<ExpenseRecord[]>(`/expenses${qs ? `?${qs}` : ''}`)
  },

  createExpense: (payload: {
    category: ExpenseCategory
    amount: number
    expense_date: string
    description: string
  }) => apiClient.post<ExpenseRecord>('/expenses', payload),

  getReport: (filters?: { date_from?: string; date_to?: string }) => {
    const params = new URLSearchParams()
    if (filters?.date_from) params.set('date_from', filters.date_from)
    if (filters?.date_to) params.set('date_to', filters.date_to)
    const qs = params.toString()
    return apiClient.get<ExpenseReport>(`/expenses/report${qs ? `?${qs}` : ''}`)
  },
}

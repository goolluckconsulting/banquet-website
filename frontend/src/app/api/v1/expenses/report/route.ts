import { NextResponse, type NextRequest } from 'next/server'
import { requireAuth } from '@/server/auth'
import { query } from '@/server/db'
import { roundCurrency } from '@/server/domain'
import { handleApiError } from '@/server/errors'

export async function GET(req: NextRequest) {
  try {
    await requireAuth(req, 'revenue_reports_view')
    const sp = req.nextUrl.searchParams
    const dateFrom = sp.get('date_from')?.trim() || ''
    const dateTo = sp.get('date_to')?.trim() || ''

    const conds = ['1=1']
    const params: unknown[] = []
    if (dateFrom) {
      params.push(dateFrom)
      conds.push(`expense_date >= $${params.length}::date`)
    }
    if (dateTo) {
      params.push(dateTo)
      conds.push(`expense_date <= $${params.length}::date`)
    }

    const rows = await query<{
      category: string
      total_amount: number
      entry_count: string
    }>(
      `SELECT category::text AS category, COALESCE(SUM(amount), 0)::float8 AS total_amount, COUNT(*)::text AS entry_count
       FROM expenses
       WHERE ${conds.join(' AND ')}
       GROUP BY category
       ORDER BY total_amount DESC`,
      params,
    )

    const by_category = rows.map((r) => ({
      category: r.category,
      total_amount: r.total_amount,
      entry_count: Number(r.entry_count),
    }))

    return NextResponse.json({
      total_expenses: roundCurrency(
        by_category.reduce((acc, c) => acc + c.total_amount, 0),
      ),
      total_entries: by_category.reduce((acc, c) => acc + c.entry_count, 0),
      by_category,
    })
  } catch (err) {
    return handleApiError(err)
  }
}

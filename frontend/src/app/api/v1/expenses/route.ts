import { NextResponse, type NextRequest } from 'next/server'
import { requireAuth } from '@/server/auth'
import { query, queryOne } from '@/server/db'
import { roundCurrency } from '@/server/domain'
import { badRequest, handleApiError } from '@/server/errors'

export async function GET(req: NextRequest) {
  try {
    await requireAuth(req, 'revenue_reports_view')
    const sp = req.nextUrl.searchParams
    const category = sp.get('category')?.trim() || ''
    const dateFrom = sp.get('date_from')?.trim() || ''
    const dateTo = sp.get('date_to')?.trim() || ''

    const conds = ['1=1']
    const params: unknown[] = []
    if (category) {
      params.push(category)
      conds.push(`category = $${params.length}::expense_category`)
    }
    if (dateFrom) {
      params.push(dateFrom)
      conds.push(`expense_date >= $${params.length}::date`)
    }
    if (dateTo) {
      params.push(dateTo)
      conds.push(`expense_date <= $${params.length}::date`)
    }

    const rows = await query(
      `SELECT id, category::text AS category, amount::float8, expense_date::text AS expense_date,
              description, recorded_by, recorded_by_name, created_at
       FROM expenses
       WHERE ${conds.join(' AND ')}
       ORDER BY expense_date DESC, created_at DESC`,
      params,
    )
    return NextResponse.json(rows)
  } catch (err) {
    return handleApiError(err)
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAuth(req, 'services_settings_manage')
    const body = (await req.json()) as {
      category?: string
      amount?: number
      expense_date?: string
      description?: string
    }

    const amount = Number(body.amount ?? 0)
    const description = (body.description ?? '').trim()
    const expenseDate = (body.expense_date ?? '').trim()
    if (!Number.isFinite(amount) || amount <= 0) {
      throw badRequest('Expense amount must be greater than zero')
    }
    if (!description || !expenseDate) {
      throw badRequest('Expense date and description are required')
    }

    const created = await queryOne(
      `INSERT INTO expenses (category, amount, expense_date, description, recorded_by, recorded_by_name)
       VALUES ($1::expense_category, $2, $3::date, $4, $5, $6)
       RETURNING id, category::text AS category, amount::float8, expense_date::text AS expense_date,
                 description, recorded_by, recorded_by_name, created_at`,
      [
        body.category || 'OTHER',
        roundCurrency(amount),
        expenseDate,
        description,
        auth.id,
        auth.full_name,
      ],
    )
    return NextResponse.json(created, { status: 201 })
  } catch (err) {
    return handleApiError(err)
  }
}

import { useEffect, useState, type FormEvent } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { Button, Input, Modal, useToast } from '@/design-system'
import { ApiError } from '@/types/api'
import { paymentService } from './paymentService'

interface EditableTemplate {
  label: string
  percentage: string
  days_before_event: string
  is_at_booking: boolean
}

interface ScheduleConfigModalProps {
  open: boolean
  onClose: () => void
  onSaved: () => void
}

export function ScheduleConfigModal({
  open,
  onClose,
  onSaved,
}: ScheduleConfigModalProps) {
  const { toast } = useToast()
  const [rows, setRows] = useState<EditableTemplate[]>([])
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!open) return
    setError('')
    paymentService
      .getScheduleConfig()
      .then((items) => {
        setRows(
          items.map((i) => ({
            label: i.label,
            percentage: String(i.percentage),
            days_before_event: String(i.days_before_event),
            is_at_booking: i.is_at_booking,
          })),
        )
      })
      .catch(() => setRows([]))
  }, [open])

  const totalPct = rows.reduce((sum, r) => sum + (Number(r.percentage) || 0), 0)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (Math.abs(totalPct - 100) > 0.01) {
      setError(`Percentages must sum to 100% (currently ${totalPct.toFixed(1)}%).`)
      return
    }
    setError('')
    setSubmitting(true)
    try {
      await paymentService.updateScheduleConfig(
        rows.map((r) => ({
          label: r.label.trim(),
          percentage: Number(r.percentage),
          days_before_event: Number(r.days_before_event) || 0,
          is_at_booking: r.is_at_booking,
        })),
      )
      toast({
        title: 'Payment Schedule Updated',
        description: 'Default installment percentages saved for future bookings.',
        variant: 'success',
      })
      onSaved()
      onClose()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to save config')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title="Configure Default Payment Schedule"
      description="Admin settings for installment percentages (must sum to 100%) and due dates."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        <div className="space-y-3">
          {rows.map((row, idx) => (
            <div
              key={idx}
              className="grid grid-cols-1 items-end gap-3 rounded-xl border border-slate-200 p-3 sm:grid-cols-12"
            >
              <div className="sm:col-span-5">
                <Input
                  label="Installment Label"
                  required
                  value={row.label}
                  onChange={(e) =>
                    setRows((prev) =>
                      prev.map((r, i) =>
                        i === idx ? { ...r, label: e.target.value } : r,
                      ),
                    )
                  }
                />
              </div>
              <div className="sm:col-span-2">
                <Input
                  label="%"
                  type="number"
                  min={1}
                  max={100}
                  step="0.1"
                  required
                  value={row.percentage}
                  onChange={(e) =>
                    setRows((prev) =>
                      prev.map((r, i) =>
                        i === idx ? { ...r, percentage: e.target.value } : r,
                      ),
                    )
                  }
                />
              </div>
              <div className="sm:col-span-3">
                <Input
                  label="Days Before Event"
                  type="number"
                  min={0}
                  disabled={row.is_at_booking}
                  value={row.is_at_booking ? '0' : row.days_before_event}
                  onChange={(e) =>
                    setRows((prev) =>
                      prev.map((r, i) =>
                        i === idx
                          ? { ...r, days_before_event: e.target.value }
                          : r,
                      ),
                    )
                  }
                />
              </div>
              <div className="flex items-center justify-between gap-2 pb-2 sm:col-span-2">
                <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={row.is_at_booking}
                    onChange={(e) =>
                      setRows((prev) =>
                        prev.map((r, i) =>
                          i === idx
                            ? { ...r, is_at_booking: e.target.checked }
                            : r,
                        ),
                      )
                    }
                  />
                  <span>At booking</span>
                </label>
                {rows.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setRows((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="rounded p-1 text-rose-500 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            size="sm"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() =>
              setRows((prev) => [
                ...prev,
                {
                  label: 'Additional Installment',
                  percentage: '0',
                  days_before_event: '15',
                  is_at_booking: false,
                },
              ])
            }
          >
            Add Installment
          </Button>
          <span className="text-xs font-semibold text-slate-700">
            Total: {totalPct.toFixed(1)}%
          </span>
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
          <Button variant="outline" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={submitting}>
            Save Schedule Config
          </Button>
        </div>
      </form>
    </Modal>
  )
}

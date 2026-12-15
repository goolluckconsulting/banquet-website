import { AlertTriangle, Info, ShieldAlert } from 'lucide-react'
import { Button } from './Button'
import { Modal } from './Modal'
import { cn } from '../utils/cn'

export type ConfirmTone = 'danger' | 'warning' | 'info'

export interface ConfirmDialogProps {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  description: string
  confirmLabel?: string
  cancelLabel?: string
  tone?: ConfirmTone
  loading?: boolean
}

const TONE_CONFIG: Record<
  ConfirmTone,
  { icon: typeof AlertTriangle; badgeClass: string; buttonVariant: 'danger' | 'primary' }
> = {
  danger: {
    icon: ShieldAlert,
    badgeClass: 'bg-rose-50 text-rose-600 ring-rose-200',
    buttonVariant: 'danger',
  },
  warning: {
    icon: AlertTriangle,
    badgeClass: 'bg-amber-50 text-amber-600 ring-amber-200',
    buttonVariant: 'primary',
  },
  info: {
    icon: Info,
    badgeClass: 'bg-sky-50 text-sky-600 ring-sky-200',
    buttonVariant: 'primary',
  },
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'danger',
  loading = false,
}: ConfirmDialogProps) {
  const { icon: Icon, badgeClass, buttonVariant } = TONE_CONFIG[tone]

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="sm"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button
            variant={buttonVariant}
            onClick={onConfirm}
            loading={loading}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="flex items-start gap-4">
        <div
          className={cn(
            'flex h-10 w-10 shrink-0 items-center justify-center rounded-full ring-1',
            badgeClass,
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <h3 className="text-base font-semibold text-slate-900">{title}</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
            {description}
          </p>
        </div>
      </div>
    </Modal>
  )
}

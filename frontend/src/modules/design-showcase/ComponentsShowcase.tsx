import { useState } from 'react'
import { Search, Sparkles } from 'lucide-react'
import {
  Button,
  ConfirmDialog,
  DatePicker,
  EmptyState,
  Input,
  Modal,
  Select,
  Skeleton,
  SkeletonText,
  StatusBadge,
  TimePicker,
  useToast,
} from '@/design-system'

export function ComponentsShowcase() {
  const { toast } = useToast()
  const [date, setDate] = useState<Date | null>(new Date())
  const [time, setTime] = useState('18:00')
  const [modalOpen, setModalOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)

  return (
    <div className="mx-auto max-w-6xl space-y-8 p-6">
      {/* Buttons */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">Buttons</h2>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button variant="primary">Primary</Button>
          <Button variant="gold" leftIcon={<Sparkles className="h-4 w-4" />}>
            Champagne Gold
          </Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
          <Button variant="primary" loading>
            Loading
          </Button>
        </div>
      </section>

      {/* Form Controls */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">
          Inputs, Select, DatePicker &amp; TimePicker
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          <Input
            label="Search Venues"
            placeholder="Ballroom, Terrace..."
            leftIcon={<Search className="h-4 w-4" />}
          />
          <Select
            label="Hall Layout"
            placeholder="Select layout"
            options={[
              { label: 'Banquet Rounds', value: 'rounds' },
              { label: 'Theatre Seating', value: 'theatre' },
              { label: 'Cocktail Reception', value: 'cocktail' },
            ]}
          />
          <DatePicker label="Event Date" value={date} onChange={setDate} />
          <TimePicker label="Start Time" value={time} onChange={setTime} />
        </div>
      </section>

      {/* Status Badges */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">Status Badges</h2>
        <div className="mt-4 flex flex-wrap gap-2.5">
          <StatusBadge status="confirmed" />
          <StatusBadge status="pending" />
          <StatusBadge status="in_progress" />
          <StatusBadge status="completed" />
          <StatusBadge status="cancelled" />
          <StatusBadge status="active" />
          <StatusBadge status="draft" />
          <StatusBadge status="inactive" />
        </div>
      </section>

      {/* Modals & Toasts */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">
          Modals, Confirmation Dialogs &amp; Toasts
        </h2>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button variant="primary" onClick={() => setModalOpen(true)}>
            Open Modal
          </Button>
          <Button variant="danger" onClick={() => setConfirmOpen(true)}>
            Open Confirm Dialog
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              toast({
                title: 'Changes saved',
                description: 'Toast notification rendered with Framer Motion.',
                variant: 'success',
              })
            }
          >
            Trigger Success Toast
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              toast({
                title: 'Attention required',
                description: 'Sample warning notification.',
                variant: 'warning',
              })
            }
          >
            Trigger Warning Toast
          </Button>
        </div>
      </section>

      {/* Skeletons & Empty States */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-base font-semibold text-slate-900">
            Loading Skeletons
          </h2>
          <div className="mt-4 space-y-4">
            <Skeleton className="h-10 w-full" />
            <SkeletonText lines={3} />
          </div>
        </div>

        <EmptyState
          title="No Hall Media Uploaded"
          description="Upload high-resolution banquet hall photography once S3 storage is connected in a later phase."
          action={<Button variant="outline" size="sm">Upload Assets</Button>}
        />
      </section>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Reusable Modal"
        description="Supports ESC close, backdrop click, and responsive sizes."
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Close
            </Button>
            <Button variant="primary" onClick={() => setModalOpen(false)}>
              Done
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-600">
          This modal is ready for venue forms, inspection checklists, and
          detail previews across Public, Admin, and Staff interfaces.
        </p>
      </Modal>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false)
          toast({
            title: 'Confirmed',
            description: 'Confirmation dialog action completed.',
            variant: 'info',
          })
        }}
        title="Archive Venue?"
        description="This venue will be hidden from the public catalog until reactivated."
        confirmLabel="Archive"
      />
    </div>
  )
}

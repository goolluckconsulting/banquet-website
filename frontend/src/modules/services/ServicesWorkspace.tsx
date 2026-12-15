import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Edit3, Plus } from 'lucide-react'
import {
  Button,
  Input,
  Modal,
  Select,
  StatusBadge,
  Table,
  useToast,
  type TableColumn,
} from '@/design-system'
import { bookingService } from '@/modules/bookings/bookingService'
import type { Booking } from '@/modules/bookings/types'
import { ApiError } from '@/types/api'
import { serviceCatalogService } from './serviceCatalogService'
import type {
  BookingServiceItem,
  ServiceCatalogItem,
  ServiceCategory,
} from './types'

const CATEGORY_OPTIONS: Array<{ label: string; value: ServiceCategory }> = [
  { label: 'CATERING', value: 'CATERING' },
  { label: 'DJ', value: 'DJ' },
  { label: 'DECORATION', value: 'DECORATION' },
  { label: 'WATER', value: 'WATER' },
  { label: 'OTHER', value: 'OTHER' },
]

export function ServicesWorkspace() {
  const { toast } = useToast()

  const [services, setServices] = useState<ServiceCatalogItem[]>([])
  const [bookings, setBookings] = useState<Booking[]>([])
  const [selectedBookingId, setSelectedBookingId] = useState('')
  const [bookingServices, setBookingServices] = useState<BookingServiceItem[]>([])
  const [loading, setLoading] = useState(true)

  // Catalog Modal
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<ServiceCatalogItem | null>(null)
  const [name, setName] = useState('')
  const [category, setCategory] = useState<ServiceCategory>('CATERING')
  const [description, setDescription] = useState('')
  const [defaultPrice, setDefaultPrice] = useState('0')
  const [isIncludedDefault, setIsIncludedDefault] = useState(false)

  // Attach to Booking Snapshot Modal
  const [attachOpen, setAttachOpen] = useState(false)
  const [attachServiceId, setAttachServiceId] = useState('')
  const [billingType, setBillingType] = useState<'INCLUDED' | 'EXTRA'>('EXTRA')
  const [agreedPrice, setAgreedPrice] = useState('')
  const [quantity, setQuantity] = useState('1')

  const loadAll = useCallback(async () => {
    setLoading(true)
    try {
      const [sList, bList] = await Promise.all([
        serviceCatalogService.listServices(),
        bookingService.listBookings(),
      ])
      setServices(sList)
      const activeBookings = bList.filter((b) => b.status !== 'CANCELLED')
      setBookings(activeBookings)
      if (activeBookings.length > 0 && !selectedBookingId) {
        setSelectedBookingId(activeBookings[0].id)
      }
    } catch (err) {
      toast({
        title: 'Failed to load services',
        description: err instanceof ApiError ? err.message : 'Error',
        variant: 'error',
      })
    } finally {
      setLoading(false)
    }
  }, [selectedBookingId, toast])

  useEffect(() => {
    void loadAll()
  }, [loadAll])

  useEffect(() => {
    if (!selectedBookingId) return
    serviceCatalogService
      .listBookingServices(selectedBookingId)
      .then(setBookingServices)
      .catch(() => setBookingServices([]))
  }, [selectedBookingId])

  const openCreate = () => {
    setEditing(null)
    setName('')
    setCategory('CATERING')
    setDescription('')
    setDefaultPrice('0')
    setIsIncludedDefault(false)
    setModalOpen(true)
  }

  const openEdit = (item: ServiceCatalogItem) => {
    setEditing(item)
    setName(item.name)
    setCategory(item.category)
    setDescription(item.description ?? '')
    setDefaultPrice(String(item.default_price))
    setIsIncludedDefault(item.is_included_default)
    setModalOpen(true)
  }

  const handleSaveService = async (e: FormEvent) => {
    e.preventDefault()
    try {
      if (editing) {
        await serviceCatalogService.updateService(editing.id, {
          name,
          category,
          description: description || undefined,
          default_price: Number(defaultPrice),
          is_included_default: isIncludedDefault,
          is_active: editing.is_active,
        })
        toast({
          title: 'Service Updated',
          description: 'Old booking agreed prices remain preserved.',
          variant: 'success',
        })
      } else {
        await serviceCatalogService.createService({
          name,
          category,
          description: description || undefined,
          default_price: Number(defaultPrice),
          is_included_default: isIncludedDefault,
        })
        toast({ title: 'Service Added', variant: 'success' })
      }
      setModalOpen(false)
      void loadAll()
    } catch (err) {
      toast({
        title: 'Could not save service',
        description: err instanceof ApiError ? err.message : 'Error',
        variant: 'error',
      })
    }
  }

  const handleToggleStatus = async (item: ServiceCatalogItem) => {
    try {
      await serviceCatalogService.updateStatus(item.id, !item.is_active)
      void loadAll()
    } catch (err) {
      toast({
        title: 'Status update failed',
        description: err instanceof ApiError ? err.message : 'Error',
        variant: 'error',
      })
    }
  }

  const handleAttachService = async (e: FormEvent) => {
    e.preventDefault()
    if (!selectedBookingId || !attachServiceId) return
    try {
      await serviceCatalogService.attachToBooking(selectedBookingId, {
        service_id: attachServiceId,
        billing_type: billingType,
        agreed_price: agreedPrice ? Number(agreedPrice) : undefined,
        quantity: Number(quantity) || 1,
      })
      toast({
        title: 'Service Snapshot Attached',
        description: 'Agreed price is locked on this booking.',
        variant: 'success',
      })
      setAttachOpen(false)
      const updated = await serviceCatalogService.listBookingServices(selectedBookingId)
      setBookingServices(updated)
    } catch (err) {
      toast({
        title: 'Attach failed',
        description: err instanceof ApiError ? err.message : 'Error',
        variant: 'error',
      })
    }
  }

  const catalogColumns: TableColumn<ServiceCatalogItem>[] = [
    {
      key: 'name',
      header: 'Service',
      render: (s) => (
        <div>
          <p className="font-medium text-slate-900">{s.name}</p>
          {s.description && (
            <p className="text-xs text-slate-500">{s.description}</p>
          )}
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      render: (s) => (
        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
          {s.category}
        </span>
      ),
    },
    {
      key: 'type',
      header: 'Default Mode',
      render: (s) => (s.is_included_default ? 'Included' : 'Extra Paid'),
    },
    {
      key: 'price',
      header: 'Default Price',
      align: 'right',
      render: (s) => `₹${s.default_price.toLocaleString()}`,
    },
    {
      key: 'status',
      header: 'Status',
      render: (s) => (
        <StatusBadge status={s.is_active ? 'active' : 'inactive'} />
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (s) => (
        <div className="flex justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={() => openEdit(s)}>
            <Edit3 className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void handleToggleStatus(s)}
          >
            {s.is_active ? 'Deactivate' : 'Activate'}
          </Button>
        </div>
      ),
    },
  ]

  const snapshotColumns: TableColumn<BookingServiceItem>[] = [
    {
      key: 'name',
      header: 'Service Snapshot',
      render: (i) => (
        <div>
          <p className="font-medium text-slate-900">{i.service_name}</p>
          <p className="text-xs text-slate-500">{i.category}</p>
        </div>
      ),
    },
    {
      key: 'billing',
      header: 'Type',
      render: (i) => (
        <StatusBadge
          status={i.billing_type === 'INCLUDED' ? 'confirmed' : 'pending'}
          label={i.billing_type}
        />
      ),
    },
    { key: 'qty', header: 'Qty', align: 'right', render: (i) => i.quantity },
    {
      key: 'agreed',
      header: 'Agreed Price (Locked)',
      align: 'right',
      render: (i) => `₹${i.agreed_price.toLocaleString()}`,
    },
  ]

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Services Catalog
            </h2>
            <p className="text-xs text-slate-500">
              Manage Catering, DJ, Decoration, Water &amp; Other services.
              Updating default prices never alters existing booking snapshots.
            </p>
          </div>
          <Button
            variant="primary"
            size="sm"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={openCreate}
          >
            Add Service
          </Button>
        </div>

        <Table
          columns={catalogColumns}
          data={services}
          getRowKey={(s) => s.id}
          loading={loading}
        />
      </div>

      {/* Booking Agreed Price Snapshots */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="w-full max-w-md">
            <Select
              label="Booking Service Snapshots (Preserved Agreed Pricing)"
              placeholder="Select booking"
              value={selectedBookingId}
              onChange={(e) => setSelectedBookingId(e.target.value)}
              options={bookings.map((b) => ({
                label: `${b.booking_number} · ${b.customer_name}`,
                value: b.id,
              }))}
            />
          </div>

          {selectedBookingId && (
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={() => {
                const firstActive = services.find((s) => s.is_active)
                setAttachServiceId(firstActive?.id ?? '')
                setBillingType('EXTRA')
                setAgreedPrice(
                  firstActive ? String(firstActive.default_price) : '0',
                )
                setQuantity('1')
                setAttachOpen(true)
              }}
            >
              Attach Service to Booking
            </Button>
          )}
        </div>

        <Table
          columns={snapshotColumns}
          data={bookingServices}
          getRowKey={(i) => i.id}
          emptyTitle="No service snapshots attached yet"
          emptyDescription="Attach an included or extra service with custom agreed pricing."
        />
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        size="md"
        title={editing ? 'Edit Service' : 'Create Service'}
      >
        <form onSubmit={handleSaveService} className="space-y-4">
          <Input
            label="Service Name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value as ServiceCategory)}
              options={CATEGORY_OPTIONS}
            />
            <Input
              label="Default Price (₹)"
              type="number"
              min={0}
              step="0.01"
              required
              value={defaultPrice}
              onChange={(e) => setDefaultPrice(e.target.value)}
            />
          </div>
          <Input
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={isIncludedDefault}
              onChange={(e) => setIsIncludedDefault(e.target.checked)}
            />
            <span>Included by default in base hall package</span>
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save Service
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={attachOpen}
        onClose={() => setAttachOpen(false)}
        size="md"
        title="Attach Service Snapshot to Booking"
      >
        <form onSubmit={handleAttachService} className="space-y-4">
          <Select
            label="Active Service"
            value={attachServiceId}
            onChange={(e) => {
              const id = e.target.value
              setAttachServiceId(id)
              const found = services.find((s) => s.id === id)
              if (found) setAgreedPrice(String(found.default_price))
            }}
            options={services
              .filter((s) => s.is_active)
              .map((s) => ({
                label: `${s.name} (Default: ₹${s.default_price})`,
                value: s.id,
              }))}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Select
              label="Billing Type"
              value={billingType}
              onChange={(e) =>
                setBillingType(e.target.value as 'INCLUDED' | 'EXTRA')
              }
              options={[
                { label: 'EXTRA (Paid)', value: 'EXTRA' },
                { label: 'INCLUDED', value: 'INCLUDED' },
              ]}
            />
            <Input
              label="Agreed Price (₹)"
              type="number"
              min={0}
              step="0.01"
              value={agreedPrice}
              onChange={(e) => setAgreedPrice(e.target.value)}
            />
            <Input
              label="Quantity"
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setAttachOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Lock Agreed Price
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

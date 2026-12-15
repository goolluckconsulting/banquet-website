import { useCallback, useEffect, useMemo, useState } from 'react'
import { MapPin, Phone, Search } from 'lucide-react'
import { Button, Input, Table, useToast, type TableColumn } from '@/design-system'
import { bookingService } from '@/modules/bookings/bookingService'
import type { Customer } from '@/modules/bookings/types'
import { ApiError } from '@/types/api'

const PAGE_SIZE = 10

export function CustomersWorkspace() {
  const { toast } = useToast()
  const [customers, setCustomers] = useState<Customer[]>([])
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)

  const loadCustomers = useCallback(async () => {
    setLoading(true)
    try {
      const list = await bookingService.listCustomers()
      setCustomers(list)
    } catch (err) {
      toast({
        title: 'Failed to load customers',
        description: err instanceof ApiError ? err.message : 'Error',
        variant: 'error',
      })
    } finally {
      setLoading(false)
    }
  }, [toast])

  useEffect(() => {
    void loadCustomers()
  }, [loadCustomers])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return customers
    return customers.filter(
      (c) =>
        c.full_name.toLowerCase().includes(q) ||
        c.mobile.toLowerCase().includes(q) ||
        c.address.toLowerCase().includes(q),
    )
  }, [customers, search])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const paginated = useMemo(
    () => filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [filtered, page],
  )

  const columns: TableColumn<Customer>[] = [
    {
      key: 'name',
      header: 'Customer Name',
      sortable: true,
      sortValue: (c) => c.full_name,
      render: (c) => (
        <span className="font-semibold text-slate-900">{c.full_name}</span>
      ),
    },
    {
      key: 'mobile',
      header: 'Mobile',
      render: (c) => (
        <span className="inline-flex items-center gap-1.5 text-slate-700">
          <Phone className="h-3.5 w-3.5 text-slate-400" />
          {c.mobile}
        </span>
      ),
    },
    {
      key: 'address',
      header: 'Address',
      render: (c) => (
        <span className="inline-flex items-center gap-1.5 text-slate-600">
          <MapPin className="h-3.5 w-3.5 text-slate-400" />
          {c.address}
        </span>
      ),
    },
    {
      key: 'created_at',
      header: 'Added On',
      render: (c) => (
        <span className="text-xs text-slate-500">
          {new Date(c.created_at).toLocaleDateString()}
        </span>
      ),
    },
  ]

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4">
        <div className="w-full max-w-sm">
          <Input
            placeholder="Search customer name, mobile, address..."
            leftIcon={<Search className="h-4 w-4" />}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
          />
        </div>
        <span className="text-xs font-medium text-slate-500">
          Showing {paginated.length} of {filtered.length} customers
        </span>
      </div>

      <Table
        columns={columns}
        data={paginated}
        getRowKey={(c) => c.id}
        loading={loading}
        emptyTitle="No customers found"
        emptyDescription="Customers are automatically added when creating bookings."
      />

      {totalPages > 1 && (
        <div className="flex items-center justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </Button>
          <span className="text-xs text-slate-600">
            Page {page} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  )
}

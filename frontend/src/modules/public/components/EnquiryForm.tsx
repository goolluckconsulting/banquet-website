import { useState, type FormEvent } from 'react'
import { Phone, Send } from 'lucide-react'
import { Button, DatePicker, Input, Select, useToast } from '@/design-system'
import { BUSINESS_INFO } from '../data/banquetConfig'

export function EnquiryForm() {
  const { toast } = useToast()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [eventType, setEventType] = useState('')
  const [eventDate, setEventDate] = useState<Date | null>(null)
  const [guestCount, setGuestCount] = useState('')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !phone.trim()) {
      setError('Please enter your name and phone number so our team can call you.')
      return
    }
    setError('')
    toast({
      title: 'Enquiry Received',
      description: `Thank you, ${name}. Our venue concierge will call you on ${phone} shortly.`,
      variant: 'success',
      durationMs: 5000,
    })
    setName('')
    setPhone('')
    setEmail('')
    setEventType('')
    setEventDate(null)
    setGuestCount('')
    setNotes('')
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 border border-ivory-300 bg-ivory-50 p-6 shadow-[var(--shadow-luxury)]"
    >
      <div>
        <h3 className="font-serif text-2xl font-semibold text-charcoal-900">
          Request a Personal Callback
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-charcoal-700">
          All venue tours and date discussions are handled directly over phone
          by our senior hospitality team—no online payment required.
        </p>
      </div>

      {error && (
        <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="Full Name"
          surface="luxury"
          required
          placeholder="e.g. Aarav Sharma"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <Input
          label="Phone Number"
          surface="luxury"
          required
          type="tel"
          placeholder="+91 98XXX XXXXX"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="Email (Optional)"
          surface="luxury"
          type="email"
          placeholder="name@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Select
          label="Event Type"
          surface="luxury"
          placeholder="Select occasion"
          value={eventType}
          onChange={(e) => setEventType(e.target.value)}
          options={[
            { label: 'Wedding Ceremony', value: 'wedding' },
            { label: 'Grand Reception', value: 'reception' },
            { label: 'Engagement / Sangeet', value: 'engagement' },
            { label: 'Corporate Gala', value: 'corporate' },
            { label: 'Milestone Celebration', value: 'milestone' },
          ]}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <DatePicker
          label="Preferred Event Date"
          surface="luxury"
          value={eventDate}
          onChange={setEventDate}
          minDate={new Date()}
        />
        <Input
          label="Estimated Guests"
          surface="luxury"
          type="number"
          min={20}
          placeholder="e.g. 300"
          value={guestCount}
          onChange={(e) => setGuestCount(e.target.value)}
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="enquiry-notes"
          className="block text-sm font-medium text-charcoal-800"
        >
          Additional Notes
        </label>
        <textarea
          id="enquiry-notes"
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Preferred hall, decor theme, or best time to call..."
          className="w-full rounded-[var(--radius-control)] border border-ivory-300 bg-ivory-50 px-3 py-2 text-sm text-charcoal-900 placeholder:text-charcoal-700/50 focus:border-champagne-500 focus:outline-none focus:ring-2 focus:ring-champagne-500/25"
        />
      </div>

      <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
        <Button
          type="submit"
          variant="gold"
          size="md"
          rightIcon={<Send className="h-4 w-4" />}
          className="flex-1"
        >
          Send Enquiry
        </Button>
        <a href={BUSINESS_INFO.phoneHref} className="sm:w-auto">
          <Button
            type="button"
            variant="outline"
            size="md"
            fullWidth
            leftIcon={<Phone className="h-4 w-4" />}
          >
            Call {BUSINESS_INFO.phoneDisplay}
          </Button>
        </a>
      </div>
    </form>
  )
}

import type { Metadata } from 'next'
import { Mail, Phone, MapPin } from 'lucide-react'
import PageHeader from '@/components/PageHeader'
import ContactForm from '@/components/ContactForm'

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Reach Shipdons Logistics for sourcing requests, order questions, and delivery in Ghana.',
}

const CHANNELS = [
  { icon: Mail, label: 'Email', value: 'importscoop@gmail.com', href: 'mailto:importscoop@gmail.com' },
  { icon: Phone, label: 'Phone', value: '0267 608 944', href: 'tel:0267608944' },
  { icon: MapPin, label: 'Location', value: 'Accra, Ghana', href: null },
]

const HOURS = [
  { day: 'Monday — Friday', time: '09:00 — 18:00' },
  { day: 'Saturday', time: '10:00 — 16:00' },
  { day: 'Sunday', time: 'Closed' },
]

export default function ContactPage() {
  return (
    <>
      <PageHeader
        index="07"
        eyebrow="Get in touch"
        title="Talk To Us"
        description="Sourcing requests, order questions, delivery — send a message and we will come back to you."
        stamp="Accra · GH"
      />

      <div className="container mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
          {/* Channels */}
          <div className="space-y-5">
            <div className="rounded-md border border-ink-900/10 bg-white p-7 shadow-sm sm:p-8">
              <h2 className="text-2xl">Direct Lines</h2>

              <ul className="mt-7 space-y-6">
                {CHANNELS.map(({ icon: Icon, label, value, href }) => (
                  <li key={label} className="flex items-start gap-4">
                    <span className="mt-0.5 shrink-0 rounded-sm border border-ink-900/12 bg-fog p-2.5">
                      <Icon size={18} className="text-beacon-700" aria-hidden="true" />
                    </span>

                    <div className="min-w-0">
                      <p className="label-mono">{label}</p>
                      {href ? (
                        <a
                          href={href}
                          className="mt-1.5 block break-words font-mono text-sm text-ink-900 underline decoration-beacon-500 decoration-2 underline-offset-4 transition-colors hover:text-beacon-700"
                        >
                          {value}
                        </a>
                      ) : (
                        <p className="mt-1.5 font-mono text-sm text-ink-900">{value}</p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="on-ink rounded-md bg-ink-900 p-7 corrugated sm:p-8">
              <h2 className="text-2xl text-white">Office Hours</h2>

              <dl className="mt-6">
                {HOURS.map(({ day, time }) => (
                  <div
                    key={day}
                    className="flex justify-between gap-4 border-t border-white/10 py-3 font-mono text-xs uppercase tracking-tag"
                  >
                    <dt className="text-steel-500">{day}</dt>
                    <dd className="text-fog">{time}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {/* Form */}
          <div className="rounded-md border border-ink-900/10 bg-white p-7 shadow-sm sm:p-9">
            <h2 className="text-2xl">Send A Message</h2>
            <p className="mt-2.5 max-w-prose text-sm leading-relaxed text-steel-600">
              Tell us what you are after. Specification, quantity and timeline help most.
            </p>

            <div className="mt-8">
              <ContactForm />
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

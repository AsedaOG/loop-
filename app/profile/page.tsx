import type { Metadata } from 'next'
import { Mail } from 'lucide-react'
import PageHeader from '@/components/PageHeader'
import ProfileRegistration from '@/components/ProfileRegistration'

export const metadata: Metadata = {
  title: 'Create Profile',
  description:
    'Register once to receive your Shipdons Logistics Customer ID, then use it at every checkout.',
}

export default function ProfilePage() {
  return (
    <>
      <PageHeader
        index="08"
        eyebrow="Consignor registration"
        title="Create Your Profile"
        description="Register once. We email you a Customer ID, and that ID identifies you at every checkout from then on."
        stamp="One-time · Required"
      />

      <div className="container mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="mb-8 flex items-start gap-4 border-l-2 border-beacon-500 bg-beacon-50 p-5">
          <Mail className="mt-0.5 shrink-0 text-beacon-700" size={20} aria-hidden="true" />
          <div>
            <h2 className="font-mono text-xs font-semibold uppercase tracking-label text-beacon-700">
              Check your email after submitting
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-ink-900">
              Your <strong className="font-semibold">Customer ID</strong> arrives by email once you
              submit this form. Check your spam folder too — you cannot place an order without it.
            </p>
          </div>
        </div>

        <ProfileRegistration />
      </div>
    </>
  )
}

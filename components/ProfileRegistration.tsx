'use client'

import { useEffect, useState } from 'react'
import { CheckCircle2, Mail, ArrowRight } from 'lucide-react'
import Link from 'next/link'

/**
 * Customer registration is external: a Tally form writes straight into the
 * Airtable Customer Table and emails the customer their Customer ID.
 */
export default function ProfileRegistration() {
  const tallyFormUrl = process.env.NEXT_PUBLIC_TALLY_FORM_URL || ''
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    // Load Tally widget script
    const script = document.createElement('script')
    script.src = 'https://tally.so/widgets/embed.js'
    script.async = true
    document.body.appendChild(script)

    // Listen for Tally form submission
    const handleTallySubmit = () => {
      setSubmitted(true)
      // Scroll to top to show success message
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    window.addEventListener('Tally.FormSubmitted', handleTallySubmit)

    return () => {
      // Cleanup
      if (script.parentNode) {
        script.parentNode.removeChild(script)
      }
      window.removeEventListener('Tally.FormSubmitted', handleTallySubmit)
    }
  }, [])

  if (submitted) {
    return (
      <div
        className="animate-fade-in rounded-md border-2 border-beacon-500 bg-white p-8 text-center sm:p-12"
        role="status"
      >
        <CheckCircle2
          size={48}
          className="mx-auto text-beacon-500"
          strokeWidth={1.5}
          aria-hidden="true"
        />

        <h2 className="mt-6 text-4xl">Profile Registered</h2>

        <div className="mx-auto mt-8 max-w-sm rounded-sm border border-dashed border-ink-900/35 bg-paper-light p-6">
          <Mail size={22} className="mx-auto text-ink-900" aria-hidden="true" />
          <p className="label-mono mt-3">Check your email</p>
          <p className="mt-3 text-sm leading-relaxed text-steel-600">
            Your <strong className="font-semibold text-ink-900">Customer ID</strong> is on its way.
            Look in your inbox — and your spam folder.
          </p>
        </div>

        <p className="mx-auto mt-7 max-w-sm text-sm leading-relaxed text-steel-600">
          Use that ID at checkout to place orders and track your consignments.
        </p>

        <Link href="/" className="btn-beacon mt-8">
          Start Shopping
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    )
  }

  return (
    <div className="rounded-md border border-ink-900/10 bg-white p-5 shadow-sm sm:p-7">
      {tallyFormUrl ? (
        <iframe
          data-tally-src={tallyFormUrl}
          loading="lazy"
          width="100%"
          height="600"
          frameBorder="0"
          marginHeight={0}
          marginWidth={0}
          title="Customer registration form"
          className="rounded-sm"
        />
      ) : (
        <div className="border border-dashed border-steel-300 p-8 text-center">
          <h2 className="text-2xl">Form Not Configured</h2>
          <p className="mt-3 text-sm leading-relaxed text-steel-600">
            Add the Tally form URL to{' '}
            <code className="rounded-sm bg-fog px-1.5 py-0.5 font-mono text-xs text-ink-900">
              .env.local
            </code>
            :
          </p>
          <pre className="mt-5 overflow-x-auto rounded-sm bg-ink-900 p-4 text-left font-mono text-xs text-fog">
            NEXT_PUBLIC_TALLY_FORM_URL=your_tally_form_url_here
          </pre>
          <p className="mt-4 text-xs leading-relaxed text-steel-600">
            The form must be connected to the Airtable Customer Table.
          </p>
        </div>
      )}
    </div>
  )
}

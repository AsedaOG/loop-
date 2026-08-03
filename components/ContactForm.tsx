'use client'

import { Send } from 'lucide-react'
import { useState } from 'react'

const CONTACT_EMAIL = 'importscoop@gmail.com'

export default function ContactForm() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Create mailto link with form data
    const mailtoLink = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(formData.subject)}&body=${encodeURIComponent(
      `Name: ${formData.name}\nEmail: ${formData.email}\n\nMessage:\n${formData.message}`
    )}`
    window.location.href = mailtoLink
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="label-mono mb-2 block text-ink-900">
            Your name <span className="text-beacon-700">*</span>
          </label>
          <input
            id="name"
            type="text"
            required
            autoComplete="name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="field"
            placeholder="Ama Mensah"
          />
        </div>

        <div>
          <label htmlFor="email" className="label-mono mb-2 block text-ink-900">
            Your email <span className="text-beacon-700">*</span>
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            className="field"
            placeholder="you@example.com"
          />
        </div>
      </div>

      <div>
        <label htmlFor="subject" className="label-mono mb-2 block text-ink-900">
          Subject <span className="text-beacon-700">*</span>
        </label>
        <input
          id="subject"
          type="text"
          required
          value={formData.subject}
          onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
          className="field"
          placeholder="Sourcing request, order question, delivery"
        />
      </div>

      <div>
        <label htmlFor="message" className="label-mono mb-2 block text-ink-900">
          Message <span className="text-beacon-700">*</span>
        </label>
        <textarea
          id="message"
          required
          value={formData.message}
          onChange={(e) => setFormData({ ...formData, message: e.target.value })}
          className="field"
          placeholder="Product, quantity, target price, timeline — the more detail the faster we can quote."
          rows={7}
        />
      </div>

      <button type="submit" className="btn-beacon w-full sm:w-auto">
        <Send size={16} aria-hidden="true" />
        Send Message
      </button>

      <p className="text-xs leading-relaxed text-steel-600">
        This opens your email app with the message ready to send.
      </p>
    </form>
  )
}

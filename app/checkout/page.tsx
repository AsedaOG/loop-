'use client'

import { useCart } from '@/context/CartContext'
import { Suspense, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Loader2, Info, Truck, ArrowRight } from 'lucide-react'
import Barcode from '@/components/Barcode'

export default function CheckoutPage() {
  return (
    <Suspense fallback={null}>
      <CheckoutPageInner />
    </Suspense>
  )
}

function CheckoutPageInner() {
  const { cart, isLoaded, getTotalPrice, getTotalShipping, hasEstimateOnArrival, clearCart } = useCart()
  const router = useRouter()
  const searchParams = useSearchParams()
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [checkoutNumber, setCheckoutNumber] = useState<number | null>(null)
  const [formData, setFormData] = useState({
    customerId: '',
    email: '',
    comments: '',
  })

  // Returning from Paystack's hosted checkout: the redirect carries a
  // status query param instead of a normal form response.
  useEffect(() => {
    const status = searchParams.get('status')
    if (!status) return

    if (status === 'success') {
      const num = searchParams.get('checkoutNumber')
      setSuccess(true)
      setCheckoutNumber(num ? Number(num) : null)
      clearCart()
      setTimeout(() => {
        router.push('/')
      }, 8000)
    } else if (status === 'failed') {
      alert('Payment was not completed. Please try again.')
    }

    router.replace('/checkout')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams])

  const subtotal = getTotalPrice()
  const shippingCost = getTotalShipping()
  const showEstimateMessage = hasEstimateOnArrival()
  const grandTotal = subtotal + shippingCost

  // Get list of items with estimate-on-arrival shipping
  const estimateItems = cart.filter(item =>
    item.includeShip?.toLowerCase().includes('estimate')
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch('/api/paystack/initialize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customerId: formData.customerId,
          email: formData.email,
          comments: formData.comments,
          products: cart.map((item) => ({
            productId: item.id, // Airtable record ID for linked record
            productName: item.name,
            quantity: item.quantity,
            price: item.price,
            includeShip: item.includeShip,
            shipping: item.shipping,
            colour: item.selectedColour,
          })),
        }),
      })

      const data = await response.json()

      if (response.ok) {
        // Full navigation - cart stays in localStorage until Paystack
        // redirects back to /api/paystack/callback on success.
        window.location.href = data.authorizationUrl
      } else {
        alert(data.error || 'Failed to start payment. Please try again.')
        setLoading(false)
      }
    } catch (error) {
      console.error('Error starting payment:', error)
      alert('An error occurred. Please try again.')
      setLoading(false)
    }
  }

  // Wait for the cart to hydrate from localStorage before deciding it's empty,
  // otherwise a hard reload of /checkout always bounces back to /cart.
  if (!isLoaded && !success) {
    return null
  }

  if (cart.length === 0 && !success) {
    router.push('/cart')
    return null
  }

  if (success) {
    return (
      <div className="container mx-auto px-4 py-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-lg text-center">
          <p className="eyebrow mb-8 justify-center">
            <span className="eyebrow-num">05</span>
            <span>Consignment accepted</span>
          </p>

          <h1 className="text-5xl sm:text-6xl">Order Stamped</h1>

          {checkoutNumber && (
            <div className="mt-10 inline-block animate-stamp-in border-[3px] border-beacon-500 px-10 py-6">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-stencil text-beacon-700">
                Checkout No.
              </p>
              <p className="mt-1 font-display text-6xl font-black leading-none text-ink-900">
                {checkoutNumber}
              </p>
            </div>
          )}

          <div className="mx-auto mt-10 max-w-sm rounded-sm border border-dashed border-ink-900/35 bg-paper-light p-5">
            <Barcode seed={`order-${checkoutNumber ?? 0}`} className="mb-4" />
            <p className="text-sm leading-relaxed text-steel-600">
              Save this number — it identifies your consignment in every message from us.
            </p>
          </div>

          <p className="mt-8 text-sm leading-relaxed text-steel-600">
            Your order is in. We will confirm sourcing and shipping shortly.
          </p>

          <Link href="/" className="btn-ink mt-8">
            Back to Catalogue
            <ArrowRight size={16} aria-hidden="true" />
          </Link>

          <p className="mt-6 font-mono text-[10px] uppercase tracking-label text-steel-600">
            Returning to home shortly
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="mb-10">
        <p className="eyebrow mb-5 max-w-xs">
          <span className="eyebrow-num">05</span>
          <span>Dispatch</span>
        </p>
        <h1 className="text-4xl sm:text-5xl">Checkout</h1>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Form */}
        <div className="rounded-md border border-ink-900/10 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-2xl">Consignor Details</h2>

          <div className="mt-6 border-l-2 border-beacon-500 bg-beacon-50 p-4">
            <p className="flex items-start gap-2.5 text-sm leading-relaxed text-ink-900">
              <Info className="mt-0.5 shrink-0 text-beacon-700" size={17} aria-hidden="true" />
              <span>
                <strong className="font-semibold">No Customer ID yet?</strong> Register once and we
                email you an ID to use at every checkout.
              </span>
            </p>
            <Link href="/profile" className="btn-ink mt-4 px-4 py-2.5">
              Create Profile
            </Link>
          </div>

          <form onSubmit={handleSubmit} className="mt-8 space-y-6">
            <div>
              <label htmlFor="customerId" className="label-mono mb-2 block text-ink-900">
                Customer ID <span className="text-beacon-700">*</span>
              </label>
              <input
                id="customerId"
                type="text"
                required
                value={formData.customerId}
                onChange={(e) => setFormData({ ...formData, customerId: e.target.value })}
                className="field font-mono tracking-tag"
                placeholder="e.g. CUS-0142"
              />
              <p className="mt-2 text-xs leading-relaxed text-steel-600">
                Sent to you by email when you created your profile.
              </p>
            </div>

            <div>
              <label htmlFor="email" className="label-mono mb-2 block text-ink-900">
                Email <span className="text-beacon-700">*</span>
              </label>
              <input
                id="email"
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="field"
                placeholder="you@example.com"
              />
              <p className="mt-2 text-xs leading-relaxed text-steel-600">
                Your payment receipt goes here.
              </p>
            </div>

            <div>
              <label htmlFor="comments" className="label-mono mb-2 block text-ink-900">
                Instructions
              </label>
              <textarea
                id="comments"
                value={formData.comments}
                onChange={(e) => setFormData({ ...formData, comments: e.target.value })}
                className="field"
                placeholder="Colours, sizes, delivery notes, anything we should know"
                rows={5}
              />
            </div>

            <button type="submit" disabled={loading} className="btn-beacon w-full">
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={16} aria-hidden="true" />
                  Redirecting to Paystack
                </>
              ) : (
                <>
                  Pay GH₵ {grandTotal.toFixed(2)}
                  <ArrowRight size={16} aria-hidden="true" />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Waybill */}
        <div className="rounded-sm border border-dashed border-ink-900/35 bg-paper-light p-6 shadow-md sm:p-8">
          <div className="flex items-baseline justify-between">
            <h2 className="text-2xl">Manifest</h2>
            <span className="font-mono text-[10px] uppercase tracking-label text-steel-600">
              {cart.length} {cart.length === 1 ? 'line' : 'lines'}
            </span>
          </div>

          <Barcode seed={`checkout-${cart.length}-${subtotal}`} className="my-5" />

          <ul className="space-y-3.5">
            {cart.map((item) => (
              <li key={`${item.id}-${item.selectedColour ?? 'none'}`} className="border-b border-dashed border-ink-900/15 pb-3.5">
                <div className="flex justify-between gap-4">
                  <p className="text-sm leading-snug text-ink-900">
                    {item.name}
                    <span className="ml-1.5 font-mono text-xs text-steel-600">
                      ×{item.quantity}
                    </span>
                    {item.selectedColour && (
                      <span className="ml-1.5 font-mono text-xs text-steel-600">
                        ({item.selectedColour})
                      </span>
                    )}
                  </p>
                  <p className="whitespace-nowrap font-mono text-sm font-semibold text-ink-900">
                    GH₵ {(item.price * item.quantity).toFixed(2)}
                  </p>
                </div>

                {item.includeShip?.toLowerCase().includes('estimate') ? (
                  <p className="mt-1.5 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-tag text-beacon-700">
                    <Truck size={11} aria-hidden="true" />
                    Estimate on arrival
                  </p>
                ) : item.shipping && item.shipping > 0 ? (
                  <p className="mt-1.5 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-tag text-steel-600">
                    <Truck size={11} aria-hidden="true" />
                    Ship GH₵ {(item.shipping * item.quantity).toFixed(2)}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>

          <dl className="mt-5 space-y-3 font-mono text-sm">
            <div className="flex justify-between text-steel-600">
              <dt>Subtotal</dt>
              <dd className="text-ink-900">GH₵ {subtotal.toFixed(2)}</dd>
            </div>
            <div className="flex justify-between text-steel-600">
              <dt>Shipping</dt>
              <dd className="text-ink-900">
                {shippingCost > 0 ? `GH₵ ${shippingCost.toFixed(2)}` : 'Included'}
              </dd>
            </div>
          </dl>

          {showEstimateMessage && (
            <div className="mt-4 border-l-2 border-beacon-500 bg-beacon-50 p-3">
              <p className="flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-label text-beacon-700">
                <Truck size={12} aria-hidden="true" />
                Estimate on arrival
              </p>
              <ul className="mt-2 space-y-1 text-xs leading-relaxed text-steel-600">
                {estimateItems.map((item) => (
                  <li key={`${item.id}-${item.selectedColour ?? 'none'}`}>
                    {item.name} ×{item.quantity}
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-[11px] leading-relaxed text-steel-600">
                Quoted once landed. Not included in the total below.
              </p>
            </div>
          )}

          <div className="mt-5 border-t border-dashed border-ink-900/30 pt-4">
            <div className="flex items-end justify-between">
              <span className="label-mono">Total</span>
              <span className="font-mono text-2xl font-bold text-ink-900">
                GH₵ {grandTotal.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

'use client'

import { useCart } from '@/context/CartContext'
import { Trash2, Plus, Minus, ShoppingBag, Truck, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import CartItemImage from '@/components/CartItemImage'
import Barcode from '@/components/Barcode'

export default function CartPage() {
  const { cart, removeFromCart, updateQuantity, clearCart, getTotalPrice, getTotalShipping, hasEstimateOnArrival } = useCart()

  const subtotal = getTotalPrice()
  const shippingCost = getTotalShipping()
  const showEstimateMessage = hasEstimateOnArrival()
  const grandTotal = subtotal + shippingCost

  // Get list of items with estimate-on-arrival shipping
  const estimateItems = cart.filter(item =>
    item.includeShip?.toLowerCase().includes('estimate')
  )

  const handleClearCart = () => {
    if (confirm('Are you sure you want to clear all items from your cart?')) {
      clearCart()
    }
  }

  if (cart.length === 0) {
    return (
      <div className="container mx-auto px-4 py-24 text-center sm:px-6 lg:px-8">
        <ShoppingBag
          size={44}
          className="mx-auto text-steel-400"
          strokeWidth={1.5}
          aria-hidden="true"
        />
        <h1 className="mt-6 text-4xl">Your consignment is empty</h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-steel-600">
          Nothing is on the manifest yet. Add items from the catalogue, or check what has already
          landed in Ghana.
        </p>
        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/#products" className="btn-ink">
            Browse Catalogue
          </Link>
          <Link href="/available-in-ghana" className="btn-outline">
            Available In Ghana
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow mb-5 max-w-xs">
            <span className="eyebrow-num">04</span>
            <span>Consignment</span>
          </p>
          <h1 className="text-4xl sm:text-5xl">Your Cart</h1>
        </div>

        <button
          onClick={handleClearCart}
          className="btn shrink-0 self-start border border-ink-900/20 px-4 py-2.5 text-steel-600 transition-colors hover:border-beacon-500 hover:text-beacon-700 sm:self-auto"
        >
          <Trash2 size={15} aria-hidden="true" />
          Clear Cart
        </button>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <ul className="space-y-3 lg:col-span-2">
          {cart.map((item) => (
            <li key={`${item.id}-${item.selectedColour ?? 'none'}`} className="rounded-md border border-ink-900/10 bg-white p-4 shadow-sm">
              <div className="flex gap-4">
                <CartItemImage
                  recordId={item.id}
                  productName={item.name}
                  fallbackImage={item.image}
                  className="h-20 w-20 sm:h-24 sm:w-24"
                />

                <div className="min-w-0 flex-1">
                  <h2 className="line-clamp-2 text-lg leading-tight">{item.name}</h2>

                  <p className="mt-1 font-mono text-xs text-steel-600">
                    GH₵ {item.price.toFixed(2)} each
                  </p>

                  {item.selectedColour && (
                    <p className="stamp mt-2.5">{item.selectedColour}</p>
                  )}

                  {/* Shipping status */}
                  {item.includeShip?.toLowerCase().includes('estimate') ? (
                    <p className="stamp stamp-beacon mt-2.5">
                      <Truck size={11} aria-hidden="true" />
                      Estimate on arrival
                    </p>
                  ) : item.shipping && item.shipping > 0 ? (
                    <p className="stamp mt-2.5">
                      <Truck size={11} aria-hidden="true" />
                      Ship GH₵ {item.shipping.toFixed(2)}
                    </p>
                  ) : null}

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-1 rounded-md border border-ink-900/15">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1, item.selectedColour)}
                        className="p-2 text-steel-600 transition-colors hover:bg-fog hover:text-ink-900"
                        aria-label={`Decrease quantity of ${item.name}`}
                      >
                        <Minus size={15} strokeWidth={2.5} />
                      </button>
                      <span
                        className="w-8 text-center font-mono text-sm font-semibold"
                        aria-label={`Quantity: ${item.quantity}`}
                      >
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1, item.selectedColour)}
                        className="p-2 text-steel-600 transition-colors hover:bg-fog hover:text-ink-900"
                        aria-label={`Increase quantity of ${item.name}`}
                      >
                        <Plus size={15} strokeWidth={2.5} />
                      </button>
                    </div>

                    <div className="flex items-center gap-4">
                      <p className="whitespace-nowrap font-mono text-base font-bold text-ink-900">
                        GH₵ {(item.price * item.quantity).toFixed(2)}
                      </p>
                      <button
                        onClick={() => removeFromCart(item.id, item.selectedColour)}
                        className="p-1 text-steel-600 transition-colors hover:text-beacon-700"
                        aria-label={`Remove ${item.name} from cart`}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>

        {/* Waybill summary — Paper is reserved for documents (guide §02) */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 rounded-sm border border-dashed border-ink-900/35 bg-paper-light p-6 shadow-md">
            <div className="flex items-baseline justify-between">
              <h2 className="text-2xl">Order Summary</h2>
              <span className="font-mono text-[10px] uppercase tracking-label text-steel-600">
                Waybill
              </span>
            </div>

            <Barcode seed={`cart-${cart.length}-${subtotal}`} className="my-5" />

            <dl className="space-y-3 font-mono text-sm">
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
                    <li key={`${item.id}-${item.selectedColour ?? 'none'}`}>{item.name}</li>
                  ))}
                </ul>
                <p className="mt-2 text-[11px] leading-relaxed text-steel-600">
                  Shipping for these items is quoted once they land and is not in the total below.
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

            <Link href="/checkout" className="btn-beacon mt-6 w-full">
              Proceed to Checkout
              <ArrowRight size={16} aria-hidden="true" />
            </Link>

            <Link
              href="/#products"
              className="mt-4 block text-center font-mono text-[11px] uppercase tracking-label text-steel-600 transition-colors hover:text-ink-900"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

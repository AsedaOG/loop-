import { NextResponse } from 'next/server'
import { verifyTransaction } from '@/lib/paystack'
import { fulfillPaystackOrder, isValidPaystackOrderMetadata } from '@/lib/orderFulfillment'

// Paystack redirects the customer's browser here after a hosted checkout
// attempt. This is the fast path for fulfilling the order (near-instant,
// gives the customer their checkout number right away); the webhook
// (app/api/paystack/webhook) is the reliable fallback if the browser never
// makes it back here (tab closed, network drop, etc).
export async function GET(request: Request) {
  const { origin, searchParams } = new URL(request.url)
  const reference = searchParams.get('reference') || searchParams.get('trxref')

  if (!reference) {
    return NextResponse.redirect(`${origin}/checkout?status=failed`)
  }

  try {
    const transaction = await verifyTransaction(reference)

    if (transaction.status !== 'success') {
      return NextResponse.redirect(`${origin}/checkout?status=failed`)
    }

    const { metadata } = transaction
    if (!isValidPaystackOrderMetadata(metadata)) {
      console.error('Paystack callback: verified transaction missing expected metadata', reference)
      return NextResponse.redirect(`${origin}/checkout?status=failed`)
    }

    const result = await fulfillPaystackOrder(reference, metadata)

    return NextResponse.redirect(
      `${origin}/checkout?status=success&checkoutNumber=${result.checkoutNumber ?? ''}`
    )
  } catch (error) {
    console.error('Error handling Paystack callback:', error)
    // Payment may still have succeeded and the webhook may fulfil it shortly -
    // this is just the redirect UX failing, not the order itself.
    return NextResponse.redirect(`${origin}/checkout?status=failed`)
  }
}

import crypto from 'crypto'
import { NextResponse } from 'next/server'
import { fulfillPaystackOrder, isValidPaystackOrderMetadata } from '@/lib/orderFulfillment'

const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY

// Reliable fallback for order fulfillment: fires from Paystack's servers
// regardless of whether the customer's browser ever makes it back to
// /api/paystack/callback (closed tab, network drop, etc). Configure this
// URL (https://<your-domain>/api/paystack/webhook) as the Webhook URL in
// the Paystack dashboard under Settings > API Keys & Webhooks.
export async function POST(request: Request) {
  if (!PAYSTACK_SECRET_KEY) {
    console.warn('Paystack webhook received but PAYSTACK_SECRET_KEY is not configured')
    return new NextResponse('Not configured', { status: 500 })
  }

  // Signature is computed over the raw request body, so it must be read as
  // text before any JSON parsing touches it.
  const rawBody = await request.text()
  const signature = request.headers.get('x-paystack-signature')

  const expectedSignature = crypto
    .createHmac('sha512', PAYSTACK_SECRET_KEY)
    .update(rawBody)
    .digest('hex')

  if (!signature || signature !== expectedSignature) {
    console.warn('Paystack webhook: invalid signature')
    return new NextResponse('Invalid signature', { status: 401 })
  }

  let event: any
  try {
    event = JSON.parse(rawBody)
  } catch {
    return new NextResponse('Invalid payload', { status: 400 })
  }

  // We only act on successful charges; every other event type is just acknowledged.
  if (event.event !== 'charge.success') {
    return NextResponse.json({ received: true })
  }

  const reference = event.data?.reference
  let metadata = event.data?.metadata
  if (typeof metadata === 'string') {
    try {
      metadata = JSON.parse(metadata)
    } catch {
      metadata = null
    }
  }

  if (!reference || !isValidPaystackOrderMetadata(metadata)) {
    console.error('Paystack webhook: charge.success missing expected reference/metadata', reference)
    // 200 anyway - malformed metadata won't fix itself on retry, and we
    // don't want Paystack hammering this endpoint over it.
    return NextResponse.json({ received: true })
  }

  try {
    await fulfillPaystackOrder(reference, metadata)
  } catch (error) {
    console.error('Paystack webhook: order fulfillment failed', reference, error)
    // Non-2xx tells Paystack to retry - useful if this was a transient Airtable error.
    return new NextResponse('Fulfillment failed', { status: 500 })
  }

  return NextResponse.json({ received: true })
}

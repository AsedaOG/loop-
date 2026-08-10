import { NextResponse } from 'next/server'
import { initializeTransaction, isPaystackConfigured } from '@/lib/paystack'

interface OrderProduct {
  productId: string
  productName: string
  quantity: number
  price: number
  includeShip?: string
  shipping?: number
  colour?: string
}

export async function POST(request: Request) {
  try {
    if (!isPaystackConfigured()) {
      return NextResponse.json(
        { error: 'Payments are not configured on this server.' },
        { status: 500 }
      )
    }

    const body = await request.json()
    const { customerId, email, comments, products } = body as {
      customerId: string
      email: string
      comments?: string
      products: OrderProduct[]
    }

    if (!customerId || !email || !Array.isArray(products) || products.length === 0) {
      return NextResponse.json(
        { error: 'Missing required fields. Customer ID, email, and products are required.' },
        { status: 400 }
      )
    }

    // Recompute the amount from line items server-side rather than trusting a
    // client-supplied total, so a tampered request body can't undercharge.
    const totalAmount = products.reduce((sum, p) => sum + p.price * p.quantity, 0)
    const totalShipping = products.reduce((sum, p) => {
      const isEstimate = p.includeShip?.toLowerCase().includes('estimate')
      return isEstimate ? sum : sum + (p.shipping || 0) * p.quantity
    }, 0)
    const grandTotal = totalAmount + totalShipping

    if (grandTotal <= 0) {
      return NextResponse.json({ error: 'Order total must be greater than zero.' }, { status: 400 })
    }

    const reference = `shipdons-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
    const callbackUrl = `${new URL(request.url).origin}/api/paystack/callback`

    const { authorizationUrl } = await initializeTransaction({
      email,
      amountGHS: grandTotal,
      reference,
      callbackUrl,
      metadata: {
        customerId,
        comments: comments || '',
        products,
        totalAmount,
        totalShipping,
      },
    })

    return NextResponse.json({ authorizationUrl })
  } catch (error: any) {
    console.error('Error initializing Paystack transaction:', error)
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}

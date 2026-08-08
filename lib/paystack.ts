// Paystack integration (hosted checkout / "Standard" flow)
// https://paystack.com/docs/payments/accept-payments/#popup

const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY
const PAYSTACK_API_BASE = 'https://api.paystack.co'

export function isPaystackConfigured(): boolean {
  return Boolean(PAYSTACK_SECRET_KEY)
}

interface InitializeParams {
  email: string
  amountGHS: number
  reference: string
  callbackUrl: string
  metadata: Record<string, unknown>
}

interface InitializeResult {
  authorizationUrl: string
  accessCode: string
  reference: string
}

export async function initializeTransaction(params: InitializeParams): Promise<InitializeResult> {
  if (!PAYSTACK_SECRET_KEY) {
    throw new Error('Paystack not configured (PAYSTACK_SECRET_KEY missing)')
  }

  const response = await fetch(`${PAYSTACK_API_BASE}/transaction/initialize`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: params.email,
      amount: Math.round(params.amountGHS * 100), // GHS -> pesewas
      currency: 'GHS',
      reference: params.reference,
      callback_url: params.callbackUrl,
      metadata: params.metadata,
    }),
  })

  const data = await response.json()

  if (!response.ok || !data.status) {
    throw new Error(data.message || 'Failed to initialize Paystack transaction')
  }

  return {
    authorizationUrl: data.data.authorization_url,
    accessCode: data.data.access_code,
    reference: data.data.reference,
  }
}

interface VerifyResult {
  status: string // 'success', 'failed', 'abandoned', etc.
  reference: string
  amountGHS: number
  currency: string
  customerEmail: string
  metadata: Record<string, any> | null
}

export async function verifyTransaction(reference: string): Promise<VerifyResult> {
  if (!PAYSTACK_SECRET_KEY) {
    throw new Error('Paystack not configured (PAYSTACK_SECRET_KEY missing)')
  }

  const response = await fetch(
    `${PAYSTACK_API_BASE}/transaction/verify/${encodeURIComponent(reference)}`,
    {
      headers: {
        Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
      },
    }
  )

  const data = await response.json()

  if (!response.ok || !data.status) {
    throw new Error(data.message || 'Failed to verify Paystack transaction')
  }

  // Paystack sometimes returns metadata as a JSON string
  let metadata = data.data.metadata
  if (typeof metadata === 'string') {
    try {
      metadata = JSON.parse(metadata)
    } catch {
      metadata = null
    }
  }

  return {
    status: data.data.status,
    reference: data.data.reference,
    amountGHS: data.data.amount / 100,
    currency: data.data.currency,
    customerEmail: data.data.customer?.email,
    metadata,
  }
}

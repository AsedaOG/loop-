import { createOrders, orderExistsForReference, type Order } from '@/lib/airtable'
import { sendOrderWhatsAppNotification } from '@/lib/whatsapp'

// Shared by the two independent paths that can confirm a Paystack payment:
// the browser redirect (app/api/paystack/callback) and the webhook
// (app/api/paystack/webhook). Whichever fires first wins; the other becomes
// a no-op via orderExistsForReference. There's a narrow race if both land at
// the exact same instant (Airtable has no create-if-not-exists primitive to
// lock on) - acceptable for this app's volume, but worth knowing about.
export interface PaystackOrderMetadata {
  customerId: string
  comments?: string
  products: Order['products']
  totalAmount: number
  totalShipping?: number
}

export function isValidPaystackOrderMetadata(metadata: any): metadata is PaystackOrderMetadata {
  return Boolean(metadata && metadata.customerId && Array.isArray(metadata.products))
}

export async function fulfillPaystackOrder(
  reference: string,
  metadata: PaystackOrderMetadata
): Promise<{ created: boolean; checkoutNumber?: number }> {
  if (await orderExistsForReference(reference)) {
    return { created: false }
  }

  const comments = metadata.comments
    ? `${metadata.comments}\n[paystack:${reference}]`
    : `[paystack:${reference}]`

  const result = await createOrders([
    {
      customerId: metadata.customerId,
      comments,
      products: metadata.products,
      totalAmount: metadata.totalAmount,
      totalShipping: metadata.totalShipping || 0,
    },
  ])

  if (!result.success) {
    throw new Error(`Order creation failed after successful payment (reference: ${reference})`)
  }

  if (result.checkoutNumber) {
    try {
      await sendOrderWhatsAppNotification({
        checkoutNumber: result.checkoutNumber,
        customerId: metadata.customerId,
        products: metadata.products.map((p) => ({ productName: p.productName, quantity: p.quantity })),
        totalAmount: metadata.totalAmount,
        totalShipping: metadata.totalShipping,
      })
    } catch (notifyError) {
      console.error('Error sending order WhatsApp notification:', notifyError)
    }
  }

  return { created: true, checkoutNumber: result.checkoutNumber }
}

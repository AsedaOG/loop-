// WhatsApp order notifications via CallMeBot (https://www.callmebot.com/blog/free-api-whatsapp-messages/)

const CALLMEBOT_PHONE = process.env.CALLMEBOT_PHONE
const CALLMEBOT_API_KEY = process.env.CALLMEBOT_API_KEY

interface OrderNotification {
  checkoutNumber: number
  customerId: string
  products: { productName: string; quantity: number }[]
  totalAmount: number
  totalShipping?: number
}

export async function sendOrderWhatsAppNotification(order: OrderNotification): Promise<void> {
  if (!CALLMEBOT_PHONE || !CALLMEBOT_API_KEY) {
    console.warn('CallMeBot not configured (CALLMEBOT_PHONE/CALLMEBOT_API_KEY missing). Skipping WhatsApp notification.')
    return
  }

  const productLines = order.products.map((p) => `- ${p.productName} x${p.quantity}`).join('\n')
  const grandTotal = order.totalAmount + (order.totalShipping || 0)

  const message = [
    `New order #${order.checkoutNumber}`,
    `Customer: ${order.customerId}`,
    productLines,
    `Total: GH₵ ${grandTotal.toFixed(2)}`,
  ].join('\n')

  const url = `https://api.callmebot.com/whatsapp.php?phone=${encodeURIComponent(CALLMEBOT_PHONE)}&text=${encodeURIComponent(message)}&apikey=${encodeURIComponent(CALLMEBOT_API_KEY)}`

  try {
    const response = await fetch(url)
    if (!response.ok) {
      console.error('CallMeBot WhatsApp notification failed:', response.status, await response.text())
    }
  } catch (error) {
    console.error('Error sending WhatsApp notification:', error)
  }
}

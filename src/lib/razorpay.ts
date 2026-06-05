import Razorpay from 'razorpay'

export function getRazorpay() {
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID!,
    key_secret: process.env.RAZORPAY_KEY_SECRET!,
  })
}

// Platform fee in paise (₹5 = 500 paise)
export const RAZORPAY_PLATFORM_FEE_PAISE = parseInt(
  process.env.RAZORPAY_PLATFORM_FEE_PAISE || '500'
)

export async function createRazorpayOrder(
  amountPaise: number,
  currency: string = 'INR',
  sessionId: string,
  therapistAccountId: string,
  platformFeePaise: number
) {
  const razorpay = getRazorpay()
  const order = await razorpay.orders.create({
    amount: amountPaise,
    currency,
    receipt: `session_${sessionId}`,
    transfers: [
      {
        account: therapistAccountId,
        amount: amountPaise - platformFeePaise,
        currency,
        notes: {
          session_id: sessionId,
        },
        on_hold: 0,
      },
    ],
    notes: {
      session_id: sessionId,
      platform_fee: platformFeePaise,
    },
  })
  return order
}
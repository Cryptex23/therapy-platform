import { NextRequest, NextResponse } from 'next/server'
import { sendEmail } from '@/lib/email'

export async function POST(request: NextRequest) {
  const { therapistEmail, therapistName, disputeId, amount, provider } = await request.json()

  const providerDashboard = provider === 'razorpay'
    ? 'https://dashboard.razorpay.com/app/disputes'
    : 'https://dashboard.stripe.com/disputes'

  const currencySymbol = provider === 'razorpay' ? '₹' : '£'
  const amountFormatted = `${currencySymbol}${(amount / 100).toFixed(2)}`

  await sendEmail({
    to: therapistEmail,
    subject: `⚠ Payment dispute raised — action required`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #dc2626;">Payment dispute raised</h2>
        <p>Hi ${therapistName},</p>
        <p>A client has raised a dispute on a payment of <strong>${amountFormatted}</strong>.</p>
        
        <div style="background: #fef2f2; border-left: 4px solid #dc2626; padding: 16px; margin: 20px 0; border-radius: 4px;">
          <p style="margin: 0; font-weight: bold;">Dispute ID: ${disputeId}</p>
          <p style="margin: 4px 0; color: #dc2626;">Amount: ${amountFormatted}</p>
          <p style="margin: 4px 0;">Provider: ${provider === 'razorpay' ? 'Razorpay' : 'Stripe'}</p>
        </div>

        <h3>What you need to do:</h3>
        <ol style="color: #374151; line-height: 1.8;">
          <li>Log into your ${provider === 'razorpay' ? 'Razorpay' : 'Stripe'} dashboard immediately</li>
          <li>Find the dispute under the Disputes section</li>
          <li>Submit evidence to contest the dispute — you typically have <strong>7 days</strong></li>
          <li>Include: session confirmation emails, your cancellation policy, any communication with the client</li>
        </ol>

        <div style="background: #fffbeb; border: 1px solid #f59e0b; padding: 12px; border-radius: 8px; margin: 16px 0;">
          <p style="margin: 0; font-size: 14px; color: #92400e;">
            <strong>Important:</strong> As an independent practitioner, you are responsible for 
            managing disputes on your payment account. TherapyConnect is not liable for client disputes.
            If you believe this is fraudulent, contact ${provider === 'razorpay' ? 'Razorpay' : 'Stripe'} support directly.
          </p>
        </div>

        <a href="${providerDashboard}"
          style="display: inline-block; background: #dc2626; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; margin-top: 8px;">
          Go to ${provider === 'razorpay' ? 'Razorpay' : 'Stripe'} disputes →
        </a>

        <p style="color: #6b7280; font-size: 12px; margin-top: 24px;">
          TherapyConnect · You received this because a dispute was raised on your account
        </p>
      </div>
    `,
  })

  return NextResponse.json({ ok: true })
}
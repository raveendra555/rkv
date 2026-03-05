import Stripe from "stripe";

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2024-06-20",
  typescript: true,
});

export const PLATFORM_COMMISSION_RATE =
  Number(process.env.PLATFORM_COMMISSION_RATE) / 100 || 0.1; // default 10%

// ─── Stripe Helpers ───────────────────────────────────────────────────────────

export async function createPaymentIntent({
  amount,
  currency = "usd",
  metadata,
}: {
  amount: number; // in cents
  currency?: string;
  metadata?: Record<string, string>;
}) {
  return stripe.paymentIntents.create({
    amount,
    currency,
    automatic_payment_methods: { enabled: true },
    metadata,
  });
}

export async function refundPayment(
  paymentIntentId: string,
  amount?: number
) {
  const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
  if (!paymentIntent.latest_charge) {
    throw new Error("No charge found for payment intent");
  }
  return stripe.refunds.create({
    charge: paymentIntent.latest_charge as string,
    ...(amount ? { amount } : {}),
  });
}

export function toStripeAmount(decimal: number): number {
  return Math.round(decimal * 100);
}

export function fromStripeAmount(cents: number): number {
  return cents / 100;
}

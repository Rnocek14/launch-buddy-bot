// A checkout session is a payment reference, not a credential.
// Account provisioning is owned by the signed Stripe webhook.
// The buyer must authenticate independently.
import Stripe from "npm:stripe@18.5.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
});
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "POST required" }, 405);
  try {
    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) return json({ error: "Payment verification unavailable" }, 503);
    const { sessionId } = await req.json().catch(() => ({}));
    if (typeof sessionId !== "string" || !/^cs_(test_|live_)?[A-Za-z0-9]+$/.test(sessionId)) return json({ error: "Invalid payment reference" }, 400);
    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.status !== "complete" || session.payment_status !== "paid" || session.mode !== "subscription" || !session.subscription) {
      return json({ error: "Payment not confirmed" }, 402);
    }
    // Return no email, user ID, authentication link, or token.
    return json({ ok: true, paymentConfirmed: true, requiresEmailSignIn: true });
  } catch {
    return json({ error: "Could not verify payment. Check your receipt or contact support." }, 503);
  }
});

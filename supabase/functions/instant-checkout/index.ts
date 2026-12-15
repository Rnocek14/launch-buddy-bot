// New purchases require a verified account. Never reuse Stripe customers by
// an unauthenticated email address or provision authentication from payment.
const corsHeaders = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
Deno.serve((req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  return new Response(JSON.stringify({ error: "Sign in with a verified account before purchasing a plan." }), { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" } });
});

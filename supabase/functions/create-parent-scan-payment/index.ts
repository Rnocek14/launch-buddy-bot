// Parent checkout is paused until consent and fulfillment are implemented.
const corsHeaders = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
Deno.serve((req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  return new Response(JSON.stringify({ error: "Parent Protection Scan is not accepting purchases yet. The free exposure check is available with the person's permission." }), { status: 503, headers: { ...corsHeaders, "Content-Type": "application/json" } });
});

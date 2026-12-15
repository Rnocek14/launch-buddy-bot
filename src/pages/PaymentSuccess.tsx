import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2, Loader2, AlertTriangle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

export default function PaymentSuccess() {
  const [params] = useSearchParams();
  const sessionId = params.get("session_id");
  const [phase, setPhase] = useState<"checking" | "confirmed" | "unverified">("checking");
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let active = true;
    setPhase("checking");
    (async () => {
      if (!sessionId) { if (active) setPhase("unverified"); return; }
      try {
        const { data, error } = await supabase.functions.invoke("finalize-payment", { body: { sessionId } });
        if (active) setPhase(!error && data?.paymentConfirmed === true ? "confirmed" : "unverified");
      } catch { if (active) setPhase("unverified"); }
    })();
    return () => { active = false; };
  }, [sessionId, retry]);

  return <div className="min-h-screen flex items-center justify-center bg-background px-4">
    <Card className="max-w-md w-full">
      <CardContent className="p-8 space-y-5 text-center">
        {phase === "checking" ? <><Loader2 className="w-10 h-10 animate-spin mx-auto text-primary"/><h1 className="text-xl font-semibold">Checking payment status</h1></> :
        phase === "confirmed" ? <><CheckCircle2 className="w-10 h-10 text-accent mx-auto"/><h1 className="text-xl font-semibold">Payment confirmed</h1><p className="text-muted-foreground">Sign in with the email used at checkout. Your subscription is activated separately by our payment provider. No scan starts until you authorize it.</p></> :
        <><AlertTriangle className="w-10 h-10 text-concern mx-auto"/><h1 className="text-xl font-semibold">Payment status could not be confirmed</h1><p className="text-muted-foreground">Check your receipt or try again. Do not pay again if you already have a receipt.</p><Button variant="outline" className="w-full" onClick={() => setRetry(n => n + 1)}>Retry confirmation</Button></>}
        {phase !== "checking" && <><Button asChild className="w-full"><Link to="/auth">Sign in securely</Link></Button><p className="text-sm text-muted-foreground">Need help? <a className="underline" href="mailto:support@footprintfinder.co">Contact support</a>.</p></>}
      </CardContent>
    </Card>
  </div>;
}

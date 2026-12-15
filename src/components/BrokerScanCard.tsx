import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Shield, ShieldAlert, ShieldCheck, ArrowRight, Loader2, Crown } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

interface BrokerScan {
  id: string;
  status: string;
  found_count: number;
  clean_count: number;
  scanned_count: number;
  total_brokers: number;
  completed_at?: string;
}

export function BrokerScanCard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [scan, setScan] = useState<BrokerScan | null>(null);
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      setLoading(false);
      return;
    }

    // Check subscription
    const { data: subscription } = await supabase
      .from('subscriptions')
      .select('tier, status')
      .eq('user_id', session.user.id)
      .maybeSingle();

    setIsComplete(subscription?.tier === 'complete');

    // Get latest scan (only for Complete users)
    if (subscription?.tier === 'complete') {
      const { data: scanData } = await supabase
        .from('broker_scans')
        .select('*')
        .eq('user_id', session.user.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (scanData) {
        setScan(scanData);
      }
    }

    setLoading(false);
  };

  if (loading) {
    return (
      <Card className="mb-6 border-primary/20">
        <CardContent className="p-6 flex items-center justify-center">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  // No scan yet - show CTA
  if (!scan) {
    return (
      <Card className="mb-6 border-accent/20 bg-gradient-to-br from-card via-card to-accent/5 overflow-hidden">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="p-3 rounded-xl bg-accent/10 shrink-0">
              <Shield className="h-8 w-8 text-accent" />
            </div>
            <div className="flex-1 space-y-1">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-lg">Data Broker Scan</h3>
                <Badge className="bg-accent text-accent-foreground text-xs">COMPLETE</Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                Discover which data brokers have your personal information exposed online. 
                We'll search supported sites and show you opt-out options.
              </p>
            </div>
            <Button onClick={() => navigate('/broker-scan')} className={isComplete ? '' : 'bg-gradient-to-r from-accent to-primary'}>
              {isComplete ? 'Start Scan' : (
                <>
                  <Crown className="h-4 w-4 mr-2" />
                  Get Complete
                </>
              )}
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Scan in progress
  if (scan.status === 'pending' || scan.status === 'running') {
    const progress = scan.total_brokers > 0 
      ? (scan.scanned_count / scan.total_brokers) * 100 
      : 0;

    return (
      <Card className="mb-6 border-accent/20">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="p-3 rounded-xl bg-accent/10 shrink-0">
              <Shield className="h-8 w-8 text-accent animate-pulse" />
            </div>
            <div className="flex-1 space-y-3">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold">Data Broker Scan in Progress</h3>
                <Badge variant="outline" className="text-xs bg-accent/10 text-accent border-accent/30">
                  Scanning
                </Badge>
              </div>
              <Progress value={progress} className="h-2" />
              <p className="text-sm text-muted-foreground">
                Checking {scan.scanned_count} of {scan.total_brokers} data brokers...
              </p>
            </div>
            <Button variant="outline" onClick={() => navigate('/broker-scan')} className="shrink-0">
              View Details
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Scan completed - show results summary
  // Historical scan totals may include unsupported sources; never use them as proof of clearance.
  const hasExposures = scan.found_count > 0;

  return (
    <Card className={`mb-6 ${hasExposures ? 'border-destructive/30 bg-destructive/5' : 'border-border bg-muted/20'}`}>
      <CardContent className="p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className={`p-3 rounded-xl shrink-0 ${hasExposures ? 'bg-destructive/10' : 'bg-muted'}`}>
            {hasExposures ? (
              <ShieldAlert className="h-8 w-8 text-destructive" />
            ) : (
              <ShieldCheck className="h-8 w-8 text-muted-foreground" />
            )}
          </div>
          <div className="flex-1 space-y-1">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-lg">Data Broker Scan</h3>
              {hasExposures ? (
                <Badge variant="destructive" className="text-xs">
                  {scan.found_count} matches to review
                </Badge>
              ) : (
                <Badge className="text-xs bg-muted text-muted-foreground border-border">
                  Review results
                </Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground">
              {hasExposures 
                ? `${scan.found_count} potential or confirmed matches were reported. Review the listing evidence before taking action.`
                : `No matches were reported in this scan. Review individual results for unavailable or unchecked sites; this is not an all-clear.`
              }
            </p>
            {scan.completed_at && (
              <p className="text-xs text-muted-foreground">
                Last scanned {new Date(scan.completed_at).toLocaleDateString()}
              </p>
            )}
          </div>
          <Button 
            variant={hasExposures ? "default" : "outline"} 
            onClick={() => navigate('/broker-scan')} 
            className="shrink-0"
          >
            {hasExposures ? 'Remove My Data' : 'View Results'}
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

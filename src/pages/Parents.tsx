import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Phone,
  Heart,
  AlertTriangle,
  Shield,
  Search,
  CheckCircle2,
  Users,
  Lock,
  ArrowRight,
  FileText,
  Loader2,
} from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import { useToast } from "@/hooks/use-toast";
import { useSEO } from "@/hooks/useSEO";

export default function Parents() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [parentEmail, setParentEmail] = useState("");
  const { toast } = useToast();

  useSEO({
    title: "Help a Parent Check Their Online Exposure",
    description:
      "Adult children: check your parent's email against public breach records, then search people-search listings by name. Free checks with their permission.",
    canonical: "https://footprintfinder.co/parents",
    ogType: "website",

  });

  useEffect(() => {
    const status = searchParams.get("purchase");
    if (status === "success") {
      trackEvent("parent_scan_purchase_success", {});
      toast({
        title: "Payment received 🎉",
        description: "Contact support with your receipt so we can help with your purchase.",
      });
    } else if (status === "cancelled") {
      trackEvent("parent_scan_purchase_cancelled", {});
    }
  }, [searchParams, toast]);

  const handleScan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!parentEmail.includes("@")) return;
    if (!window.confirm("Confirm that your parent has given you permission to check their email address.")) return;
    trackEvent("parents_scan_started", { email_domain: parentEmail.split("@")[1] });
    navigate(`/free-scan?email=${encodeURIComponent(parentEmail)}&src=parents`);
  };


  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="pt-24">
        {/* HERO */}
        <section className="px-4 py-16 md:py-24">
          <div className="container max-w-5xl mx-auto">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <Badge className="mb-4 bg-concern/10 text-concern border-concern/20 hover:bg-concern/10">
                  <AlertTriangle className="w-3 h-3 mr-1" />
                  Help protect a parent’s privacy
                </Badge>
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
                  Your parents’ personal information{" "}
                  <span className="text-concern">deserves a closer look.</span>
                </h1>
                <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
                  Start with a free breach check. Then use their name and location to search for public listings. Unavailable checks are marked clearly; a matching listing is not proof of a scam.
                </p>

                <form onSubmit={handleScan} className="space-y-3">
                  <div className="flex flex-col sm:flex-row gap-3">
                    <Input
                      type="email"
                      aria-label="Parent's email address"
                      placeholder="Mom or Dad's email address"
                      value={parentEmail}
                      onChange={(e) => setParentEmail(e.target.value)}
                      className="flex-1 h-12 text-base"
                    />
                    <Button type="submit" size="lg" className="h-12 gap-2 px-6">
                      <Search className="w-4 h-4" />
                      Check Their Exposure
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground flex items-center gap-2">
                    <Lock className="w-3 h-3" />
                    Free breach check · No signup · No inbox access
                  </p>
                </form>

                {/* Social proof */}
                <div className="mt-8 flex items-center gap-6 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    <span>Built for adult children</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Heart className="w-4 h-4 text-concern" />
                    <span>Senior-friendly</span>
                  </div>
                </div>
              </div>

              {/* Visual scenario card */}
              <Card className="border-concern/20 bg-gradient-to-br from-concern/5 to-transparent">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4 mb-6">
                    <div className="w-12 h-12 rounded-full bg-concern/10 flex items-center justify-center shrink-0">
                      <Phone className="w-6 h-6 text-concern" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold mb-1">Tuesday, 2:47 PM</p>
                      <p className="text-sm text-muted-foreground italic">
                        "Hi Margaret, this is Steve from Microsoft Support. We detected a virus
                        on your computer at 1247 Oak Street..."
                      </p>
                    </div>
                  </div>
                  <div className="border-t pt-4 space-y-2 text-sm">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-concern mt-0.5 shrink-0" />
                      <p>
                        <span className="font-semibold">How they got her info:</span> Public listings can reveal names, addresses, and phone numbers. This is an illustrative scenario, not a real scan result.
                      </p>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-accent mt-0.5 shrink-0" />
                      <p>
                        <span className="font-semibold">How we help:</span> Provide guided broker opt-outs. Removing listings does not prevent every scam.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS — for adult children */}
        <section className="px-4 py-16">
          <div className="container max-w-5xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-3">
                Protect them in 3 steps
              </h2>
              <p className="text-lg text-muted-foreground">
                You handle it. They never have to learn a new dashboard.
              </p>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {[
                {
                  step: "1",
                  title: "Enter their email",
                  desc: "The free email check looks for public breaches. A separate name and location check searches six people-search sites.",
                  icon: Search,
                },
                {
                  step: "2",
                  title: "Get a clear report",
                  desc: "Review matching public listings, possible matches, and any sites that could not be checked.",
                  icon: Shield,
                },
                {
                  step: "3",
                  title: "Follow simple steps",
                  desc: "Follow the broker’s instructions and recheck results after submitting an opt-out.",
                  icon: CheckCircle2,
                },
              ].map((item, i) => (
                <Card key={i} className="relative">
                  <CardContent className="p-6">
                    <div className="absolute -top-3 -left-3 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
                      {item.step}
                    </div>
                    <item.icon className="w-8 h-8 text-primary mb-4" />
                    <h3 className="font-semibold text-lg mb-2">{item.title}</h3>
                    <p className="text-sm text-muted-foreground">{item.desc}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="px-4 py-12">
          <div className="container max-w-3xl mx-auto">
            <Card><CardContent className="p-8 text-center">
              <h2 className="text-2xl font-bold mb-3">Paid parent protection is coming later</h2>
              <p className="text-muted-foreground mb-5">For now, help a parent use the free checks with their permission. We are not accepting payments for the parent plan until consent and fulfillment are ready.</p>
              <Button onClick={() => navigate("/protect")} size="lg">Free name check</Button>
              <p className="text-sm mt-4">Already purchased? Contact <a href="mailto:support@footprintfinder.co" className="underline">support@footprintfinder.co</a> for help.</p>
            </CardContent></Card>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="px-4 py-20">
          <div className="container max-w-3xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Don't wait for the scam call.
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              Check your parent’s email against public breach records. No inbox connection required.
            </p>
            <form onSubmit={handleScan} className="max-w-xl mx-auto">
              <div className="flex flex-col sm:flex-row gap-3">
                <Input
                  type="email"
                  aria-label="Parent's email address"
                  placeholder="Mom or Dad's email address"
                  value={parentEmail}
                  onChange={(e) => setParentEmail(e.target.value)}
                  className="flex-1 h-12 text-base"
                />
                <Button type="submit" size="lg" className="h-12 gap-2 px-6">
                  Check Now
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </form>
            <p className="text-xs text-muted-foreground mt-4">
              Free · No signup required · Availability depends on the source
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

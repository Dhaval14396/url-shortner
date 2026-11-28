import Link from "next/link";

import { CheckCircle2, Sparkles, Zap, ArrowRight } from "lucide-react";

import { FEATURES, HOW_IT_WORKS } from "@/constants";

import { Button } from "@/components/ui/button";

import HeroUrlForm from "@/components/home/hero-url-form";

import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Shortly | Playful URL Shortener",
  description: "Shorten long URLs, generate high-DPI QR codes, and track clicks in real time.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Shortly | Playful URL Shortener",
    description: "Shorten long URLs, generate high-DPI QR codes, and track clicks in real time.",
    type: "website",
  },
};

const TILE_STYLES = [
  { bg: "bg-duo-tint-info-bg", text: "text-duo-blue", border: "border-duo-tint-info-border" },
  { bg: "bg-duo-tint-success-bg", text: "text-duo-green-dark", border: "border-duo-tint-success-border" },
  { bg: "bg-duo-tint-warning-bg", text: "text-duo-orange-dark", border: "border-duo-tint-warning-border" },
  { bg: "bg-duo-purple/15", text: "text-duo-purple-dark", border: "border-duo-purple/40" },
  { bg: "bg-duo-tint-error-bg", text: "text-duo-red-dark", border: "border-duo-tint-error-border" },
  { bg: "bg-duo-yellow/20", text: "text-duo-yellow-dark", border: "border-duo-yellow/50" },
];

export default async function Home() {
  let user = null;
  try {
    const supabase = await createClient();
    const {
      data: { user: authUser },
    } = await supabase.auth.getUser();
    user = authUser;
  } catch {
    user = null;
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Shortly",
    description: "Shorten long URLs, generate high-DPI QR codes, and track clicks in real time.",
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "All",
  };

  return (
    <div className="flex flex-col min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* Hero Section */}
      <section className="py-12 sm:py-16 lg:py-20 bg-white border-b-2 border-swan">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left: Text + Hero Input */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-duo-tint-info-bg border-2 border-duo-tint-info-border text-duo-blue font-extrabold text-xs uppercase tracking-wider">
                <Sparkles className="size-4" aria-hidden="true" />
                Fast Link Shortening
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-eel leading-[1.1]">
                Shorten URLs. <br />
                <span className="text-duo-blue">Track Clicks.</span> <br />
                <span className="text-duo-green">In Seconds.</span>
              </h1>

              <p className="text-base sm:text-lg lg:text-xl text-wolf font-semibold max-w-xl mx-auto lg:mx-0 leading-relaxed">
                A fast, playful link shortener with real-time analytics and instant QR codes.
              </p>

              {/* Hero Form */}
              <HeroUrlForm />

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 sm:gap-4 text-xs font-bold text-wolf pt-1">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="size-4 text-duo-green stroke-[3]" /> Free forever
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="size-4 text-duo-green stroke-[3]" /> Detailed click counts
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="size-4 text-duo-green stroke-[3]" /> Instant QR download
                </span>
              </div>
            </div>

            {/* Right: Graphic Card Visual */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="w-full max-w-md p-5 sm:p-6 bg-polar rounded-3xl border-2 border-swan shadow-duo-card-lg space-y-4">
                {/* Mock Card 1 */}
                <div className="p-4 bg-white rounded-2xl border-2 border-swan shadow-duo-card-sm flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="size-10 rounded-xl bg-duo-tint-info-bg border-2 border-duo-tint-info-border flex items-center justify-center text-duo-blue font-black shrink-0">
                      /yt
                    </div>
                    <div className="min-w-0">
                      <p className="font-extrabold text-sm text-eel truncate">Product Launch Video</p>
                      <p className="text-xs text-wolf font-semibold truncate">shortly.app/yt</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-black bg-duo-tint-success-bg text-duo-green-dark border border-duo-green shrink-0">
                    1,280 clicks
                  </span>
                </div>

                {/* Mock Card 2 */}
                <div className="p-4 bg-white rounded-2xl border-2 border-swan shadow-duo-card-sm flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="size-10 rounded-xl bg-duo-tint-warning-bg border-2 border-duo-tint-warning-border flex items-center justify-center text-duo-orange-dark font-black shrink-0">
                      /bio
                    </div>
                    <div className="min-w-0">
                      <p className="font-extrabold text-sm text-eel truncate">Creator Portfolio</p>
                      <p className="text-xs text-wolf font-semibold truncate">shortly.app/bio</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-black bg-duo-tint-info-bg text-duo-blue border border-duo-blue shrink-0">
                    642 clicks
                  </span>
                </div>

                {/* Stat Callout */}
                <div className="p-4 bg-duo-tint-success-bg rounded-2xl border-2 border-duo-green flex items-center gap-3.5">
                  <div className="size-11 rounded-xl bg-duo-green text-white flex items-center justify-center shadow-duo-green-sm shrink-0">
                    <Zap className="size-5" strokeWidth={2.5} aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-duo-green-dark">Real-time stats</p>
                    <p className="text-sm sm:text-base font-black text-duo-green-dark truncate">Instant redirection & tracking</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12 space-y-2.5">
          <span className="text-xs font-black uppercase tracking-widest text-duo-blue bg-duo-tint-info-bg border-2 border-duo-tint-info-border px-3.5 py-1.5 rounded-full inline-block">
            Why Shortly?
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-eel tracking-tight">
            Everything you need in a shortener
          </h2>
          <p className="text-sm sm:text-base text-wolf font-semibold">
            Simple, rock-solid tools designed with a chunky tactile feel.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((feature, idx) => {
            const Icon = feature.icon;
            const style = TILE_STYLES[idx % TILE_STYLES.length];

            return (
              <div
                key={idx}
                className="bg-white rounded-3xl border-2 border-swan p-5 sm:p-6 shadow-duo-card hover:border-swan-dark transition-all duration-150 flex flex-col items-start gap-4"
              >
                <div className={`size-14 rounded-2xl ${style.bg} ${style.text} border-2 ${style.border} flex items-center justify-center shrink-0`}>
                  <Icon className="size-7" strokeWidth={2.5} aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-black text-lg text-eel">
                    {feature.title}
                  </h3>
                  <p className="text-sm font-semibold text-wolf mt-1.5 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto w-full border-t-2 border-swan">
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12 space-y-2.5">
          <span className="text-xs font-black uppercase tracking-widest text-duo-green-dark bg-duo-tint-success-bg border-2 border-duo-green px-3.5 py-1.5 rounded-full inline-block">
            3 Simple Steps
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-eel tracking-tight">
            How It Works
          </h2>
          <p className="text-sm sm:text-base text-wolf font-semibold">
            Shortening URLs should take seconds, not minutes.
          </p>
        </div>

        <div className="grid sm:grid-cols-3 gap-6">
          {HOW_IT_WORKS.map((step, idx) => {
            const Icon = step.icon;
            const style = TILE_STYLES[idx % TILE_STYLES.length];

            return (
              <div
                key={idx}
                className="bg-white rounded-3xl border-2 border-swan p-5 sm:p-6 shadow-duo-card hover:border-swan-dark transition-all duration-150 flex flex-col items-center text-center gap-4"
              >
                <div className={`size-14 rounded-2xl ${style.bg} ${style.text} border-2 ${style.border} flex items-center justify-center shrink-0`}>
                  <Icon className="size-7" strokeWidth={2.5} aria-hidden="true" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-lg sm:text-xl font-black text-eel">
                    {step.title}
                  </h3>
                  <p className="text-sm font-semibold text-wolf leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Action banner for authenticated vs visitor users */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto w-full border-t-2 border-swan text-center">
        <div className="bg-duo-tint-info-bg rounded-3xl border-2 border-duo-tint-info-border p-8 sm:p-12 shadow-duo-info-lg space-y-5 max-w-3xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-black text-eel tracking-tight">
            {user ? "Ready to organize your links?" : "Start shortening links today"}
          </h2>
          <p className="text-base sm:text-lg text-wolf font-semibold max-w-xl mx-auto">
            {user
              ? "Jump straight to your personal workspace to view click statistics and generate QR codes."
              : "Create an account in 10 seconds. No credit card, no email confirmation required."}
          </p>
          <div className="pt-2">
            <Button asChild size="lg" className="px-8 text-base">
              {user ? (
                <Link href="/dashboard">
                  Go to Dashboard
                  <ArrowRight className="size-5 ml-2 stroke-[3]" />
                </Link>
              ) : (
                <Link href="/signup">
                  Sign Up Free
                  <ArrowRight className="size-5 ml-2 stroke-[3]" />
                </Link>
              )}
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}


import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import {
  CheckCircle2,
  Crown,
  ShieldCheck,
  ArrowRight,
  Sparkles,
} from "lucide-react";

import { stripe } from "@/app/lib/stripe";
import { getUserSession } from "@/app/lib/server";

async function SuccessContent({ searchParams }) {
  const { session_id } = await searchParams;

  if (!session_id) {
    redirect("/dashboard");
  }

  const userSession = await getUserSession();
  const user = userSession?.user;

  if (!user || user.role !== "vendor") {
    redirect("/sign-in");
  }

  let checkoutSession;

  try {
    checkoutSession = await stripe.checkout.sessions.retrieve(
      session_id
    );
  } catch (error) {
    console.error("Checkout session retrieval failed:", error.message);
    redirect("/dashboard");
  }

  // Verify that this Checkout Session belongs to the logged-in Vendor
  const isValidPayment =
    checkoutSession.mode === "subscription" &&
    checkoutSession.status === "complete" &&
    checkoutSession.payment_status === "paid" &&
    checkoutSession.client_reference_id === user.id &&
    checkoutSession.metadata?.userId === user.id &&
    checkoutSession.metadata?.plan === "premium";

  if (!isValidPayment) {
    redirect("/dashboard");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-cream px-4 py-12">
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-latte bg-parchment shadow-xl">
        <div className="h-2 bg-saffron" />

        <div className="px-6 py-12 text-center sm:px-10">

          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-50 text-green-600">
            <CheckCircle2 size={48} />
          </div>

          <div className="mt-7 inline-flex items-center gap-2 rounded-full bg-green-50 px-4 py-2 text-xs font-bold uppercase tracking-wide text-green-700">
            <ShieldCheck size={16} />
            Payment Successful
          </div>

          <h1 className="mt-5 text-3xl font-extrabold text-espresso sm:text-4xl">
            Congratulations!
          </h1>

          <p className="mt-4 leading-7 text-cocoa">
            Your Premium subscription payment has been received.
            We are confirming your subscription securely.
          </p>

          <div className="mt-8 rounded-xl border-t-[3px] border-saffron bg-espresso p-6 text-left text-white dark:text-[#29231f]">
            <div className="flex items-center justify-between">
              <Crown size={36} className="text-saffron" />

              <span className="rounded-full bg-saffron px-3 py-1 text-xs font-bold text-espresso">
                PREMIUM
              </span>
            </div>

            <h2 className="mt-5 text-2xl font-bold text-cream">
              PizzaHub Premium
            </h2>

            <p className="mt-2 text-sm text-cream/70">
              Unlimited active menu items, featured placement,
              and Premium vendor badge.
            </p>

            <div className="mt-6 flex items-center gap-2 border-t border-white/20 pt-5 text-sm">
              <Sparkles size={18} />
              Premium benefits are activated after verified webhook confirmation.
            </div>
          </div>

          <p className="mt-6 text-sm text-muted">
            Payment confirmation for{" "}
            <span className="font-semibold text-cocoa">
              {user.email}
            </span>
          </p>

          <Link
            href="/dashboard"
            className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-tomato px-6 py-4 font-bold text-white transition hover:bg-tomato-dark"
          >
            Go to Dashboard
            <ArrowRight size={19} />
          </Link>

          <p className="mt-6 text-xs text-muted-light">
            Thank you for choosing PizzaHub Premium!
          </p>
        </div>
      </div>
    </main>
  );
}

export default function SuccessPage({ searchParams }) {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-cream">
          <p className="font-medium text-cocoa">
            Verifying your payment...
          </p>
        </main>
      }
    >
      <SuccessContent searchParams={searchParams} />
    </Suspense>
  );
}
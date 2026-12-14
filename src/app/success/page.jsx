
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
    <main className="flex min-h-screen items-center justify-center bg-[#fffaf4] px-4 py-12">
      <div className="w-full max-w-xl overflow-hidden rounded-3xl border border-orange-100 bg-white shadow-xl">
        <div className="h-2 bg-gradient-to-r from-green-400 to-emerald-600" />

        <div className="px-6 py-12 text-center sm:px-10">

          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-50 text-green-600">
            <CheckCircle2 size={48} />
          </div>

          <div className="mt-7 inline-flex items-center gap-2 rounded-full bg-green-50 px-4 py-2 text-xs font-bold uppercase tracking-wide text-green-700">
            <ShieldCheck size={16} />
            Payment Successful
          </div>

          <h1 className="mt-5 text-3xl font-extrabold text-gray-900 sm:text-4xl">
            Congratulations!
          </h1>

          <p className="mt-4 leading-7 text-gray-600">
            Your Premium subscription payment has been received.
            We are confirming your subscription securely.
          </p>

          <div className="mt-8 rounded-2xl bg-gradient-to-br from-red-600 to-orange-500 p-6 text-left text-white">
            <div className="flex items-center justify-between">
              <Crown size={36} className="text-yellow-300" />

              <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
                PREMIUM
              </span>
            </div>

            <h2 className="mt-5 text-2xl font-bold">
              PizzaHub Premium
            </h2>

            <p className="mt-2 text-sm text-orange-100">
              Unlimited active menu items, featured placement,
              and Premium vendor badge.
            </p>

            <div className="mt-6 flex items-center gap-2 border-t border-white/20 pt-5 text-sm">
              <Sparkles size={18} />
              Premium benefits are activated after verified webhook confirmation.
            </div>
          </div>

          <p className="mt-6 text-sm text-gray-500">
            Payment confirmation for{" "}
            <span className="font-semibold text-gray-700">
              {user.email}
            </span>
          </p>

          <Link
            href="/dashboard"
            className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-6 py-4 font-bold text-white transition hover:bg-red-700"
          >
            Go to Dashboard
            <ArrowRight size={19} />
          </Link>

          <p className="mt-6 text-xs text-gray-400">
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
        <main className="flex min-h-screen items-center justify-center bg-[#fffaf4]">
          <p className="font-medium text-gray-600">
            Verifying your payment...
          </p>
        </main>
      }
    >
      <SuccessContent searchParams={searchParams} />
    </Suspense>
  );
}
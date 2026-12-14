
import Link from "next/link";
import {
  XCircle,
  CreditCard,
  ArrowLeft,
} from "lucide-react";

export default function CancelPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-cream px-4 py-12">
      <div className="w-full max-w-xl rounded-3xl border border-latte bg-parchment p-8 text-center shadow-xl sm:p-12">

        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-burnt-soft text-burnt">
          <XCircle size={48} />
        </div>

        <h1 className="mt-7 text-3xl font-extrabold text-espresso">
          Payment Cancelled
        </h1>

        <p className="mt-4 leading-7 text-cocoa">
          Your Premium subscription checkout was cancelled.
          No payment has been completed through this checkout.
        </p>

        <div className="mt-8 rounded-2xl border border-latte bg-burnt-soft p-5 text-left">
          <div className="flex items-center gap-3">
            <CreditCard className="text-burnt-dark" size={24} />

            <div>
              <h2 className="font-bold text-espresso">
                Your Free Plan Remains Active
              </h2>

              <p className="mt-1 text-sm text-cocoa">
                You can continue using your existing Free plan.
              </p>
            </div>
          </div>
        </div>

        <Link
          href="/dashboard"
          className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-tomato px-6 py-4 font-bold text-white transition hover:bg-tomato-dark"
        >
          <ArrowLeft size={19} />
          Return to Dashboard
        </Link>
      </div>
    </main>
  );
}

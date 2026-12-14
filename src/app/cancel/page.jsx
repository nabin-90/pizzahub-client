
import Link from "next/link";
import {
  XCircle,
  CreditCard,
  ArrowLeft,
} from "lucide-react";

export default function CancelPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#fffaf4] px-4 py-12">
      <div className="w-full max-w-xl rounded-3xl border border-orange-100 bg-white p-8 text-center shadow-xl sm:p-12">

        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-orange-50 text-orange-500">
          <XCircle size={48} />
        </div>

        <h1 className="mt-7 text-3xl font-extrabold text-gray-900">
          Payment Cancelled
        </h1>

        <p className="mt-4 leading-7 text-gray-600">
          Your Premium subscription checkout was cancelled.
          No payment has been completed through this checkout.
        </p>

        <div className="mt-8 rounded-2xl border border-orange-100 bg-orange-50 p-5 text-left">
          <div className="flex items-center gap-3">
            <CreditCard className="text-orange-600" size={24} />

            <div>
              <h2 className="font-bold text-gray-900">
                Your Free Plan Remains Active
              </h2>

              <p className="mt-1 text-sm text-gray-600">
                You can continue using your existing Free plan.
              </p>
            </div>
          </div>
        </div>

        <Link
          href="/dashboard"
          className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-6 py-4 font-bold text-white transition hover:bg-red-700"
        >
          <ArrowLeft size={19} />
          Return to Dashboard
        </Link>
      </div>
    </main>
  );
}

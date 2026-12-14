"use client";

import { useEffect, useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import {
  Receipt,
  RefreshCw,
  ShieldCheck,
  Crown,
  CheckCircle2,
  XCircle,
  Clock3,
} from "lucide-react";

import { getTokenFromClient } from "@/app/lib/getTokenFromClient";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

function formatDate(date) {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatAmount(transaction) {
  const amount = Number(transaction.amount);

  if (!Number.isFinite(amount)) return "—";

  const currency = String(transaction.currency || "usd").toUpperCase();
  const formatted = amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return currency === "USD" ? `$${formatted}` : `${formatted} ${currency}`;
}

function VendorAvatar({ vendor }) {
  const [imageError, setImageError] = useState(false);

  const displayName = vendor?.businessName || vendor?.name || "Vendor";
  const initial = displayName.charAt(0).toUpperCase() || "V";

  return (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-tomato-mist text-sm font-bold text-tomato-dark">
      {vendor?.image && !imageError ? (
        <img
          src={vendor.image}
          alt={displayName}
          onError={() => setImageError(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        initial
      )}
    </span>
  );
}

function StatusBadge({ status }) {
  const normalized = String(status || "").toLowerCase();

  if (normalized === "paid") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-success-soft px-2.5 py-1 text-xs font-bold capitalize text-success">
        <CheckCircle2 size={13} />
        Paid
      </span>
    );
  }

  if (normalized === "failed") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-tomato-soft px-2.5 py-1 text-xs font-bold capitalize text-tomato-dark">
        <XCircle size={13} />
        Failed
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-sand px-2.5 py-1 text-xs font-bold capitalize text-cocoa">
      <Clock3 size={13} />
      {normalized || "Unknown"}
    </span>
  );
}

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const fetchTransactions = async () => {
      setLoading(true);
      setError("");

      try {
        const token = await getTokenFromClient();

        const response = await fetch(`${API_URL}/admin/transactions`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
          signal: controller.signal,
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to load transactions.");
        }

        setTransactions(
          Array.isArray(data.transactions) ? data.transactions : [],
        );
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Admin transactions fetch error:", err);
          setError(err.message || "Something went wrong.");
          setTransactions([]);
          toast.error(err.message || "Failed to load transactions.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchTransactions();

    return () => controller.abort();
  }, [retry]);

  const paidCount = transactions.filter(
    (transaction) => String(transaction.status || "").toLowerCase() === "paid",
  ).length;

  const failedCount = transactions.filter(
    (transaction) =>
      String(transaction.status || "").toLowerCase() === "failed",
  ).length;

  const collectedTotal = transactions
    .filter(
      (transaction) =>
        String(transaction.status || "").toLowerCase() === "paid" &&
        String(transaction.currency || "usd").toLowerCase() === "usd",
    )
    .reduce((sum, transaction) => sum + (Number(transaction.amount) || 0), 0);

  const summaryCards = [
    { label: "Total Records", value: transactions.length },
    { label: "Paid", value: paidCount },
    { label: "Failed", value: failedCount },
    {
      label: "Collected (USD)",
      value: `$${collectedTotal.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
    },
  ];

  return (
    <div className="mx-auto w-full max-w-7xl space-y-7">
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "#29231f",
            color: "#f6efe3",
            border: "1px solid #e8b95f",
            borderRadius: "10px",
            fontSize: "14px",
          },
        }}
      />

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.18em] text-burnt-dark">
            <ShieldCheck size={16} />
            Admin Control
          </p>
          <h1 className="mt-3 text-3xl font-bold text-espresso sm:text-4xl">
            Transactions
          </h1>
          <p className="mt-2 text-cocoa">
            Vendor Premium subscription payments recorded by Stripe webhooks.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setRetry((value) => value + 1)}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-latte bg-parchment px-4 py-2.5 text-sm font-semibold text-cocoa transition hover:bg-cream disabled:opacity-50 sm:self-auto"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Read-only notice */}
      <div className="flex gap-3 rounded-xl border border-latte bg-burnt-soft p-4 text-sm text-cocoa">
        <ShieldCheck size={19} className="mt-0.5 shrink-0 text-burnt-dark" />
        <p>
          <span className="font-bold text-espresso">Read-only records.</span>{" "}
          Transactions are created automatically after Stripe verifies a
          payment. They cannot be edited or deleted from this dashboard.
        </p>
      </div>

      {/* Summary */}
      {!loading && !error && transactions.length > 0 && (
        <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {summaryCards.map((card) => (
            <div
              key={card.label}
              className="rounded-xl border border-latte bg-parchment p-5 shadow-sm"
            >
              <p className="text-sm font-medium text-muted">{card.label}</p>
              <p className="mt-2 text-2xl font-extrabold text-espresso">
                {card.value}
              </p>
            </div>
          ))}
        </section>
      )}

      {/* Loading */}
      {loading && (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((row) => (
            <div
              key={row}
              className="flex items-center gap-4 rounded-xl border border-latte bg-parchment p-4"
            >
              <div className="h-10 w-10 animate-pulse rounded-full bg-latte" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-1/3 animate-pulse rounded bg-latte" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-latte" />
              </div>
              <div className="h-6 w-20 animate-pulse rounded-full bg-latte" />
            </div>
          ))}
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="rounded-xl border border-tomato-line bg-parchment px-6 py-12 text-center">
          <p className="font-semibold text-espresso">
            Could not load transactions.
          </p>
          <p className="mt-2 text-sm text-muted">{error}</p>
          <button
            type="button"
            onClick={() => setRetry((value) => value + 1)}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-tomato px-5 py-3 text-sm font-semibold text-white transition hover:bg-tomato-dark"
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && transactions.length === 0 && (
        <div className="rounded-xl border border-dashed border-latte-deep bg-parchment px-6 py-16 text-center">
          <Receipt className="mx-auto h-12 w-12 text-burnt-light" />
          <h2 className="mt-4 text-xl font-bold text-espresso">
            No transactions yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
            Subscription payments will appear here automatically once a vendor
            completes a Premium checkout.
          </p>
        </div>
      )}

      {/* Transactions table */}
      {!loading && !error && transactions.length > 0 && (
        <section className="overflow-hidden rounded-xl border border-latte bg-parchment shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead>
                <tr className="border-b border-latte bg-burnt-soft text-xs uppercase tracking-wide text-cocoa">
                  <th scope="col" className="px-5 py-3.5 font-bold">
                    Vendor
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-bold">
                    Plan
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-bold">
                    Amount
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-bold">
                    Status
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-bold">
                    Date
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-bold">
                    Reference
                  </th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((transaction) => {
                  const vendor = transaction.vendor;

                  return (
                    <tr
                      key={transaction._id || transaction.stripeInvoiceId}
                      className="border-b border-sand transition last:border-b-0 hover:bg-cream"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <VendorAvatar vendor={vendor} />
                          <div className="min-w-0">
                            <p className="truncate font-bold text-espresso">
                              {vendor?.businessName ||
                                vendor?.name ||
                                "Vendor unavailable"}
                            </p>
                            <p className="truncate text-xs text-muted">
                              {vendor?.email || "No email available"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        {String(transaction.plan || "").toLowerCase() ===
                        "premium" ? (
                          <span className="inline-flex items-center gap-1.5 font-semibold text-saffron-dark">
                            <Crown size={15} />
                            Premium
                          </span>
                        ) : (
                          <span className="font-medium capitalize text-muted">
                            {transaction.plan || "—"}
                          </span>
                        )}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 font-bold text-espresso">
                        {formatAmount(transaction)}
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status={transaction.status} />
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-muted">
                        {formatDate(transaction.createdAt)}
                      </td>

                      <td className="px-5 py-4">
                        <p
                          className="max-w-[180px] truncate font-mono text-[11px] text-muted"
                          title={transaction.stripeInvoiceId || ""}
                        >
                          {transaction.stripeInvoiceId ||
                            transaction.stripeSubscriptionId ||
                            "—"}
                        </p>
                        {transaction.stripeInvoiceId &&
                          transaction.stripeSubscriptionId && (
                            <p
                              className="max-w-[180px] truncate font-mono text-[11px] text-muted-light"
                              title={transaction.stripeSubscriptionId}
                            >
                              {transaction.stripeSubscriptionId}
                            </p>
                          )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}

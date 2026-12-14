"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Crown,
  CheckCircle2,
  XCircle,
  RefreshCw,
  CreditCard,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";

import { getTokenFromClient } from "@/app/lib/getTokenFromClient";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

function formatDate(date) {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function SubscriptionPage() {
  const [subscription, setSubscription] = useState(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const fetchSubscription = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const token = await getTokenFromClient();

      if (!token) {
        throw new Error("Please sign in again.");
      }

      const response = await fetch(
        `${API_URL}/vendor/subscription`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to load subscription."
        );
      }

      setSubscription(data.subscription);
    } catch (err) {
      setError(
        err.message || "Something went wrong."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchSubscription();
  }, [fetchSubscription]);

  const handleCancelSubscription = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel your Premium subscription? You will keep Premium benefits until the current billing period ends."
    );

    if (!confirmed) return;

    try {
      setCancelling(true);
      setError("");
      setNotice("");

      const token = await getTokenFromClient();

      if (!token) {
        throw new Error("Please sign in again.");
      }

      const response = await fetch(
        `${API_URL}/vendor/subscription/cancel`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to cancel subscription."
        );
      }

      setNotice(data.message);

      await fetchSubscription(true);
    } catch (err) {
      setError(
        err.message || "Unable to cancel subscription."
      );
    } finally {
      setCancelling(false);
    }
  };

  const isPremium =
    subscription?.plan === "premium";

  const isCancellationScheduled =
    subscription?.cancelAtPeriodEnd === true;

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-red-500 border-t-transparent" />

          <p className="mt-4 text-sm text-gray-500">
            Loading subscription details...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-7">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="mb-2 text-sm font-semibold text-red-600">
            Vendor Dashboard
          </p>

          <h1 className="text-2xl font-bold text-[#2b1c16] sm:text-3xl">
            Subscription & Billing
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage your PizzaHub subscription and Premium benefits.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchSubscription(true)}
          disabled={refreshing || cancelling}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Feedback */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
        >
          <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
          {notice}
        </div>
      )}

      {/* Current Subscription */}
      <section className="overflow-hidden rounded-3xl border border-orange-100 bg-white shadow-sm">
        <div className="border-b border-orange-100 p-6 sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div
                className={`flex h-14 w-14 items-center justify-center rounded-2xl ${
                  isPremium
                    ? "bg-amber-100 text-amber-600"
                    : "bg-gray-100 text-gray-500"
                }`}
              >
                {isPremium ? (
                  <Crown size={30} />
                ) : (
                  <CreditCard size={28} />
                )}
              </div>

              <div>
                <p className="text-sm text-gray-500">
                  Your Current Plan
                </p>

                <h2 className="text-2xl font-extrabold capitalize text-[#2b1c16]">
                  {subscription?.plan || "Free"} Plan
                </h2>
              </div>
            </div>

            <span
              className={`inline-flex w-fit items-center gap-2 rounded-full px-4 py-2 text-sm font-bold ${
                isPremium
                  ? "bg-green-100 text-green-700"
                  : "bg-gray-100 text-gray-700"
              }`}
            >
              <CheckCircle2 size={16} />
              {isPremium ? "Premium Active" : "Free Plan"}
            </span>
          </div>
        </div>

        <div className="grid gap-6 p-6 sm:grid-cols-2 sm:p-8">
          <div>
            <p className="text-sm text-gray-500">
              Subscription Status
            </p>

            <p className="mt-2 font-semibold capitalize text-[#2b1c16]">
              {subscription?.status
                ? subscription.status.replaceAll("_", " ")
                : "No active subscription"}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">
              {isCancellationScheduled
                ? "Premium Access Until"
                : "Current Period Ends"}
            </p>

            <p className="mt-2 font-semibold text-[#2b1c16]">
              {formatDate(subscription?.expiresAt)}
            </p>
          </div>
        </div>

        {isCancellationScheduled && (
          <div className="mx-6 mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 sm:mx-8">
            <p className="font-bold">
              Cancellation scheduled
            </p>

            <p className="mt-1">
              Your Premium benefits will remain available until{" "}
              <strong>
                {formatDate(subscription?.expiresAt)}
              </strong>
              . Your subscription will not renew after that date.
            </p>
          </div>
        )}
      </section>

      {/* Plan Cards */}
      <section>
        <div className="mb-5">
          <h2 className="text-xl font-bold text-[#2b1c16]">
            Available Plans
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Choose the plan that works best for your restaurant.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Free Plan */}
          <div className="flex flex-col rounded-3xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
            <div>
              <h3 className="text-xl font-bold text-[#2b1c16]">
                Free Plan
              </h3>

              <div className="mt-4 flex items-end gap-2">
                <span className="text-4xl font-extrabold text-[#2b1c16]">
                  $0
                </span>

                <span className="pb-1 text-sm text-gray-500">
                  / forever
                </span>
              </div>

              <p className="mt-3 text-sm text-gray-500">
                Get started with the essential vendor features.
              </p>
            </div>

            <div className="my-7 space-y-4 text-sm text-gray-700">
              <p className="flex items-center gap-3">
                <CheckCircle2 size={18} className="text-green-600" />
                Up to 3 active menu items
              </p>

              <p className="flex items-center gap-3">
                <CheckCircle2 size={18} className="text-green-600" />
                Manage customer orders
              </p>

              <p className="flex items-center gap-3">
                <CheckCircle2 size={18} className="text-green-600" />
                Vendor dashboard access
              </p>
            </div>

            <div className="mt-auto rounded-xl bg-gray-100 px-4 py-3 text-center text-sm font-semibold text-gray-600">
              {isPremium
                ? "Available after Premium ends"
                : "Your current plan"}
            </div>
          </div>

          {/* Premium Plan */}
          <div className="relative flex flex-col rounded-3xl border-2 border-red-500 bg-white p-6 shadow-lg shadow-red-100 sm:p-8">
            <div className="absolute right-5 top-5 rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-600">
              PREMIUM
            </div>

            <div>
              <h3 className="text-xl font-bold text-[#2b1c16]">
                Premium Plan
              </h3>

              <div className="mt-4 flex items-end gap-2">
                <span className="text-4xl font-extrabold text-red-600">
                  $5
                </span>

                <span className="pb-1 text-sm text-gray-500">
                  / month
                </span>
              </div>

              <p className="mt-3 text-sm text-gray-500">
                Grow your restaurant with more visibility and flexibility.
              </p>
            </div>

            <div className="my-7 space-y-4 text-sm text-gray-700">
              <p className="flex items-center gap-3">
                <CheckCircle2 size={18} className="text-green-600" />
                Unlimited active menu items
              </p>

              <p className="flex items-center gap-3">
                <CheckCircle2 size={18} className="text-green-600" />
                Featured placement on homepage
              </p>

              <p className="flex items-center gap-3">
                <CheckCircle2 size={18} className="text-green-600" />
                Premium vendor badge
              </p>

              <p className="flex items-center gap-3">
                <CheckCircle2 size={18} className="text-green-600" />
                All Free plan features
              </p>
            </div>

            <div className="mt-auto">
              {!isPremium ? (
                <form
                  action="/api/stripe/checkout_sessions"
                  method="POST"
                >
                  <button
                    type="submit"
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-red-700"
                  >
                    <Crown size={18} />
                    Upgrade to Premium
                  </button>
                </form>
              ) : isCancellationScheduled ? (
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-center text-sm font-semibold text-amber-800">
                  Cancellation already scheduled
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="rounded-xl bg-green-50 px-4 py-3 text-center text-sm font-bold text-green-700">
                    <ShieldCheck
                      size={17}
                      className="mr-2 inline"
                    />
                    You are enjoying Premium
                  </div>

                  <button
                    type="button"
                    onClick={handleCancelSubscription}
                    disabled={
                      cancelling ||
                      !subscription?.canCancel
                    }
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <XCircle size={17} />
                    {cancelling
                      ? "Processing..."
                      : "Cancel Subscription"}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Security Note */}
      <div className="flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50 p-5 text-sm text-blue-800">
        <ShieldCheck size={21} className="mt-0.5 shrink-0" />

        <p>
          Payments are securely processed by Stripe. Premium access is
          activated only after the server verifies successful payment
          through the Stripe webhook.
        </p>
      </div>

      <div className="text-center text-sm text-gray-500">
        Need help?{" "}
        <Link
          href="/dashboard/profile-settings"
          className="font-semibold text-red-600 hover:underline"
        >
          Visit Profile Settings
        </Link>
      </div>
    </div>
  );
}
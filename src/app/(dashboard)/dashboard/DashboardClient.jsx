
"use client";

import { useCallback, useEffect, useState } from "react";
import { authClient } from "@/app/lib/auth-client";
import { getTokenFromClient } from "@/app/lib/getTokenFromClient";

import {
  LayoutDashboard,
  ShoppingBag,
  Pizza,
  ShieldCheck,
  Users,
  Store,
  Clock3,
  CheckCircle2,
  XCircle,
  RefreshCw,
  TrendingUp,
  ChartNoAxesCombined,
  Crown,
  ClipboardList,
  Package,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const roleMessages = {
  customer: "Explore delicious pizzas and keep track of your orders.",
  vendor: "Manage your menu items, customer orders, and subscription.",
  admin: "Manage users, review menu items, and monitor transactions.",
};

const formatNumber = (value) =>
  Number(value || 0).toLocaleString("en-BD");

const formatDate = (value) => {
  if (!value) return "No expiry date available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "No expiry date available";
  }

  return date.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  });
};

function StatCard({ title, value, icon: Icon, color, description }) {
  return (
    <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-center justify-between gap-3">
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-xl ${color}`}
        >
          <Icon size={23} />
        </div>

        <ChartNoAxesCombined className="text-gray-300" size={20} />
      </div>

      <p className="mt-5 text-sm font-medium text-gray-500">
        {title}
      </p>

      <h3 className="mt-1 text-2xl font-extrabold text-[#2b1c16]">
        {typeof value === "number" ? formatNumber(value) : value}
      </h3>

      {description && (
        <p className="mt-2 text-xs text-gray-400">
          {description}
        </p>
      )}
    </div>
  );
}

function ChartCard({ title, description, items }) {
  const maximum = Math.max(
    ...items.map((item) => item.value),
    1
  );

  return (
    <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-6">
        <h3 className="text-lg font-bold text-[#2b1c16]">
          {title}
        </h3>

        <p className="mt-1 text-sm text-gray-500">
          {description}
        </p>
      </div>

      <div className="space-y-5">
        {items.map((item) => (
          <div key={item.label}>
            <div className="mb-2 flex items-center justify-between gap-3">
              <span className="text-sm font-medium text-gray-600">
                {item.label}
              </span>

              <span className="text-sm font-bold text-[#2b1c16]">
                {formatNumber(item.value)}
              </span>
            </div>

            <div className="h-3 overflow-hidden rounded-full bg-gray-100">
              <div
                className={`h-full rounded-full transition-all duration-700 ${item.color}`}
                style={{
                  width: `${(item.value / maximum) * 100}%`,
                }}
              />
            </div>
          </div>
        ))}
      </div>

      {items.every((item) => item.value === 0) && (
        <p className="mt-4 text-center text-xs text-gray-400">
          No activity recorded yet.
        </p>
      )}
    </div>
  );
}

export default function DashboardPage() {
  const {
    data: session,
    isPending: sessionLoading,
  } = authClient.useSession();

  const user = session?.user;
  const role = String(user?.role || "customer").toLowerCase();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchStats = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const token = await getTokenFromClient();

      const response = await fetch(`${API_URL}/dashboard/overview`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to load dashboard statistics."
        );
      }

      setStats(data.stats);
    } catch (err) {
      setError(err.message || "Something went wrong.");

      if (!isRefresh) {
        setStats(null);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (sessionLoading || !user) return;

    fetchStats();
  }, [sessionLoading, user?.id, fetchStats]);

  if (sessionLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-red-100 border-t-red-600" />
      </div>
    );
  }

  const roleMessage =
    roleMessages[role] || "Welcome to your PizzaHub dashboard.";

  // Vendor statistics
  const vendorCards = [
    {
      title: "Total Menu Items",
      value: stats?.totalMenuItems ?? 0,
      icon: Pizza,
      color: "bg-orange-50 text-orange-600",
      description: "Your submitted items",
    },
    {
      title: "Active Items",
      value: stats?.activeMenuItems ?? 0,
      icon: CheckCircle2,
      color: "bg-green-50 text-green-600",
      description: "Approved and available",
    },
    {
      title: "Pending Orders",
      value: stats?.pendingOrders ?? 0,
      icon: Clock3,
      color: "bg-amber-50 text-amber-600",
      description: "Waiting for your response",
    },
    {
      title: "Accepted Orders",
      value: stats?.acceptedOrders ?? 0,
      icon: ShoppingBag,
      color: "bg-blue-50 text-blue-600",
      description: "Orders you accepted",
    },
    {
      title: "Subscription",
      value:
        stats?.subscriptionPlan?.toUpperCase() || "FREE",
      icon: Crown,
      color: "bg-purple-50 text-purple-600",
      description: "Current subscription plan",
    },
  ];

  // Customer statistics
  const customerCards = [
    {
      title: "Total Orders",
      value: stats?.totalOrders ?? 0,
      icon: ClipboardList,
      color: "bg-orange-50 text-orange-600",
      description: "All your orders",
    },
    {
      title: "Pending Orders",
      value: stats?.pendingOrders ?? 0,
      icon: Clock3,
      color: "bg-amber-50 text-amber-600",
      description: "Awaiting vendor response",
    },
    {
      title: "Accepted Orders",
      value: stats?.acceptedOrders ?? 0,
      icon: CheckCircle2,
      color: "bg-green-50 text-green-600",
      description: "Accepted by vendors",
    },
    {
      title: "Rejected Orders",
      value: stats?.rejectedOrders ?? 0,
      icon: XCircle,
      color: "bg-red-50 text-red-600",
      description: "Rejected by vendors",
    },
    {
      title: "Cancelled Orders",
      value: stats?.cancelledOrders ?? 0,
      icon: Package,
      color: "bg-gray-100 text-gray-600",
      description: "Orders cancelled by you",
    },
  ];

  // Admin statistics
  const adminCards = [
    {
      title: "Total Users",
      value: stats?.totalUsers ?? 0,
      icon: Users,
      color: "bg-orange-50 text-orange-600",
      description: "Registered accounts",
    },
    {
      title: "Total Vendors",
      value: stats?.totalVendors ?? 0,
      icon: Store,
      color: "bg-blue-50 text-blue-600",
      description: "Restaurant owners",
    },
    {
      title: "Total Customers",
      value: stats?.totalCustomers ?? 0,
      icon: Users,
      color: "bg-green-50 text-green-600",
      description: "Customer accounts",
    },
    {
      title: "Total Menu Items",
      value: stats?.totalMenuItems ?? 0,
      icon: Pizza,
      color: "bg-purple-50 text-purple-600",
      description: "Submitted menu items",
    },
    {
      title: "Pending Menu Items",
      value: stats?.pendingMenuItems ?? 0,
      icon: Clock3,
      color: "bg-amber-50 text-amber-600",
      description: "Awaiting admin review",
    },
    {
      title: "Transactions",
      value: stats?.totalTransactions ?? 0,
      icon: TrendingUp,
      color: "bg-red-50 text-red-600",
      description: "Recorded transactions",
    },
  ];

  const activeCards =
    role === "vendor"
      ? vendorCards
      : role === "admin"
        ? adminCards
        : customerCards;

  // Customer charts
  const customerCharts = [
    {
      title: "Order Status Breakdown",
      description: "Overview of your order activity.",
      items: [
        {
          label: "Pending",
          value: stats?.pendingOrders ?? 0,
          color: "bg-amber-500",
        },
        {
          label: "Accepted",
          value: stats?.acceptedOrders ?? 0,
          color: "bg-green-500",
        },
        {
          label: "Rejected",
          value: stats?.rejectedOrders ?? 0,
          color: "bg-red-500",
        },
        {
          label: "Cancelled",
          value: stats?.cancelledOrders ?? 0,
          color: "bg-gray-400",
        },
      ],
    },
  ];

  // Vendor charts
  const vendorCharts = [
    {
      title: "Order Activity",
      description: "Your incoming customer orders.",
      items: [
        {
          label: "Pending Orders",
          value: stats?.pendingOrders ?? 0,
          color: "bg-amber-500",
        },
        {
          label: "Accepted Orders",
          value: stats?.acceptedOrders ?? 0,
          color: "bg-green-500",
        },
      ],
    },
    {
      title: "Menu Item Availability",
      description: "Approved items compared with all other statuses.",
      items: [
        {
          label: "Active Items",
          value: stats?.activeMenuItems ?? 0,
          color: "bg-green-500",
        },
        {
          label: "Other Statuses",
          value: Math.max(
            0,
            (stats?.totalMenuItems ?? 0) -
              (stats?.activeMenuItems ?? 0)
          ),
          color: "bg-orange-400",
        },
      ],
    },
  ];

  // Admin charts
  const adminCharts = [
    {
      title: "User Distribution",
      description: "Registered account breakdown by role.",
      items: [
        {
          label: "Customers",
          value: stats?.totalCustomers ?? 0,
          color: "bg-green-500",
        },
        {
          label: "Vendors",
          value: stats?.totalVendors ?? 0,
          color: "bg-blue-500",
        },
        {
          label: "Admins",
          value: Math.max(
            0,
            (stats?.totalUsers ?? 0) -
              (stats?.totalCustomers ?? 0) -
              (stats?.totalVendors ?? 0)
          ),
          color: "bg-purple-500",
        },
      ],
    },
    {
      title: "Menu Review Overview",
      description: "Pending items compared with other menu statuses.",
      items: [
        {
          label: "Pending Review",
          value: stats?.pendingMenuItems ?? 0,
          color: "bg-amber-500",
        },
        {
          label: "Other Statuses",
          value: Math.max(
            0,
            (stats?.totalMenuItems ?? 0) -
              (stats?.pendingMenuItems ?? 0)
          ),
          color: "bg-green-500",
        },
      ],
    },
  ];

  const activeCharts =
    role === "vendor"
      ? vendorCharts
      : role === "admin"
        ? adminCharts
        : customerCharts;

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-red-600">
            PizzaHub Dashboard
          </p>

          <h1 className="mt-2 text-2xl font-extrabold text-gray-900 sm:text-3xl">
            Welcome back, {user?.name || "User"}!
          </h1>

          <p className="mt-2 text-gray-600">
            {roleMessage}
          </p>
        </div>

        <button
          onClick={() => fetchStats(true)}
          disabled={loading || refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh Stats
        </button>
      </div>

      {/* Welcome Banner */}
      <div className="overflow-hidden rounded-2xl bg-gradient-to-r from-red-600 to-orange-500 p-6 shadow-lg sm:p-8">
        <div className="max-w-2xl">
          <div className="mb-5 inline-flex rounded-xl bg-white/20 p-3 text-white">
            <LayoutDashboard className="h-8 w-8" />
          </div>

          <h2 className="text-2xl font-bold text-white sm:text-3xl">
            Your PizzaHub Workspace
          </h2>

          <p className="mt-3 leading-7 text-orange-50">
            Manage your PizzaHub activities from one place.
            Your dashboard is organized according to your account role.
          </p>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between"
        >
          <p>{error}</p>

          <button
            onClick={() => fetchStats()}
            className="font-semibold underline"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Statistics */}
      <section>
        <div className="mb-5">
          <h2 className="text-xl font-bold text-[#2b1c16]">
            Dashboard Overview
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Live statistics from your PizzaHub account.
          </p>
        </div>

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((number) => (
              <div
                key={number}
                className="animate-pulse rounded-2xl border border-gray-100 bg-white p-5"
              >
                <div className="h-12 w-12 rounded-xl bg-gray-100" />
                <div className="mt-5 h-4 w-1/2 rounded bg-gray-100" />
                <div className="mt-3 h-8 w-1/3 rounded bg-gray-100" />
              </div>
            ))}
          </div>
        ) : stats ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {activeCards.map((card) => (
              <StatCard key={card.title} {...card} />
            ))}
          </div>
        ) : (
          !error && (
            <p className="rounded-xl bg-white p-6 text-center text-gray-500">
              Dashboard statistics are not available.
            </p>
          )
        )}
      </section>

      {/* Vendor Subscription Information */}
      {role === "vendor" && stats && (
        <div className="rounded-2xl border border-purple-100 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                <Crown size={24} />
              </div>

              <div>
                <h3 className="font-bold text-[#2b1c16]">
                  Current Subscription
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  Your plan:{" "}
                  <span className="font-bold text-purple-600">
                    {(stats.subscriptionPlan || "free").toUpperCase()}
                  </span>
                </p>
              </div>
            </div>

            {stats.subscriptionExpiresAt && (
              <p className="text-sm text-gray-500">
                Expires:{" "}
                <span className="font-semibold text-gray-700">
                  {formatDate(stats.subscriptionExpiresAt)}
                </span>
              </p>
            )}
          </div>
        </div>
      )}

      {/* Charts */}
      <section>
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-red-600">
            <ChartNoAxesCombined size={23} />
          </div>

          <div>
            <h2 className="text-xl font-bold text-[#2b1c16]">
              Analytics & Insights
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Visual overview of your dashboard statistics.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="grid gap-5 lg:grid-cols-2">
            {[1, 2].map((number) => (
              <div
                key={number}
                className="h-60 animate-pulse rounded-2xl bg-gray-100"
              />
            ))}
          </div>
        ) : stats ? (
          <div className="grid gap-5 lg:grid-cols-2">
            {activeCharts.map((chart) => (
              <ChartCard key={chart.title} {...chart} />
            ))}
          </div>
        ) : null}
      </section>

      {/* Account Information */}
      <section className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-red-600">
            <ShieldCheck size={23} />
          </div>

          <div>
            <h2 className="font-bold text-[#2b1c16]">
              Account Information
            </h2>

            <p className="text-sm text-gray-500">
              Your current account details.
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-4 border-t border-gray-100 pt-5 sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase text-gray-400">
              Full Name
            </p>

            <p className="mt-1 font-semibold text-gray-700">
              {user?.name || "Not available"}
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase text-gray-400">
              Email
            </p>

            <p className="mt-1 break-all font-semibold text-gray-700">
              {user?.email || "Not available"}
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase text-gray-400">
              Account Role
            </p>

            <p className="mt-1 font-semibold capitalize text-red-600">
              {role}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}


"use client";

import { useCallback, useEffect, useState } from "react";
import {
  RefreshCw,
  MapPin,
  CalendarDays,
  Clock3,
  CheckCircle2,
  XCircle,
  Package,
  UserRound,
  ImageIcon,
  ClipboardList,
  AlertCircle,
} from "lucide-react";
import { toast, Toaster } from "react-hot-toast";
import { getTokenFromClient } from "@/app/lib/getTokenFromClient";
import OrderTimeline from "@/app/components/OrderTimeline";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const statusStyles = {
  pending: "bg-saffron-mist text-saffron-dark",
  accepted: "bg-green-100 text-green-700",
  rejected: "bg-tomato-mist text-tomato-dark",
  cancelled: "bg-sand text-cocoa",
};

const statusIcons = {
  pending: Clock3,
  accepted: CheckCircle2,
  rejected: XCircle,
  cancelled: XCircle,
};

function formatDate(value) {
  if (!value) return "Not available";

  const date = new Date(
    typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)
      ? `${value}T00:00:00`
      : value
  );

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  });
}

export default function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [processingOrderId, setProcessingOrderId] = useState("");
  const [confirmCancelId, setConfirmCancelId] = useState("");
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");

  const fetchOrders = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const token = await getTokenFromClient();

      const response = await fetch(`${API_URL}/customer/orders`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to load your orders."
        );
      }

      setOrders(Array.isArray(data.orders) ? data.orders : []);
    } catch (err) {
      setError(err.message || "Something went wrong.");

      if (!isRefresh) {
        setOrders([]);
      }

      toast.error(err.message || "Failed to load your orders.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleCancelOrder = async (orderId) => {
    try {
      setProcessingOrderId(orderId);
      setError("");

      const token = await getTokenFromClient();

      const response = await fetch(
        `${API_URL}/customer/orders/${orderId}/cancel`,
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
          data.message || "Failed to cancel your order."
        );
      }

      setConfirmCancelId("");

      toast.success(
        data.message || "Your order has been cancelled."
      );

      await fetchOrders(true);
    } catch (err) {
      setError(err.message || "Failed to cancel order.");
      toast.error(err.message || "Failed to cancel order.");
    } finally {
      setProcessingOrderId("");
    }
  };

  const counts = {
    all: orders.length,
    pending: orders.filter((order) => order.status === "pending").length,
    accepted: orders.filter((order) => order.status === "accepted").length,
    rejected: orders.filter((order) => order.status === "rejected").length,
    cancelled: orders.filter((order) => order.status === "cancelled").length,
  };

  const filters = [
    { label: "All Orders", value: "all" },
    { label: "Pending", value: "pending" },
    { label: "Accepted", value: "accepted" },
    { label: "Rejected", value: "rejected" },
    { label: "Cancelled", value: "cancelled" },
  ];

  const filteredOrders =
    filter === "all"
      ? orders
      : orders.filter((order) => order.status === filter);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-7 p-4 sm:p-6 lg:p-8">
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
          <p className="mb-2 text-sm font-semibold text-tomato">
            Customer Dashboard
          </p>

          <h1 className="text-2xl font-bold text-espresso sm:text-3xl">
            My Orders
          </h1>

          <p className="mt-2 text-sm text-muted">
            Track your orders, view delivery information and manage pending requests.
          </p>
        </div>

        <button
          onClick={() => fetchOrders(true)}
          disabled={loading || refreshing || Boolean(processingOrderId)}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-latte bg-parchment px-4 py-2.5 text-sm font-semibold text-cocoa transition hover:bg-cream disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh Orders
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          {
            label: "Total Orders",
            value: counts.all,
            icon: ClipboardList,
            color: "text-cocoa",
          },
          {
            label: "Pending",
            value: counts.pending,
            icon: Clock3,
            color: "text-saffron-dark",
          },
          {
            label: "Accepted",
            value: counts.accepted,
            icon: CheckCircle2,
            color: "text-green-600",
          },
          {
            label: "Rejected",
            value: counts.rejected,
            icon: XCircle,
            color: "text-tomato",
          },
        ].map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-sand bg-parchment p-4 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted">{stat.label}</p>
                <Icon size={19} className={stat.color} />
              </div>

              <p className="mt-3 text-2xl font-bold text-espresso">
                {loading ? "—" : stat.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Order Information */}
      <div className="rounded-2xl border border-latte bg-burnt-soft p-4">
        <div className="flex items-start gap-3">
          <Package
            className="mt-0.5 shrink-0 text-burnt-dark"
            size={20}
          />

          <div>
            <h2 className="font-semibold text-espresso">
              Your Order History
            </h2>

            <p className="mt-1 text-sm leading-6 text-cocoa">
              You can cancel an order only while its status is Pending.
              Once a Vendor accepts or rejects it, cancellation is no longer available.
            </p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {filters.map((item) => (
          <button
            key={item.value}
            onClick={() => setFilter(item.value)}
            className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
              filter === item.value
                ? "bg-tomato text-white"
                : "border border-latte bg-parchment text-cocoa hover:border-tomato-light"
            }`}
          >
            {item.label}

            {!loading && (
              <span className="ml-2 opacity-80">
                {counts[item.value]}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-tomato-line bg-tomato-soft px-4 py-3 text-sm text-tomato-dark"
        >
          {error}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="grid gap-5 lg:grid-cols-2">
          {[1, 2, 3, 4].map((number) => (
            <div
              key={number}
              className="animate-pulse rounded-2xl border border-sand bg-parchment p-5"
            >
              <div className="h-5 w-1/2 rounded bg-sand" />
              <div className="mt-5 h-24 rounded-xl bg-sand" />
              <div className="mt-4 h-4 w-full rounded bg-sand" />
              <div className="mt-3 h-4 w-2/3 rounded bg-sand" />
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && filteredOrders.length === 0 && (
        <div className="rounded-2xl border border-dashed border-latte-deep bg-parchment px-6 py-16 text-center">
          <ClipboardList
            size={38}
            className="mx-auto mb-4 text-burnt"
          />

          <h2 className="text-lg font-bold text-espresso">
            {orders.length === 0
              ? "You haven't placed any orders yet"
              : "No orders in this category"}
          </h2>

          <p className="mt-2 text-sm text-muted">
            {orders.length === 0
              ? "Explore our menu and order your favorite pizza."
              : "Try selecting another order status."}
          </p>
        </div>
      )}

      {/* Orders */}
      {!loading && filteredOrders.length > 0 && (
        <div className="grid gap-5 lg:grid-cols-2">
          {filteredOrders.map((order) => {
            const status = order.status || "pending";
            const StatusIcon = statusIcons[status] || AlertCircle;

            const item = order.item;
            const vendor = order.vendor;

            const imageUrl =
              item?.images?.[0] || item?.image || "";

            const isProcessing =
              processingOrderId === order._id;

            return (
              <article
                key={order._id}
                className="overflow-hidden rounded-2xl border border-sand bg-parchment shadow-sm transition hover:shadow-md"
              >
                {/* Order Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sand p-5">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-light">
                      Order ID
                    </p>

                    <p className="mt-1 text-sm font-semibold text-espresso">
                      #{order._id.slice(-8)}
                    </p>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold capitalize ${
                      statusStyles[status] || statusStyles.pending
                    }`}
                  >
                    <StatusIcon size={14} />
                    {status}
                  </span>
                </div>

                <div className="space-y-5 p-5">
                  {/* Ordered Item */}
                  <div className="flex gap-4 rounded-xl bg-cream p-3">
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={item?.itemName || "Ordered pizza"}
                        className="h-24 w-24 shrink-0 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-lg bg-sand text-muted-light">
                        <ImageIcon size={30} />
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-muted-light">
                        Ordered Item
                      </p>

                      <h3 className="mt-1 font-bold text-espresso">
                        {item?.itemName || "Item unavailable"}
                      </h3>

                      <p className="mt-1 text-xs text-muted">
                        {item?.category || "Category unavailable"}
                      </p>

                      <p className="mt-2 font-bold text-tomato">
                        ৳{Number(item?.price || 0).toLocaleString("en-BD")}
                      </p>
                    </div>
                  </div>

                  {/* Vendor Information */}
                  <div className="flex items-center gap-3">
                    {vendor?.image ? (
                      <img
                        src={vendor.image}
                        alt={vendor.businessName || "Restaurant"}
                        className="h-11 w-11 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-burnt-soft text-burnt-dark">
                        <UserRound size={21} />
                      </div>
                    )}

                    <div className="min-w-0">
                      <p className="text-xs text-muted-light">
                        Restaurant / Vendor
                      </p>

                      <p className="font-semibold text-espresso">
                        {vendor?.businessName || vendor?.name || "Vendor unavailable"}
                      </p>

                      {vendor?.email && (
                        <p className="break-all text-xs text-muted">
                          {vendor.email}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Delivery Information */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <p className="flex items-center gap-2 text-xs font-semibold text-muted-light">
                        <CalendarDays size={15} />
                        DELIVERY DATE
                      </p>

                      <p className="mt-2 text-sm font-semibold text-cocoa">
                        {formatDate(order.deliveryDate)}
                      </p>
                    </div>

                    <div>
                      <p className="flex items-center gap-2 text-xs font-semibold text-muted-light">
                        <Clock3 size={15} />
                        ORDER PLACED
                      </p>

                      <p className="mt-2 text-sm font-semibold text-cocoa">
                        {formatDate(order.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div>
                    <p className="flex items-center gap-2 text-xs font-semibold text-muted-light">
                      <MapPin size={15} />
                      DELIVERY ADDRESS
                    </p>

                    <p className="mt-2 text-sm leading-6 text-cocoa">
                      {order.deliveryAddress || "Address unavailable"}
                    </p>
                  </div>

                  {/* Customer Message */}
                  <div className="rounded-xl border border-sand p-3">
                    <p className="text-xs font-semibold text-muted-light">
                      ADDITIONAL MESSAGE
                    </p>

                    <p className="mt-2 text-sm leading-6 text-cocoa">
                      {order.message?.trim()
                        ? order.message
                        : "No additional instructions."}
                    </p>
                  </div>

                  {/* Order Status Timeline */}
                  <OrderTimeline order={order} />

                  {/* Status Feedback */}
                  {status === "pending" && (
                    <div className="rounded-xl border border-saffron-line bg-saffron-soft p-3 text-sm text-saffron-dark">
                      Your order is waiting for Vendor confirmation.
                    </div>
                  )}

                  {status === "accepted" && (
                    <div className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">
                      Your order has been accepted by the Vendor.
                    </div>
                  )}

                  {status === "rejected" && (
                    <div className="rounded-xl border border-tomato-line bg-tomato-soft p-3 text-sm text-tomato-dark">
                      Unfortunately, the Vendor rejected your order.
                    </div>
                  )}

                  {status === "cancelled" && (
                    <div className="rounded-xl border border-latte bg-cream p-3 text-sm text-cocoa">
                      You cancelled this order.
                    </div>
                  )}

                  {/* Cancel Order */}
                  {status === "pending" && (
                    <div className="border-t border-sand pt-4">
                      {confirmCancelId === order._id ? (
                        <div className="space-y-3 rounded-xl border border-tomato-line bg-tomato-soft p-3">
                          <p className="text-sm text-tomato-dark">
                            Are you sure you want to cancel this order?
                          </p>

                          <div className="grid grid-cols-2 gap-2">
                            <button
                              onClick={() => handleCancelOrder(order._id)}
                              disabled={Boolean(processingOrderId)}
                              className="rounded-lg bg-tomato px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-tomato-dark disabled:opacity-50"
                            >
                              {isProcessing
                                ? "Cancelling..."
                                : "Confirm Cancel"}
                            </button>

                            <button
                              onClick={() => setConfirmCancelId("")}
                              disabled={Boolean(processingOrderId)}
                              className="rounded-lg border border-latte bg-parchment px-3 py-2.5 text-sm font-semibold text-cocoa"
                            >
                              Keep Order
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          onClick={() => setConfirmCancelId(order._id)}
                          disabled={Boolean(processingOrderId)}
                          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-tomato-line px-4 py-3 text-sm font-semibold text-tomato transition hover:bg-tomato-soft disabled:opacity-50"
                        >
                          <XCircle size={17} />
                          Cancel Order
                        </button>
                      )}
                    </div>
                  )}

                  {status !== "pending" && (
                    <div className="rounded-xl border border-sand bg-cream p-3 text-center text-sm text-muted">
                      This order can no longer be cancelled.
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

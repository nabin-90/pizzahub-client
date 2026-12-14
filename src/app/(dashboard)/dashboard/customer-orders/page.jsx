"use client";

import { useCallback, useEffect, useState } from "react";
import {
  RefreshCw,
  MapPin,
  CalendarDays,
  Mail,
  UserRound,
  Package,
  Clock3,
  CheckCircle2,
  XCircle,
  ImageIcon,
  ClipboardList,
} from "lucide-react";
import { toast, Toaster } from "react-hot-toast";
import { getTokenFromClient } from "@/app/lib/getTokenFromClient";
import OrderTimeline from "@/app/components/OrderTimeline";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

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

  const date = new Date(value);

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

export default function CustomerOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [processingOrderId, setProcessingOrderId] = useState("");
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

      const response = await fetch(`${API_URL}/vendor/orders`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load customer orders.");
      }

      setOrders(Array.isArray(data.orders) ? data.orders : []);
    } catch (err) {
      setError(err.message || "Something went wrong.");

      if (!isRefresh) {
        setOrders([]);
      }

      toast.error(err.message || "Failed to load customer orders.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleOrderAction = async (order, status) => {
    try {
      setProcessingOrderId(order._id);
      setError("");

      const token = await getTokenFromClient();

      const response = await fetch(
        `${API_URL}/vendor/orders/${order._id}/status`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `Failed to ${status} order.`);
      }

      toast.success(data.message || `Order ${status} successfully.`);

      await fetchOrders(true);
    } catch (err) {
      setError(err.message || "Failed to update order.");
      toast.error(err.message || "Failed to update order.");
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
            Vendor Dashboard
          </p>

          <h1 className="text-2xl font-bold text-espresso sm:text-3xl">
            Customer Orders
          </h1>

          <p className="mt-2 text-sm text-muted">
            View incoming customer orders and manage their status.
          </p>
        </div>

        <button
          onClick={() => fetchOrders(true)}
          disabled={loading || refreshing || Boolean(processingOrderId)}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-latte bg-parchment px-4 py-2.5 text-sm font-semibold text-cocoa transition hover:bg-cream disabled:opacity-50"
        >
          <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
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

      {/* Information */}
      <div className="rounded-2xl border border-latte bg-burnt-soft p-4">
        <div className="flex items-start gap-3">
          <Clock3 className="mt-0.5 shrink-0 text-burnt-dark" size={20} />

          <div>
            <h2 className="font-semibold text-espresso">
              Manage incoming orders
            </h2>

            <p className="mt-1 text-sm leading-6 text-cocoa">
              You can accept or reject only Pending orders. Once an order is
              processed, its status cannot be changed.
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
              <span className="ml-2 opacity-80">{counts[item.value]}</span>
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

      {/* Empty state */}
      {!loading && !error && filteredOrders.length === 0 && (
        <div className="rounded-2xl border border-dashed border-latte-deep bg-parchment px-6 py-16 text-center">
          <ClipboardList size={38} className="mx-auto mb-4 text-burnt" />

          <h2 className="text-lg font-bold text-espresso">
            {orders.length === 0
              ? "No customer orders yet"
              : "No orders in this category"}
          </h2>

          <p className="mt-2 text-sm text-muted">
            {orders.length === 0
              ? "New orders from customers will appear here."
              : "Try selecting another order status."}
          </p>
        </div>
      )}

      {/* Orders */}
      {!loading && filteredOrders.length > 0 && (
        <div className="grid gap-5 lg:grid-cols-2">
          {filteredOrders.map((order) => {
            const status = order.status || "pending";
            const StatusIcon = statusIcons[status] || Clock3;

            const item = order.item;
            const customer = order.customer;

            const imageUrl = item?.images?.[0] || item?.image || "";

            const isProcessing = processingOrderId === order._id;

            return (
              <article
                key={order._id}
                className="overflow-hidden rounded-2xl border border-sand bg-parchment shadow-sm transition hover:shadow-md"
              >
                {/* Order header */}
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
                  {/* Customer information */}
                  <div className="flex items-center gap-3">
                    {customer?.image ? (
                      <img
                        src={customer.image}
                        alt={customer.name || "Customer"}
                        className="h-12 w-12 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-burnt-soft text-burnt-dark">
                        <UserRound size={22} />
                      </div>
                    )}

                    <div className="min-w-0">
                      <h3 className="font-bold text-espresso">
                        {customer?.name || "Customer"}
                      </h3>

                      <p className="flex items-center gap-1 break-all text-sm text-muted">
                        <Mail size={13} className="shrink-0" />
                        {customer?.email || "Email unavailable"}
                      </p>
                    </div>
                  </div>

                  {/* Ordered item */}
                  <div className="flex gap-4 rounded-xl bg-cream p-3">
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={item?.itemName || "Ordered item"}
                        className="h-24 w-24 shrink-0 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-lg bg-sand text-muted-light">
                        <ImageIcon size={30} />
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-muted-light">Ordered Item</p>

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

                  {/* Delivery information */}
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
                        <Package size={15} />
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

                  {/* Customer message */}
                  <div className="rounded-xl border border-sand p-3">
                    <p className="text-xs font-semibold text-muted-light">
                      CUSTOMER MESSAGE
                    </p>

                    <p className="mt-2 text-sm leading-6 text-cocoa">
                      {order.message?.trim()
                        ? order.message
                        : "No additional instructions."}
                    </p>
                  </div>

                  {/* Order Status Timeline */}
                  <OrderTimeline order={order} />

                  {/* Accept / Reject / Order Status Message */}
                  {status === "pending" ? (
                    <div className="grid grid-cols-2 gap-3 border-t border-sand pt-4">
                      <button
                        onClick={() => handleOrderAction(order, "accepted")}
                        disabled={Boolean(processingOrderId)}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <CheckCircle2 size={17} />
                        {isProcessing ? "Processing..." : "Accept Order"}
                      </button>

                      <button
                        onClick={() => handleOrderAction(order, "rejected")}
                        disabled={Boolean(processingOrderId)}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-tomato px-4 py-3 text-sm font-semibold text-white transition hover:bg-tomato-dark disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <XCircle size={17} />
                        Reject Order
                      </button>
                    </div>
                  ) : (
                    <div
                      className={`rounded-xl border p-3 text-center text-sm font-medium ${
                        status === "cancelled"
                          ? "border-latte bg-burnt-soft text-burnt-dark"
                          : status === "accepted"
                            ? "border-green-100 bg-green-50 text-green-700"
                            : status === "rejected"
                              ? "border-tomato-mist bg-tomato-soft text-tomato-dark"
                              : "border-sand bg-cream text-muted"
                      }`}
                    >
                      {status === "cancelled"
                        ? "This order was cancelled by the customer."
                        : status === "accepted"
                          ? "You have accepted this order."
                          : status === "rejected"
                            ? "You have rejected this order."
                            : "This order has already been processed."}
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

import { Package, CheckCircle2, XCircle, Ban, History } from "lucide-react";

import { buildOrderTimeline } from "@/app/lib/orderTimeline";

const STATUS_META = {
  pending: {
    label: "Order Placed",
    description: "Order placed by the customer",
    icon: Package,
    dotClass: "border-saffron-line bg-saffron-soft text-saffron-dark",
  },
  accepted: {
    label: "Accepted",
    description: "Accepted by the vendor",
    icon: CheckCircle2,
    dotClass: "border-success/40 bg-success-soft text-success",
  },
  rejected: {
    label: "Rejected",
    description: "Rejected by the vendor",
    icon: XCircle,
    dotClass: "border-tomato-line bg-tomato-soft text-tomato-dark",
  },
  cancelled: {
    label: "Cancelled",
    description: "Cancelled by the customer",
    icon: Ban,
    dotClass: "border-latte-deep bg-sand text-muted",
  },
};

function formatTimestamp(date) {
  if (!date) return "Time not recorded";

  return date.toLocaleString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function OrderTimeline({ order }) {
  const events = buildOrderTimeline(order);

  if (events.length === 0) return null;

  return (
    <section
      aria-label="Order status timeline"
      className="rounded-xl border border-sand bg-cream p-4 sm:p-5"
    >
      <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-muted-light">
        <History size={15} className="text-burnt" />
        Order Timeline
      </h3>

      <ol className="relative mt-4 space-y-4">
        {/* Track */}
        <span
          aria-hidden="true"
          className="absolute bottom-3 left-[15px] top-3 w-px bg-latte"
        />

        {events.map((event, index) => {
          const meta = STATUS_META[event.status];
          const Icon = meta.icon;
          const isCurrent = index === events.length - 1;

          return (
            <li key={`${event.status}-${index}`} className="relative flex gap-3">
              <span
                className={`z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border ${meta.dotClass} ${
                  isCurrent ? "ring-2 ring-saffron-line ring-offset-2 ring-offset-cream" : ""
                }`}
              >
                <Icon size={16} aria-hidden="true" />
              </span>

              <div className="min-w-0 flex-1 pt-0.5">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <p className="text-sm font-bold text-espresso">
                    {meta.label}
                  </p>
                  {isCurrent && (
                    <span className="rounded-full bg-burnt-soft px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-burnt-dark">
                      Current Status
                    </span>
                  )}
                </div>

                <p className="mt-0.5 text-xs text-muted">
                  {meta.description}
                </p>
              </div>

              <p className="shrink-0 pt-0.5 text-right text-xs font-medium text-muted">
                {formatTimestamp(event.at)}
              </p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

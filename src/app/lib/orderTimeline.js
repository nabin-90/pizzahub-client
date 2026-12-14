const ORDER_STATUSES = ["pending", "accepted", "rejected", "cancelled"];

function normalizeStatus(value) {
  if (typeof value !== "string") return null;

  const status = value.trim().toLowerCase();
  return ORDER_STATUSES.includes(status) ? status : null;
}

function validDateValue(value) {
  if (!value) return null;

  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function dedupeConsecutive(events) {
  return events.filter(
    (event, index) =>
      index === 0 || event.status !== events[index - 1].status,
  );
}

/**
 * Build the timeline events to display for an order.
 *
 * Server-recorded `statusHistory` is authoritative when present. Orders
 * created before history tracking fall back to their existing fields only:
 * the placed event uses `createdAt`, and a terminal event uses the real
 * `cancelledAt`/`updatedAt` timestamps already stored on the order. No
 * event or timestamp is invented — a missing timestamp stays null.
 */
export function buildOrderTimeline(order) {
  if (!order || typeof order !== "object") return [];

  const currentStatus = normalizeStatus(order.status);
  const createdAt = validDateValue(order.createdAt);

  const derivedCurrentEvent = () => {
    if (!currentStatus) return null;

    const at =
      validDateValue(order.cancelledAt) ||
      validDateValue(order.updatedAt) ||
      null;

    return currentStatus === "pending"
      ? { status: "pending", at: createdAt }
      : { status: currentStatus, at };
  };

  const history = Array.isArray(order.statusHistory)
    ? order.statusHistory
    : [];

  const historyEvents = history
    .map((entry) => {
      const status = normalizeStatus(entry?.status);
      if (!status) return null;

      return { status, at: validDateValue(entry.at) };
    })
    .filter(Boolean)
    .sort((a, b) => {
      const aTime = a.at ? a.at.getTime() : Number.POSITIVE_INFINITY;
      const bTime = b.at ? b.at.getTime() : Number.POSITIVE_INFINITY;
      return aTime - bTime;
    });

  if (historyEvents.length > 0) {
    const events = [...historyEvents];

    // Legacy orders may only have the terminal history entry (pushed by
    // the first post-tracking transition). The order was still placed at
    // createdAt, which is a real stored timestamp.
    if (events[0].status !== "pending" && createdAt) {
      events.unshift({ status: "pending", at: createdAt });
    }

    // Keep the timeline consistent with the order's current status if the
    // recorded history ever lags behind it (derived from stored fields).
    const currentEvent = derivedCurrentEvent();
    if (
      currentEvent &&
      events[events.length - 1].status !== currentEvent.status
    ) {
      events.push(currentEvent);
    }

    return dedupeConsecutive(events);
  }

  // Legacy order without any recorded history.
  const events = [{ status: "pending", at: createdAt }];

  if (currentStatus && currentStatus !== "pending") {
    events.push(derivedCurrentEvent());
  }

  return dedupeConsecutive(events);
}

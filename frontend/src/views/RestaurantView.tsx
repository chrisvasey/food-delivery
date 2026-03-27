import { useState, useEffect } from "react";
import { api, type Restaurant, type Order, type OrderStatus } from "../api";
import { StatusBadge } from "../components/StatusBadge";

const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  pending: "confirmed",
  confirmed: "preparing",
  preparing: "ready",
  ready: "delivered",
};

const NEXT_LABEL: Partial<Record<OrderStatus, string>> = {
  pending: "Confirm",
  confirmed: "Start Preparing",
  preparing: "Mark Ready",
  ready: "Mark Delivered",
};

const STATUS_TABS: { key: OrderStatus | "all"; label: string }[] = [
  { key: "all", label: "All Orders" },
  { key: "pending", label: "Pending" },
  { key: "confirmed", label: "Confirmed" },
  { key: "preparing", label: "Preparing" },
  { key: "ready", label: "Ready" },
  { key: "delivered", label: "Delivered" },
];

export function RestaurantView({ sseOrder }: { sseOrder: Order | null }) {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all");
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  useEffect(() => {
    api.getRestaurants().then((rs) => {
      setRestaurants(rs);
      if (rs.length > 0) setSelectedId(rs[0].id);
    });
  }, []);

  useEffect(() => {
    if (selectedId != null) {
      api.getOrders(selectedId).then(setOrders);
    }
  }, [selectedId]);

  // Real-time SSE updates
  useEffect(() => {
    if (!sseOrder) return;
    if (selectedId != null && sseOrder.restaurant_id === selectedId) {
      setOrders((prev) => {
        const existing = prev.findIndex((o) => o.id === sseOrder.id);
        if (existing >= 0) {
          const updated = [...prev];
          updated[existing] = sseOrder;
          return updated;
        }
        return [sseOrder, ...prev];
      });
    }
  }, [sseOrder, selectedId]);

  const advance = async (order: Order) => {
    const next = NEXT_STATUS[order.status];
    if (!next) return;
    setUpdatingId(order.id);
    try {
      const updated = await api.updateOrderStatus(order.id, next);
      setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, ...updated } : o)));
    } finally {
      setUpdatingId(null);
    }
  };

  const cancel = async (order: Order) => {
    if (!confirm("Cancel this order?")) return;
    setUpdatingId(order.id);
    try {
      const updated = await api.updateOrderStatus(order.id, "cancelled");
      setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, ...updated } : o)));
    } finally {
      setUpdatingId(null);
    }
  };

  const filtered =
    statusFilter === "all"
      ? orders
      : orders.filter((o) => o.status === statusFilter);

  const counts = orders.reduce<Record<string, number>>((acc, o) => {
    acc[o.status] = (acc[o.status] ?? 0) + 1;
    return acc;
  }, {});

  const activeCount = orders.filter((o) =>
    ["pending", "confirmed", "preparing", "ready"].includes(o.status)
  ).length;

  return (
    <div>
      {/* Restaurant selector */}
      <div className="flex items-center gap-4 mb-6 flex-wrap">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Restaurant Dashboard</h2>
          <p className="text-slate-500 text-sm mt-0.5">Manage incoming orders</p>
        </div>
        <div className="ml-auto">
          <select
            value={selectedId ?? ""}
            onChange={(e) => setSelectedId(Number(e.target.value))}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-orange-400"
          >
            {restaurants.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {(["pending", "confirmed", "preparing", "ready"] as OrderStatus[]).map((s) => (
          <div key={s} className="bg-white rounded-lg border border-slate-200 p-4 text-center">
            <div className="text-2xl font-bold text-slate-800">{counts[s] ?? 0}</div>
            <div className="text-xs text-slate-500 capitalize mt-0.5">{s}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-4 overflow-x-auto pb-1">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setStatusFilter(tab.key)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
              statusFilter === tab.key
                ? "bg-orange-500 text-white"
                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
            }`}
          >
            {tab.label}
            {tab.key !== "all" && counts[tab.key] ? (
              <span className="ml-1.5 bg-white/25 text-current rounded-full px-1.5 text-xs">
                {counts[tab.key]}
              </span>
            ) : null}
          </button>
        ))}
      </div>

      {/* Orders */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <div className="text-4xl mb-2">📋</div>
          <p>No orders{statusFilter !== "all" ? ` with status "${statusFilter}"` : ""}</p>
          {activeCount === 0 && statusFilter === "all" && (
            <p className="text-sm mt-1">Orders will appear here as customers place them</p>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((order) => (
            <div
              key={order.id}
              className={`bg-white rounded-xl border p-5 transition-all ${
                ["pending", "confirmed"].includes(order.status)
                  ? "border-orange-200 shadow-sm shadow-orange-50"
                  : "border-slate-200"
              }`}
            >
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-slate-800">Order #{order.id}</span>
                    <StatusBadge status={order.status} />
                  </div>
                  <p className="text-slate-600 mt-1 font-medium">{order.customer_name}</p>
                  {order.customer_address && (
                    <p className="text-sm text-slate-400 mt-0.5">📍 {order.customer_address}</p>
                  )}
                  <p className="text-xs text-slate-400 mt-1">
                    {new Date(order.created_at).toLocaleString()}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-lg font-bold text-orange-600">${order.total.toFixed(2)}</div>
                  <div className="flex gap-2 mt-2 justify-end">
                    {NEXT_STATUS[order.status] && (
                      <button
                        onClick={() => advance(order)}
                        disabled={updatingId === order.id}
                        className="bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white text-sm font-medium px-3 py-1.5 rounded-lg transition-colors"
                      >
                        {updatingId === order.id ? "..." : NEXT_LABEL[order.status]}
                      </button>
                    )}
                    {["pending", "confirmed", "preparing"].includes(order.status) && (
                      <button
                        onClick={() => cancel(order)}
                        disabled={updatingId === order.id}
                        className="border border-red-200 text-red-500 hover:bg-red-50 text-sm font-medium px-3 py-1.5 rounded-lg transition-colors"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Items */}
              {order.items && order.items.length > 0 && (
                <div className="mt-3 pt-3 border-t border-slate-100">
                  <div className="flex flex-wrap gap-x-4 gap-y-1">
                    {order.items.map((item) => (
                      <span key={item.id} className="text-sm text-slate-600">
                        {item.quantity}× {item.name}
                      </span>
                    ))}
                  </div>
                  {order.notes && (
                    <p className="text-sm text-amber-700 bg-amber-50 rounded px-2 py-1 mt-2 inline-block">
                      Note: {order.notes}
                    </p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

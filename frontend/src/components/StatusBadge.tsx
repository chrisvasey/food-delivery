import type { OrderStatus } from "../api";

const config: Record<OrderStatus, { label: string; className: string }> = {
  pending: { label: "Pending", className: "bg-yellow-100 text-yellow-800 border border-yellow-200" },
  confirmed: { label: "Confirmed", className: "bg-blue-100 text-blue-800 border border-blue-200" },
  preparing: { label: "Preparing", className: "bg-orange-100 text-orange-800 border border-orange-200" },
  ready: { label: "Ready", className: "bg-green-100 text-green-800 border border-green-200" },
  delivered: { label: "Delivered", className: "bg-gray-100 text-gray-700 border border-gray-200" },
  cancelled: { label: "Cancelled", className: "bg-red-100 text-red-700 border border-red-200" },
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  const { label, className } = config[status] ?? config.pending;
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${className}`}>
      {label}
    </span>
  );
}

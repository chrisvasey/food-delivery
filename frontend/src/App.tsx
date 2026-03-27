import { useState, useCallback } from "react";
import "./index.css";
import { CustomerView } from "./views/CustomerView";
import { RestaurantView } from "./views/RestaurantView";
import { AdminView } from "./views/AdminView";
import { useSSE } from "./hooks/useSSE";
import type { Order } from "./api";

type Tab = "customer" | "restaurant" | "admin";

const TABS: { key: Tab; label: string; icon: string }[] = [
  { key: "customer", label: "Customer", icon: "🛍️" },
  { key: "restaurant", label: "Restaurant", icon: "👨‍🍳" },
  { key: "admin", label: "Admin", icon: "⚙️" },
];

export default function App() {
  const [tab, setTab] = useState<Tab>("customer");
  const [sseOrder, setSseOrder] = useState<Order | null>(null);
  const [connected, setConnected] = useState(false);

  const handleSSE = useCallback(
    (event: { type: string; payload?: unknown }) => {
      if (event.type === "connected") {
        setConnected(true);
        return;
      }
      if (event.type === "order:created" || event.type === "order:updated") {
        setSseOrder(event.payload as Order);
      }
    },
    []
  );

  useSSE(handleSSE);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top bar */}
      <header className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex items-center h-14 gap-6">
            {/* Logo */}
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-2xl">🍕</span>
              <span className="font-bold text-slate-800 text-lg hidden sm:block">QuickBite</span>
            </div>

            {/* Tabs */}
            <nav className="flex gap-1">
              {TABS.map(({ key, label, icon }) => (
                <button
                  key={key}
                  onClick={() => setTab(key)}
                  className={`flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    tab === key
                      ? "bg-orange-500 text-white shadow-sm"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  <span>{icon}</span>
                  <span className="hidden sm:inline">{label}</span>
                </button>
              ))}
            </nav>

            {/* SSE indicator */}
            <div className="ml-auto flex items-center gap-1.5 text-xs text-slate-400">
              <span
                className={`w-2 h-2 rounded-full ${
                  connected ? "bg-green-400 animate-pulse" : "bg-slate-300"
                }`}
              />
              <span className="hidden sm:inline">{connected ? "Live" : "Connecting..."}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-6xl mx-auto px-4 py-6">
        {tab === "customer" && <CustomerView sseOrder={sseOrder} />}
        {tab === "restaurant" && <RestaurantView sseOrder={sseOrder} />}
        {tab === "admin" && <AdminView sseOrder={sseOrder} />}
      </main>
    </div>
  );
}

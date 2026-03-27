import { useState, useEffect } from "react";
import { api, type Restaurant, type MenuItem, type Order, type OrderStatus } from "../api";
import { StatusBadge } from "../components/StatusBadge";

type CartItem = {
  menu_item_id: number;
  name: string;
  price: number;
  quantity: number;
};

type Screen = "restaurants" | "menu" | "cart" | "order";

export function CustomerView({ sseOrder }: { sseOrder: Order | null }) {
  const [screen, setScreen] = useState<Screen>("restaurants");
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api.getRestaurants().then(setRestaurants);
  }, []);

  // Track SSE updates for the current order
  useEffect(() => {
    if (sseOrder && order && sseOrder.id === order.id) {
      setOrder(sseOrder);
    }
  }, [sseOrder, order]);

  const openRestaurant = async (r: Restaurant) => {
    setSelectedRestaurant(r);
    setMenuItems(await api.getMenu(r.id));
    setCart([]);
    setScreen("menu");
  };

  const addToCart = (item: MenuItem) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.menu_item_id === item.id);
      if (existing) {
        return prev.map((c) =>
          c.menu_item_id === item.id ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [...prev, { menu_item_id: item.id, name: item.name, price: item.price, quantity: 1 }];
    });
  };

  const removeFromCart = (id: number) => {
    setCart((prev) =>
      prev
        .map((c) => (c.menu_item_id === id ? { ...c, quantity: c.quantity - 1 } : c))
        .filter((c) => c.quantity > 0)
    );
  };

  const cartTotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  const cartCount = cart.reduce((s, i) => s + i.quantity, 0);

  const placeOrder = async () => {
    if (!selectedRestaurant || !customerName.trim()) {
      setError("Please enter your name.");
      return;
    }
    if (cart.length === 0) {
      setError("Your cart is empty.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const newOrder = await api.createOrder({
        restaurant_id: selectedRestaurant.id,
        customer_name: customerName.trim(),
        customer_address: customerAddress.trim(),
        notes: notes.trim(),
        items: cart,
      });
      setOrder(newOrder);
      setCart([]);
      setScreen("order");
    } catch {
      setError("Failed to place order. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const groupedMenu = menuItems.reduce<Record<string, MenuItem[]>>((acc, item) => {
    const cat = item.category || "Other";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(item);
    return acc;
  }, {});

  // ── Restaurants List ───────────────────────────────────────────────────────
  if (screen === "restaurants") {
    return (
      <div>
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-slate-800">Order Food</h2>
          <p className="text-slate-500 mt-1">Choose a restaurant to get started</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {restaurants.map((r) => (
            <button
              key={r.id}
              onClick={() => openRestaurant(r)}
              disabled={!r.is_open}
              className="text-left bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-orange-300 transition-all duration-200 overflow-hidden group disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="h-40 bg-slate-100 overflow-hidden">
                {r.image_url ? (
                  <img
                    src={r.image_url}
                    alt={r.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-4xl">🍽️</div>
                )}
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-slate-800 text-lg">{r.name}</h3>
                  <span
                    className={`shrink-0 text-xs px-2 py-0.5 rounded-full font-medium ${
                      r.is_open
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-600"
                    }`}
                  >
                    {r.is_open ? "Open" : "Closed"}
                  </span>
                </div>
                <p className="text-sm text-orange-600 font-medium mt-0.5">{r.cuisine}</p>
                <p className="text-sm text-slate-500 mt-1 line-clamp-2">{r.description}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // ── Menu ────────────────────────────────────────────────────────────────────
  if (screen === "menu" && selectedRestaurant) {
    return (
      <div>
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => setScreen("restaurants")}
            className="text-slate-500 hover:text-slate-700 flex items-center gap-1 text-sm"
          >
            ← Back
          </button>
          <div>
            <h2 className="text-2xl font-bold text-slate-800">{selectedRestaurant.name}</h2>
            <p className="text-sm text-slate-500">{selectedRestaurant.cuisine} · {selectedRestaurant.description}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Menu items */}
          <div className="lg:col-span-2 space-y-6">
            {Object.entries(groupedMenu).map(([category, items]) => (
              <div key={category}>
                <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3">
                  {category}
                </h3>
                <div className="space-y-2">
                  {items
                    .filter((i) => i.is_available)
                    .map((item) => {
                      const inCart = cart.find((c) => c.menu_item_id === item.id);
                      return (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-4 bg-white rounded-lg border border-slate-200 p-4"
                        >
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-slate-800">{item.name}</p>
                            <p className="text-sm text-slate-500 mt-0.5 truncate">{item.description}</p>
                            <p className="text-orange-600 font-semibold mt-1">${item.price.toFixed(2)}</p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {inCart ? (
                              <>
                                <button
                                  onClick={() => removeFromCart(item.id)}
                                  className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 font-bold"
                                >
                                  −
                                </button>
                                <span className="w-5 text-center font-medium">{inCart.quantity}</span>
                              </>
                            ) : null}
                            <button
                              onClick={() => addToCart(item)}
                              className="w-7 h-7 rounded-full bg-orange-100 hover:bg-orange-200 flex items-center justify-center text-orange-600 font-bold"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            ))}
          </div>

          {/* Cart sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl border border-slate-200 p-4 sticky top-4">
              <h3 className="font-semibold text-slate-800 mb-3">Your Cart</h3>
              {cart.length === 0 ? (
                <p className="text-slate-400 text-sm">Add items to get started</p>
              ) : (
                <>
                  <div className="space-y-2 mb-4">
                    {cart.map((item) => (
                      <div key={item.menu_item_id} className="flex justify-between text-sm">
                        <span className="text-slate-700">
                          {item.quantity}× {item.name}
                        </span>
                        <span className="text-slate-500 shrink-0 ml-2">
                          ${(item.price * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-slate-100 pt-3 flex justify-between font-semibold">
                    <span>Total</span>
                    <span className="text-orange-600">${cartTotal.toFixed(2)}</span>
                  </div>
                  <button
                    onClick={() => setScreen("cart")}
                    className="mt-4 w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-2.5 rounded-lg transition-colors"
                  >
                    Checkout ({cartCount})
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Checkout ────────────────────────────────────────────────────────────────
  if (screen === "cart") {
    return (
      <div className="max-w-lg mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => setScreen("menu")}
            className="text-slate-500 hover:text-slate-700 text-sm"
          >
            ← Back to menu
          </button>
          <h2 className="text-2xl font-bold text-slate-800">Checkout</h2>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 mb-4">
          <h3 className="font-semibold text-slate-700 mb-3">Order Summary</h3>
          <div className="space-y-2 text-sm">
            {cart.map((item) => (
              <div key={item.menu_item_id} className="flex justify-between">
                <span className="text-slate-700">{item.quantity}× {item.name}</span>
                <span className="text-slate-500">${(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-slate-100 mt-3 pt-3 flex justify-between font-semibold">
            <span>Total</span>
            <span className="text-orange-600">${cartTotal.toFixed(2)}</span>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          <h3 className="font-semibold text-slate-700">Delivery Details</h3>

          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">
              Your Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Enter your name"
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">
              Delivery Address
            </label>
            <input
              type="text"
              value={customerAddress}
              onChange={(e) => setCustomerAddress(e.target.value)}
              placeholder="Enter delivery address"
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">
              Special Instructions
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Allergies, preferences..."
              rows={2}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 resize-none"
            />
          </div>

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <button
            onClick={placeOrder}
            disabled={loading}
            className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white font-semibold py-3 rounded-lg transition-colors"
          >
            {loading ? "Placing Order..." : `Place Order · $${cartTotal.toFixed(2)}`}
          </button>
        </div>
      </div>
    );
  }

  // ── Order Tracking ──────────────────────────────────────────────────────────
  if (screen === "order" && order) {
    const steps: OrderStatus[] = ["pending", "confirmed", "preparing", "ready", "delivered"];
    const currentStep = steps.indexOf(order.status);

    return (
      <div className="max-w-lg mx-auto">
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">
            {order.status === "delivered" ? "🎉" : order.status === "cancelled" ? "❌" : "🍽️"}
          </div>
          <h2 className="text-2xl font-bold text-slate-800">
            {order.status === "delivered"
              ? "Order Delivered!"
              : order.status === "cancelled"
              ? "Order Cancelled"
              : "Order Placed!"}
          </h2>
          <p className="text-slate-500 mt-1">Order #{order.id} · {order.restaurant_name}</p>
        </div>

        {/* Progress bar */}
        {order.status !== "cancelled" && (
          <div className="bg-white rounded-xl border border-slate-200 p-5 mb-4">
            <div className="flex items-center justify-between mb-1">
              {steps.map((step, i) => (
                <div key={step} className="flex items-center flex-1">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
                      i <= currentStep
                        ? "bg-orange-500 text-white"
                        : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    {i < currentStep ? "✓" : i + 1}
                  </div>
                  {i < steps.length - 1 && (
                    <div
                      className={`flex-1 h-1 mx-1 rounded transition-colors ${
                        i < currentStep ? "bg-orange-400" : "bg-slate-100"
                      }`}
                    />
                  )}
                </div>
              ))}
            </div>
            <div className="flex justify-between text-xs text-slate-500 mt-2">
              {steps.map((step) => (
                <span key={step} className="capitalize text-center flex-1">{step}</span>
              ))}
            </div>
            <div className="text-center mt-4">
              <StatusBadge status={order.status} />
              <p className="text-xs text-slate-400 mt-1">Updates in real-time</p>
            </div>
          </div>
        )}

        {/* Order details */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 mb-4">
          <h3 className="font-semibold text-slate-700 mb-3">Order Details</h3>
          <div className="space-y-1.5 text-sm">
            {(order.items ?? []).map((item) => (
              <div key={item.id} className="flex justify-between">
                <span className="text-slate-700">{item.quantity}× {item.name}</span>
                <span className="text-slate-500">${(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-slate-100 mt-3 pt-3 flex justify-between font-semibold">
            <span>Total</span>
            <span className="text-orange-600">${order.total.toFixed(2)}</span>
          </div>
          {order.customer_address && (
            <p className="text-sm text-slate-500 mt-2">📍 {order.customer_address}</p>
          )}
        </div>

        <button
          onClick={() => {
            setOrder(null);
            setScreen("restaurants");
          }}
          className="w-full border border-slate-300 hover:bg-slate-50 text-slate-600 font-medium py-2.5 rounded-lg transition-colors text-sm"
        >
          Order Again
        </button>
      </div>
    );
  }

  return null;
}

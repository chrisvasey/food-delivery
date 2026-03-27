import { useState, useEffect } from "react";
import { api, type Restaurant, type MenuItem, type Order } from "../api";
import { StatusBadge } from "../components/StatusBadge";

type AdminTab = "restaurants" | "menus" | "orders";

// ─── Restaurant Form ────────────────────────────────────────────────────────

function RestaurantForm({
  initial,
  onSave,
  onCancel,
}: {
  initial?: Partial<Restaurant>;
  onSave: (data: Partial<Restaurant>) => Promise<void>;
  onCancel: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [cuisine, setCuisine] = useState(initial?.cuisine ?? "");
  const [imageUrl, setImageUrl] = useState(initial?.image_url ?? "");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await onSave({ name, description, cuisine, image_url: imageUrl });
    setLoading(false);
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Name *</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Cuisine</label>
          <input
            value={cuisine}
            onChange={(e) => setCuisine(e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
          />
        </div>
      </div>
      <div>
        <label className="block text-xs font-medium text-slate-600 mb-1">Description</label>
        <input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
        />
      </div>
      <div>
        <label className="block text-xs font-medium text-slate-600 mb-1">Image URL</label>
        <input
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          placeholder="https://..."
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
        />
      </div>
      <div className="flex gap-2 pt-1">
        <button
          type="submit"
          disabled={loading}
          className="bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white font-medium px-4 py-2 rounded-lg text-sm transition-colors"
        >
          {loading ? "Saving..." : "Save"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="border border-slate-300 hover:bg-slate-50 text-slate-600 font-medium px-4 py-2 rounded-lg text-sm transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

// ─── Menu Item Form ─────────────────────────────────────────────────────────

function MenuItemForm({
  restaurants,
  initial,
  onSave,
  onCancel,
}: {
  restaurants: Restaurant[];
  initial?: Partial<MenuItem>;
  onSave: (data: Partial<MenuItem>) => Promise<void>;
  onCancel: () => void;
}) {
  const [restaurantId, setRestaurantId] = useState<number>(
    initial?.restaurant_id ?? restaurants[0]?.id ?? 0
  );
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [price, setPrice] = useState(String(initial?.price ?? ""));
  const [category, setCategory] = useState(initial?.category ?? "");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await onSave({
      restaurant_id: restaurantId,
      name,
      description,
      price: parseFloat(price),
      category,
    });
    setLoading(false);
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Restaurant *</label>
          <select
            required
            value={restaurantId}
            onChange={(e) => setRestaurantId(Number(e.target.value))}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-orange-400"
          >
            {restaurants.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Category</label>
          <input
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Pizza, Pasta, Sides..."
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
          />
        </div>
      </div>
      <div>
        <label className="block text-xs font-medium text-slate-600 mb-1">Name *</label>
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
        />
      </div>
      <div>
        <label className="block text-xs font-medium text-slate-600 mb-1">Description</label>
        <input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
        />
      </div>
      <div>
        <label className="block text-xs font-medium text-slate-600 mb-1">Price *</label>
        <input
          required
          type="number"
          step="0.01"
          min="0"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
        />
      </div>
      <div className="flex gap-2 pt-1">
        <button
          type="submit"
          disabled={loading}
          className="bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white font-medium px-4 py-2 rounded-lg text-sm transition-colors"
        >
          {loading ? "Saving..." : "Save"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="border border-slate-300 hover:bg-slate-50 text-slate-600 font-medium px-4 py-2 rounded-lg text-sm transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

// ─── Main Admin View ────────────────────────────────────────────────────────

export function AdminView({ sseOrder }: { sseOrder: Order | null }) {
  const [tab, setTab] = useState<AdminTab>("restaurants");

  // Restaurants tab state
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [editingRestaurant, setEditingRestaurant] = useState<Restaurant | null>(null);
  const [addingRestaurant, setAddingRestaurant] = useState(false);

  // Menus tab state
  const [allMenuItems, setAllMenuItems] = useState<MenuItem[]>([]);
  const [menuRestaurantFilter, setMenuRestaurantFilter] = useState<number | "all">("all");
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [addingItem, setAddingItem] = useState(false);

  // Orders tab state
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    api.getRestaurants().then(setRestaurants);
    api.getOrders().then(setOrders);
    // Load all menus
    api.getRestaurants().then(async (rs) => {
      const menus = await Promise.all(rs.map((r) => api.getMenu(r.id)));
      setAllMenuItems(menus.flat());
    });
  }, []);

  // SSE: update orders in real-time
  useEffect(() => {
    if (!sseOrder) return;
    setOrders((prev) => {
      const existing = prev.findIndex((o) => o.id === sseOrder.id);
      if (existing >= 0) {
        const updated = [...prev];
        updated[existing] = sseOrder;
        return updated;
      }
      return [sseOrder, ...prev];
    });
  }, [sseOrder]);

  // ── Restaurant CRUD ───────────────────────────────────────────────────────

  const saveRestaurant = async (data: Partial<Restaurant>) => {
    if (editingRestaurant) {
      const updated = await api.updateRestaurant(editingRestaurant.id, data);
      setRestaurants((prev) => prev.map((r) => (r.id === editingRestaurant.id ? updated : r)));
    } else {
      const created = await api.createRestaurant(data);
      setRestaurants((prev) => [...prev, created]);
    }
    setEditingRestaurant(null);
    setAddingRestaurant(false);
  };

  const toggleOpen = async (r: Restaurant) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const updated = await api.updateRestaurant(r.id, { is_open: r.is_open ? false : true } as any);
    setRestaurants((prev) => prev.map((x) => (x.id === r.id ? updated : x)));
  };

  const deleteRestaurant = async (r: Restaurant) => {
    if (!confirm(`Delete ${r.name}? This cannot be undone.`)) return;
    await api.deleteRestaurant(r.id);
    setRestaurants((prev) => prev.filter((x) => x.id !== r.id));
  };

  // ── Menu Item CRUD ────────────────────────────────────────────────────────

  const saveMenuItem = async (data: Partial<MenuItem>) => {
    if (editingItem) {
      const updated = await api.updateMenuItem(editingItem.id, data);
      setAllMenuItems((prev) => prev.map((m) => (m.id === editingItem.id ? updated : m)));
    } else {
      const created = await api.createMenuItem(data);
      setAllMenuItems((prev) => [...prev, created]);
    }
    setEditingItem(null);
    setAddingItem(false);
  };

  const toggleAvailable = async (item: MenuItem) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const updated = await api.updateMenuItem(item.id, { is_available: item.is_available ? false : true } as any);
    setAllMenuItems((prev) => prev.map((m) => (m.id === item.id ? updated : m)));
  };

  const deleteMenuItem = async (item: MenuItem) => {
    if (!confirm(`Delete "${item.name}"?`)) return;
    await api.deleteMenuItem(item.id);
    setAllMenuItems((prev) => prev.filter((m) => m.id !== item.id));
  };

  const filteredMenuItems =
    menuRestaurantFilter === "all"
      ? allMenuItems
      : allMenuItems.filter((m) => m.restaurant_id === menuRestaurantFilter);

  const restaurantName = (id: number) =>
    restaurants.find((r) => r.id === id)?.name ?? "Unknown";

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Admin Panel</h2>
        <p className="text-slate-500 text-sm mt-0.5">Manage restaurants, menus, and orders</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 border-b border-slate-200">
        {(["restaurants", "menus", "orders"] as AdminTab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2.5 text-sm font-medium capitalize transition-colors border-b-2 -mb-px ${
              tab === t
                ? "border-orange-500 text-orange-600"
                : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
          >
            {t}
            {t === "orders" && (
              <span className="ml-1.5 bg-slate-100 text-slate-600 rounded-full px-1.5 text-xs">
                {orders.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ── Restaurants ────────────────────────────────────────────────────── */}
      {tab === "restaurants" && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-slate-700">{restaurants.length} Restaurants</h3>
            {!addingRestaurant && !editingRestaurant && (
              <button
                onClick={() => setAddingRestaurant(true)}
                className="bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium px-3 py-1.5 rounded-lg transition-colors"
              >
                + Add Restaurant
              </button>
            )}
          </div>

          {(addingRestaurant || editingRestaurant) && (
            <div className="bg-white rounded-xl border border-orange-200 p-5 mb-4">
              <h4 className="font-medium text-slate-700 mb-4">
                {editingRestaurant ? `Edit: ${editingRestaurant.name}` : "New Restaurant"}
              </h4>
              <RestaurantForm
                initial={editingRestaurant ?? undefined}
                onSave={saveRestaurant}
                onCancel={() => {
                  setEditingRestaurant(null);
                  setAddingRestaurant(false);
                }}
              />
            </div>
          )}

          <div className="space-y-3">
            {restaurants.map((r) => (
              <div key={r.id} className="bg-white rounded-xl border border-slate-200 p-4">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="flex items-center gap-3">
                    {r.image_url && (
                      <img
                        src={r.image_url}
                        alt={r.name}
                        className="w-12 h-12 rounded-lg object-cover shrink-0"
                      />
                    )}
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-800">{r.name}</span>
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full ${
                            r.is_open
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-600"
                          }`}
                        >
                          {r.is_open ? "Open" : "Closed"}
                        </span>
                      </div>
                      <p className="text-sm text-orange-600">{r.cuisine}</p>
                      <p className="text-sm text-slate-500 mt-0.5">{r.description}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => toggleOpen(r)}
                      className="border border-slate-300 hover:bg-slate-50 text-slate-600 text-xs font-medium px-3 py-1.5 rounded-lg transition-colors"
                    >
                      {r.is_open ? "Close" : "Open"}
                    </button>
                    <button
                      onClick={() => {
                        setAddingRestaurant(false);
                        setEditingRestaurant(r);
                      }}
                      className="border border-slate-300 hover:bg-slate-50 text-slate-600 text-xs font-medium px-3 py-1.5 rounded-lg transition-colors"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteRestaurant(r)}
                      className="border border-red-200 hover:bg-red-50 text-red-500 text-xs font-medium px-3 py-1.5 rounded-lg transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Menus ──────────────────────────────────────────────────────────── */}
      {tab === "menus" && (
        <div>
          <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <h3 className="font-semibold text-slate-700">{filteredMenuItems.length} Items</h3>
              <select
                value={menuRestaurantFilter}
                onChange={(e) =>
                  setMenuRestaurantFilter(
                    e.target.value === "all" ? "all" : Number(e.target.value)
                  )
                }
                className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-orange-400"
              >
                <option value="all">All Restaurants</option>
                {restaurants.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
            {!addingItem && !editingItem && (
              <button
                onClick={() => setAddingItem(true)}
                className="bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium px-3 py-1.5 rounded-lg transition-colors"
              >
                + Add Item
              </button>
            )}
          </div>

          {(addingItem || editingItem) && (
            <div className="bg-white rounded-xl border border-orange-200 p-5 mb-4">
              <h4 className="font-medium text-slate-700 mb-4">
                {editingItem ? `Edit: ${editingItem.name}` : "New Menu Item"}
              </h4>
              <MenuItemForm
                restaurants={restaurants}
                initial={editingItem ?? undefined}
                onSave={saveMenuItem}
                onCancel={() => {
                  setEditingItem(null);
                  setAddingItem(false);
                }}
              />
            </div>
          )}

          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                    Item
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden sm:table-cell">
                    Restaurant
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden md:table-cell">
                    Category
                  </th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                    Price
                  </th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredMenuItems.map((item) => (
                  <tr key={item.id} className={item.is_available ? "" : "opacity-50"}>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-800">{item.name}</div>
                      <div className="text-xs text-slate-400 mt-0.5 truncate max-w-xs">
                        {item.description}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-500 hidden sm:table-cell">
                      {restaurantName(item.restaurant_id)}
                    </td>
                    <td className="px-4 py-3 text-slate-500 hidden md:table-cell">
                      {item.category}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-orange-600">
                      ${item.price.toFixed(2)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1.5 justify-end">
                        <button
                          onClick={() => toggleAvailable(item)}
                          className="border border-slate-200 hover:bg-slate-50 text-slate-500 text-xs px-2 py-1 rounded transition-colors"
                        >
                          {item.is_available ? "Hide" : "Show"}
                        </button>
                        <button
                          onClick={() => {
                            setAddingItem(false);
                            setEditingItem(item);
                          }}
                          className="border border-slate-200 hover:bg-slate-50 text-slate-500 text-xs px-2 py-1 rounded transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteMenuItem(item)}
                          className="border border-red-200 hover:bg-red-50 text-red-400 text-xs px-2 py-1 rounded transition-colors"
                        >
                          Del
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredMenuItems.length === 0 && (
              <div className="text-center py-8 text-slate-400 text-sm">No menu items</div>
            )}
          </div>
        </div>
      )}

      {/* ── Orders ─────────────────────────────────────────────────────────── */}
      {tab === "orders" && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-700">{orders.length} Total Orders</h3>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                    Order
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden sm:table-cell">
                    Restaurant
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden md:table-cell">
                    Customer
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                    Status
                  </th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                    Total
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-800">#{order.id}</div>
                      <div className="text-xs text-slate-400 mt-0.5">
                        {new Date(order.created_at).toLocaleString()}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600 hidden sm:table-cell">
                      {order.restaurant_name}
                    </td>
                    <td className="px-4 py-3 text-slate-600 hidden md:table-cell">
                      {order.customer_name}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-orange-600">
                      ${order.total.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {orders.length === 0 && (
              <div className="text-center py-8 text-slate-400 text-sm">No orders yet</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

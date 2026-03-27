export type Restaurant = {
  id: number;
  name: string;
  description: string;
  cuisine: string;
  image_url: string;
  is_open: number;
  created_at: string;
};

export type MenuItem = {
  id: number;
  restaurant_id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  image_url: string;
  is_available: number;
};

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "ready"
  | "delivered"
  | "cancelled";

export type OrderItem = {
  id: number;
  order_id: number;
  menu_item_id: number;
  name: string;
  price: number;
  quantity: number;
};

export type Order = {
  id: number;
  restaurant_id: number;
  restaurant_name: string;
  customer_name: string;
  customer_address: string;
  status: OrderStatus;
  total: number;
  notes: string;
  created_at: string;
  updated_at: string;
  items?: OrderItem[];
};

const BASE = "/api";

export const api = {
  // Restaurants
  getRestaurants: (): Promise<Restaurant[]> =>
    fetch(`${BASE}/restaurants`).then((r) => r.json()),

  getRestaurant: (id: number): Promise<Restaurant> =>
    fetch(`${BASE}/restaurants/${id}`).then((r) => r.json()),

  createRestaurant: (data: Partial<Restaurant>): Promise<Restaurant> =>
    fetch(`${BASE}/restaurants`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then((r) => r.json()),

  updateRestaurant: (id: number, data: Partial<Restaurant>): Promise<Restaurant> =>
    fetch(`${BASE}/restaurants/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then((r) => r.json()),

  deleteRestaurant: (id: number): Promise<{ success: boolean }> =>
    fetch(`${BASE}/restaurants/${id}`, { method: "DELETE" }).then((r) => r.json()),

  // Menu Items
  getMenu: (restaurantId: number): Promise<MenuItem[]> =>
    fetch(`${BASE}/restaurants/${restaurantId}/menu`).then((r) => r.json()),

  createMenuItem: (data: Partial<MenuItem>): Promise<MenuItem> =>
    fetch(`${BASE}/menu-items`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then((r) => r.json()),

  updateMenuItem: (id: number, data: Partial<MenuItem>): Promise<MenuItem> =>
    fetch(`${BASE}/menu-items/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then((r) => r.json()),

  deleteMenuItem: (id: number): Promise<{ success: boolean }> =>
    fetch(`${BASE}/menu-items/${id}`, { method: "DELETE" }).then((r) => r.json()),

  // Orders
  getOrders: (restaurantId?: number): Promise<Order[]> =>
    fetch(`${BASE}/orders${restaurantId ? `?restaurant_id=${restaurantId}` : ""}`).then((r) =>
      r.json()
    ),

  getOrder: (id: number): Promise<Order> =>
    fetch(`${BASE}/orders/${id}`).then((r) => r.json()),

  createOrder: (data: {
    restaurant_id: number;
    customer_name: string;
    customer_address?: string;
    notes?: string;
    items: { menu_item_id: number; name: string; price: number; quantity: number }[];
  }): Promise<Order> =>
    fetch(`${BASE}/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then((r) => r.json()),

  updateOrderStatus: (id: number, status: OrderStatus): Promise<Order> =>
    fetch(`${BASE}/orders/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    }).then((r) => r.json()),
};

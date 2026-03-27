# QuickBite — Food Delivery MVP

A full-stack food delivery web app built with **Bun + Elysia + SQLite** on the backend and **React + Vite + Tailwind CSS** on the frontend.

## Features

### Three Role-Based Views (switchable via top-bar tabs)

| View | Description |
|------|-------------|
| **Customer** | Browse restaurants → view menu → add to cart → checkout → real-time order tracking |
| **Restaurant** | Incoming orders dashboard with status filters and one-click advancement through the workflow |
| **Admin** | Full CRUD for restaurants and menu items; global order ledger with live updates |

### Real-Time Updates
Order status changes propagate instantly across all open views via **Server-Sent Events (SSE)** — no polling, no WebSocket complexity.

### Seed Data
- 3 restaurants: Bella Napoli (Italian), Dragon Palace (Chinese), Taco Fiesta (Mexican)
- 6 menu items per restaurant (18 total)
- 5 demo orders in various states: pending, confirmed, preparing, ready, delivered

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Runtime | [Bun](https://bun.sh) |
| API server | [Elysia](https://elysiajs.com) |
| Database | SQLite via `bun:sqlite` |
| Frontend | React 19 + TypeScript |
| Bundler | Vite 6 |
| Styles | Tailwind CSS v4 |

## Getting Started

### Prerequisites
- [Bun](https://bun.sh) v1.0+

### Install dependencies

```bash
bun install
```

### Seed the database

```bash
bun run seed
```

This creates `backend/food.db` with 3 restaurants, 18 menu items, and 5 demo orders.

### Start development servers

```bash
bun run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:3001

Or start them individually:

```bash
# Backend only
cd backend && bun run dev

# Frontend only
cd frontend && bun run dev
```

## Project Structure

```
.
├── backend/
│   ├── src/
│   │   ├── index.ts      # Elysia server + all API routes
│   │   ├── db.ts         # SQLite schema + typed helpers
│   │   ├── seed.ts       # Demo data seeding script
│   │   └── events.ts     # In-process event bus for SSE
│   └── food.db           # SQLite database (generated)
└── frontend/
    └── src/
        ├── App.tsx               # Root layout + tab navigation + SSE hook
        ├── api.ts                # Typed API client
        ├── hooks/
        │   └── useSSE.ts         # Auto-reconnecting SSE hook
        ├── components/
        │   └── StatusBadge.tsx   # Order status pill badge
        └── views/
            ├── CustomerView.tsx  # Browse → menu → cart → order tracking
            ├── RestaurantView.tsx # Orders dashboard for restaurant staff
            └── AdminView.tsx     # Admin CRUD + all-orders table
```

## API Reference

### Restaurants

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/restaurants` | List all restaurants |
| `GET` | `/api/restaurants/:id` | Get a single restaurant |
| `POST` | `/api/restaurants` | Create a restaurant |
| `PATCH` | `/api/restaurants/:id` | Update a restaurant |
| `DELETE` | `/api/restaurants/:id` | Delete a restaurant |

### Menu Items

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/restaurants/:id/menu` | List menu items for a restaurant |
| `POST` | `/api/menu-items` | Create a menu item |
| `PATCH` | `/api/menu-items/:id` | Update a menu item |
| `DELETE` | `/api/menu-items/:id` | Delete a menu item |

### Orders

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/orders` | List all orders (optional `?restaurant_id=`) |
| `GET` | `/api/orders/:id` | Get an order with its items |
| `POST` | `/api/orders` | Place a new order |
| `PATCH` | `/api/orders/:id/status` | Advance order status |

### Real-Time Events

| Endpoint | Description |
|----------|-------------|
| `GET /api/events` | SSE stream — emits `order:created`, `order:updated`, `restaurant:updated`, `menu:updated` |

## Order Status Flow

```
pending → confirmed → preparing → ready → delivered
                                        ↘ cancelled (from pending/confirmed/preparing)
```

## Build for Production

```bash
bun run build
```

The compiled frontend is output to `frontend/dist/`. You can serve it statically or configure Elysia to serve it alongside the API.

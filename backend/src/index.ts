import { Elysia, t } from "elysia";
import { cors } from "@elysiajs/cors";
import { db } from "./db";
import { eventBus } from "./events";

const app = new Elysia()
  .use(cors({ origin: true, credentials: true }))

  // ─── Restaurants ───────────────────────────────────────────────────────────

  .get("/api/restaurants", () => {
    return db.query("SELECT * FROM restaurants ORDER BY id").all();
  })

  .get("/api/restaurants/:id", ({ params, error }) => {
    const r = db.query("SELECT * FROM restaurants WHERE id = ?").get(params.id);
    if (!r) return error(404, { message: "Restaurant not found" });
    return r;
  })

  .post(
    "/api/restaurants",
    ({ body }) => {
      const result = db
        .prepare(
          "INSERT INTO restaurants (name, description, cuisine, image_url, is_open) VALUES (?, ?, ?, ?, ?)"
        )
        .run(body.name, body.description ?? "", body.cuisine ?? "", body.image_url ?? "", 1);
      const restaurant = db
        .query("SELECT * FROM restaurants WHERE id = ?")
        .get(result.lastInsertRowid);
      eventBus.emit("restaurant:created", restaurant);
      return restaurant;
    },
    {
      body: t.Object({
        name: t.String(),
        description: t.Optional(t.String()),
        cuisine: t.Optional(t.String()),
        image_url: t.Optional(t.String()),
      }),
    }
  )

  .patch(
    "/api/restaurants/:id",
    ({ params, body, error }) => {
      const existing = db.query("SELECT * FROM restaurants WHERE id = ?").get(params.id);
      if (!existing) return error(404, { message: "Restaurant not found" });

      const fields: string[] = [];
      const values: unknown[] = [];
      if (body.name !== undefined) { fields.push("name = ?"); values.push(body.name); }
      if (body.description !== undefined) { fields.push("description = ?"); values.push(body.description); }
      if (body.cuisine !== undefined) { fields.push("cuisine = ?"); values.push(body.cuisine); }
      if (body.image_url !== undefined) { fields.push("image_url = ?"); values.push(body.image_url); }
      if (body.is_open !== undefined) { fields.push("is_open = ?"); values.push(body.is_open ? 1 : 0); }

      if (fields.length > 0) {
        values.push(params.id);
        db.prepare(`UPDATE restaurants SET ${fields.join(", ")} WHERE id = ?`).run(...values);
      }

      const updated = db.query("SELECT * FROM restaurants WHERE id = ?").get(params.id);
      eventBus.emit("restaurant:updated", updated);
      return updated;
    },
    {
      body: t.Object({
        name: t.Optional(t.String()),
        description: t.Optional(t.String()),
        cuisine: t.Optional(t.String()),
        image_url: t.Optional(t.String()),
        is_open: t.Optional(t.Boolean()),
      }),
    }
  )

  .delete("/api/restaurants/:id", ({ params, error }) => {
    const existing = db.query("SELECT * FROM restaurants WHERE id = ?").get(params.id);
    if (!existing) return error(404, { message: "Restaurant not found" });
    db.prepare("DELETE FROM restaurants WHERE id = ?").run(params.id);
    return { success: true };
  })

  // ─── Menu Items ────────────────────────────────────────────────────────────

  .get("/api/restaurants/:id/menu", ({ params }) => {
    return db
      .query("SELECT * FROM menu_items WHERE restaurant_id = ? ORDER BY category, id")
      .all(params.id);
  })

  .post(
    "/api/menu-items",
    ({ body }) => {
      const result = db
        .prepare(
          "INSERT INTO menu_items (restaurant_id, name, description, price, category, image_url, is_available) VALUES (?, ?, ?, ?, ?, ?, ?)"
        )
        .run(
          body.restaurant_id,
          body.name,
          body.description ?? "",
          body.price,
          body.category ?? "",
          body.image_url ?? "",
          1
        );
      const item = db
        .query("SELECT * FROM menu_items WHERE id = ?")
        .get(result.lastInsertRowid);
      eventBus.emit("menu:created", item);
      return item;
    },
    {
      body: t.Object({
        restaurant_id: t.Number(),
        name: t.String(),
        description: t.Optional(t.String()),
        price: t.Number(),
        category: t.Optional(t.String()),
        image_url: t.Optional(t.String()),
      }),
    }
  )

  .patch(
    "/api/menu-items/:id",
    ({ params, body, error }) => {
      const existing = db.query("SELECT * FROM menu_items WHERE id = ?").get(params.id);
      if (!existing) return error(404, { message: "Menu item not found" });

      const fields: string[] = [];
      const values: unknown[] = [];
      if (body.name !== undefined) { fields.push("name = ?"); values.push(body.name); }
      if (body.description !== undefined) { fields.push("description = ?"); values.push(body.description); }
      if (body.price !== undefined) { fields.push("price = ?"); values.push(body.price); }
      if (body.category !== undefined) { fields.push("category = ?"); values.push(body.category); }
      if (body.is_available !== undefined) { fields.push("is_available = ?"); values.push(body.is_available ? 1 : 0); }

      if (fields.length > 0) {
        values.push(params.id);
        db.prepare(`UPDATE menu_items SET ${fields.join(", ")} WHERE id = ?`).run(...values);
      }

      const updated = db.query("SELECT * FROM menu_items WHERE id = ?").get(params.id);
      eventBus.emit("menu:updated", updated);
      return updated;
    },
    {
      body: t.Object({
        name: t.Optional(t.String()),
        description: t.Optional(t.String()),
        price: t.Optional(t.Number()),
        category: t.Optional(t.String()),
        is_available: t.Optional(t.Boolean()),
      }),
    }
  )

  .delete("/api/menu-items/:id", ({ params, error }) => {
    const existing = db.query("SELECT * FROM menu_items WHERE id = ?").get(params.id);
    if (!existing) return error(404, { message: "Menu item not found" });
    db.prepare("DELETE FROM menu_items WHERE id = ?").run(params.id);
    return { success: true };
  })

  // ─── Orders ────────────────────────────────────────────────────────────────

  .get("/api/orders", ({ query }) => {
    if (query.restaurant_id) {
      return db
        .query(
          `SELECT o.*, r.name as restaurant_name FROM orders o
           JOIN restaurants r ON r.id = o.restaurant_id
           WHERE o.restaurant_id = ? ORDER BY o.created_at DESC`
        )
        .all(query.restaurant_id);
    }
    return db
      .query(
        `SELECT o.*, r.name as restaurant_name FROM orders o
         JOIN restaurants r ON r.id = o.restaurant_id
         ORDER BY o.created_at DESC`
      )
      .all();
  })

  .get("/api/orders/:id", ({ params, error }) => {
    const order = db
      .query(
        `SELECT o.*, r.name as restaurant_name FROM orders o
         JOIN restaurants r ON r.id = o.restaurant_id
         WHERE o.id = ?`
      )
      .get(params.id);
    if (!order) return error(404, { message: "Order not found" });

    const items = db
      .query("SELECT * FROM order_items WHERE order_id = ?")
      .all(params.id);

    return { ...order as object, items };
  })

  .post(
    "/api/orders",
    ({ body }) => {
      const restaurant = db
        .query("SELECT * FROM restaurants WHERE id = ?")
        .get(body.restaurant_id);
      if (!restaurant) {
        return { error: "Restaurant not found" };
      }

      const total = body.items.reduce(
        (sum: number, item: { price: number; quantity: number }) =>
          sum + item.price * item.quantity,
        0
      );

      const result = db
        .prepare(
          `INSERT INTO orders (restaurant_id, customer_name, customer_address, status, total, notes)
           VALUES (?, ?, ?, 'pending', ?, ?)`
        )
        .run(
          body.restaurant_id,
          body.customer_name,
          body.customer_address ?? "",
          total,
          body.notes ?? ""
        );

      const orderId = result.lastInsertRowid;

      for (const item of body.items) {
        db.prepare(
          "INSERT INTO order_items (order_id, menu_item_id, name, price, quantity) VALUES (?, ?, ?, ?, ?)"
        ).run(orderId, item.menu_item_id, item.name, item.price, item.quantity);
      }

      const order = db
        .query(
          `SELECT o.*, r.name as restaurant_name FROM orders o
           JOIN restaurants r ON r.id = o.restaurant_id
           WHERE o.id = ?`
        )
        .get(orderId);
      const items = db.query("SELECT * FROM order_items WHERE order_id = ?").all(orderId);
      const full = { ...order as object, items };

      eventBus.emit("order:created", full);
      return full;
    },
    {
      body: t.Object({
        restaurant_id: t.Number(),
        customer_name: t.String(),
        customer_address: t.Optional(t.String()),
        notes: t.Optional(t.String()),
        items: t.Array(
          t.Object({
            menu_item_id: t.Number(),
            name: t.String(),
            price: t.Number(),
            quantity: t.Number(),
          })
        ),
      }),
    }
  )

  .patch(
    "/api/orders/:id/status",
    ({ params, body, error }) => {
      const existing = db.query("SELECT * FROM orders WHERE id = ?").get(params.id);
      if (!existing) return error(404, { message: "Order not found" });

      db.prepare(
        `UPDATE orders SET status = ?, updated_at = datetime('now') WHERE id = ?`
      ).run(body.status, params.id);

      const order = db
        .query(
          `SELECT o.*, r.name as restaurant_name FROM orders o
           JOIN restaurants r ON r.id = o.restaurant_id
           WHERE o.id = ?`
        )
        .get(params.id);
      const items = db.query("SELECT * FROM order_items WHERE order_id = ?").all(params.id);
      const full = { ...order as object, items };

      eventBus.emit("order:updated", full);
      return full;
    },
    {
      body: t.Object({
        status: t.Union([
          t.Literal("pending"),
          t.Literal("confirmed"),
          t.Literal("preparing"),
          t.Literal("ready"),
          t.Literal("delivered"),
          t.Literal("cancelled"),
        ]),
      }),
    }
  )

  // ─── SSE Stream ────────────────────────────────────────────────────────────

  .get("/api/events", ({ request }) => {
    const stream = new ReadableStream({
      start(controller) {
        const send = (data: unknown) => {
          try {
            controller.enqueue(`data: ${JSON.stringify(data)}\n\n`);
          } catch {
            // client disconnected
          }
        };

        // Send a heartbeat immediately
        send({ type: "connected" });

        const unsub1 = eventBus.on("order:created", (d) => send({ type: "order:created", payload: d }));
        const unsub2 = eventBus.on("order:updated", (d) => send({ type: "order:updated", payload: d }));
        const unsub3 = eventBus.on("restaurant:updated", (d) => send({ type: "restaurant:updated", payload: d }));
        const unsub4 = eventBus.on("menu:updated", (d) => send({ type: "menu:updated", payload: d }));

        // Heartbeat every 15s
        const interval = setInterval(() => {
          try {
            controller.enqueue(`: heartbeat\n\n`);
          } catch {
            clearInterval(interval);
          }
        }, 15_000);

        request.signal.addEventListener("abort", () => {
          clearInterval(interval);
          unsub1();
          unsub2();
          unsub3();
          unsub4();
          try { controller.close(); } catch { /* already closed */ }
        });
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
        "X-Accel-Buffering": "no",
      },
    });
  })

  .listen(3001);

console.log("🍕 Food Delivery API running on http://localhost:3001");

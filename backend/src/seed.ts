import { db } from "./db";

// Clear existing data
db.exec("DELETE FROM order_items");
db.exec("DELETE FROM orders");
db.exec("DELETE FROM menu_items");
db.exec("DELETE FROM restaurants");
db.exec("DELETE FROM sqlite_sequence");

// Seed restaurants
const insertRestaurant = db.prepare(`
  INSERT INTO restaurants (name, description, cuisine, image_url) VALUES (?, ?, ?, ?)
`);

const r1 = insertRestaurant.run(
  "Bella Napoli",
  "Authentic Neapolitan pizza and pasta since 1987",
  "Italian",
  "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400&q=80"
);

const r2 = insertRestaurant.run(
  "Dragon Palace",
  "Traditional Chinese cuisine with a modern twist",
  "Chinese",
  "https://images.unsplash.com/photo-1526318896980-cf78c088247c?w=400&q=80"
);

const r3 = insertRestaurant.run(
  "Taco Fiesta",
  "Fresh Mexican street food made to order",
  "Mexican",
  "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400&q=80"
);

const r1id = r1.lastInsertRowid as number;
const r2id = r2.lastInsertRowid as number;
const r3id = r3.lastInsertRowid as number;

// Seed menu items
const insertItem = db.prepare(`
  INSERT INTO menu_items (restaurant_id, name, description, price, category) VALUES (?, ?, ?, ?, ?)
`);

// Bella Napoli menu
insertItem.run(r1id, "Margherita Pizza", "San Marzano tomato, fresh mozzarella, basil", 14.99, "Pizza");
insertItem.run(r1id, "Pepperoni Pizza", "Housemade tomato sauce, pepperoni, mozzarella", 16.99, "Pizza");
insertItem.run(r1id, "Spaghetti Carbonara", "Guanciale, egg, pecorino, black pepper", 18.99, "Pasta");
insertItem.run(r1id, "Penne Arrabbiata", "Spicy tomato sauce, garlic, fresh chili", 15.99, "Pasta");
insertItem.run(r1id, "Tiramisu", "Classic Italian dessert with espresso", 7.99, "Dessert");
insertItem.run(r1id, "Garlic Bread", "Toasted ciabatta with garlic butter", 5.99, "Sides");

// Dragon Palace menu
insertItem.run(r2id, "Kung Pao Chicken", "Wok-tossed chicken, peanuts, chili, Sichuan pepper", 16.99, "Mains");
insertItem.run(r2id, "Dim Sum Basket", "Assorted steamed dumplings (8 pcs)", 12.99, "Starters");
insertItem.run(r2id, "Peking Duck", "Crispy roasted duck with pancakes and hoisin", 28.99, "Mains");
insertItem.run(r2id, "Fried Rice", "Egg fried rice with vegetables and soy", 10.99, "Sides");
insertItem.run(r2id, "Spring Rolls", "Crispy vegetable spring rolls (4 pcs)", 8.99, "Starters");
insertItem.run(r2id, "Mango Pudding", "Chilled mango dessert with cream", 6.99, "Dessert");

// Taco Fiesta menu
insertItem.run(r3id, "Street Tacos (3)", "Choice of carnitas, al pastor, or chicken", 12.99, "Tacos");
insertItem.run(r3id, "Burrito Grande", "Rice, beans, cheese, pico, guac, choice of protein", 14.99, "Burritos");
insertItem.run(r3id, "Nachos Supreme", "Tortilla chips, cheese, jalapeños, sour cream", 11.99, "Sides");
insertItem.run(r3id, "Quesadilla", "Grilled flour tortilla with cheese and salsa", 9.99, "Sides");
insertItem.run(r3id, "Churros", "Cinnamon sugar churros with chocolate dip", 6.99, "Dessert");
insertItem.run(r3id, "Guacamole & Chips", "Fresh avocado guacamole with tortilla chips", 7.99, "Starters");

// Get menu item IDs for orders
const items = db.query("SELECT id, restaurant_id, name, price FROM menu_items").all() as Array<{
  id: number;
  restaurant_id: number;
  name: string;
  price: number;
}>;

const r1Items = items.filter((i) => i.restaurant_id === r1id);
const r2Items = items.filter((i) => i.restaurant_id === r2id);
const r3Items = items.filter((i) => i.restaurant_id === r3id);

const insertOrder = db.prepare(`
  INSERT INTO orders (restaurant_id, customer_name, customer_address, status, total, notes, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, ?, datetime('now', ?), datetime('now', ?))
`);

const insertOrderItem = db.prepare(`
  INSERT INTO order_items (order_id, menu_item_id, name, price, quantity) VALUES (?, ?, ?, ?, ?)
`);

// Order 1: delivered (Bella Napoli)
const o1 = insertOrder.run(
  r1id, "Alice Johnson", "42 Maple Street, Springfield",
  "delivered", 39.97, "Extra napkins please",
  "-90 minutes", "-85 minutes"
);
insertOrderItem.run(o1.lastInsertRowid, r1Items[0].id, r1Items[0].name, r1Items[0].price, 2);
insertOrderItem.run(o1.lastInsertRowid, r1Items[2].id, r1Items[2].name, r1Items[2].price, 1);

// Order 2: preparing (Dragon Palace)
const o2 = insertOrder.run(
  r2id, "Bob Martinez", "7 Oak Avenue, Riverside",
  "preparing", 56.97, "",
  "-20 minutes", "-18 minutes"
);
insertOrderItem.run(o2.lastInsertRowid, r2Items[0].id, r2Items[0].name, r2Items[0].price, 2);
insertOrderItem.run(o2.lastInsertRowid, r2Items[2].id, r2Items[2].name, r2Items[2].price, 1);

// Order 3: ready (Taco Fiesta)
const o3 = insertOrder.run(
  r3id, "Carol White", "15 Pine Road, Lakewood",
  "ready", 34.97, "No cilantro",
  "-35 minutes", "-10 minutes"
);
insertOrderItem.run(o3.lastInsertRowid, r3Items[0].id, r3Items[0].name, r3Items[0].price, 1);
insertOrderItem.run(o3.lastInsertRowid, r3Items[1].id, r3Items[1].name, r3Items[1].price, 1);
insertOrderItem.run(o3.lastInsertRowid, r3Items[2].id, r3Items[2].name, r3Items[2].price, 1);

// Order 4: confirmed (Bella Napoli)
const o4 = insertOrder.run(
  r1id, "David Chen", "88 Elm Drive, Westfield",
  "confirmed", 22.98, "Well done crust",
  "-10 minutes", "-8 minutes"
);
insertOrderItem.run(o4.lastInsertRowid, r1Items[1].id, r1Items[1].name, r1Items[1].price, 1);
insertOrderItem.run(o4.lastInsertRowid, r1Items[5].id, r1Items[5].name, r1Items[5].price, 1);

// Order 5: pending (Dragon Palace)
const o5 = insertOrder.run(
  r2id, "Eva Park", "3 Birch Lane, Greenhill",
  "pending", 28.97, "Extra spicy",
  "-2 minutes", "-2 minutes"
);
insertOrderItem.run(o5.lastInsertRowid, r2Items[0].id, r2Items[0].name, r2Items[0].price, 1);
insertOrderItem.run(o5.lastInsertRowid, r2Items[1].id, r2Items[1].name, r2Items[1].price, 1);
insertOrderItem.run(o5.lastInsertRowid, r2Items[3].id, r2Items[3].name, r2Items[3].price, 1);

console.log("✓ Seeded 3 restaurants, 18 menu items, 5 orders");

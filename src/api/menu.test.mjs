import test from "node:test";
import assert from "node:assert/strict";
import { mapCafeMenu, selectVisibleMenu } from "./normalize.js";

// Mirrors the public /api/cafe/categories/ shape: snake_case flags, prices as
// strings, images nested under each item.
const payload = [
  {
    id: 1,
    name: "Hot Drinks",
    blurb: "Warm cups",
    is_active: true,
    items: [
      {
        id: 10,
        name: "Tea",
        description: "Simple",
        price: "50.00",
        tags: ["veg"],
        is_available: true,
        images: [],
      },
      {
        id: 11,
        name: "Masala Tea",
        description: "Spiced",
        price: "60.00",
        tags: [],
        is_available: false,
        images: [],
      },
      {
        id: 12,
        name: "Hot Chocolate",
        price: "130.00",
        tags: ["veg"],
        is_available: true,
        images: [{ image: "/media/hc.jpg", alt: "Hot chocolate", is_primary: true }],
      },
    ],
  },
  {
    id: 2,
    name: "Retired",
    is_active: false,
    items: [{ id: 20, name: "Old", is_available: true }],
  },
];

test("mapCafeMenu maps nested categories and items", () => {
  const menu = mapCafeMenu(payload);
  assert.equal(menu.length, 2);

  const [hot] = menu;
  assert.equal(hot.id, "1");
  assert.equal(hot.name, "Hot Drinks");
  assert.equal(hot.isActive, true);
  assert.equal(hot.items.length, 3);

  const [tea] = hot.items;
  assert.equal(tea.id, "10");
  assert.equal(tea.price, "50.00");
  assert.deepEqual(tea.tags, ["veg"]);
  assert.equal(tea.isAvailable, true);
  assert.equal(tea.image, null);

  const hotChocolate = hot.items[2];
  assert.equal(hotChocolate.description, "");
  assert.equal(hotChocolate.image, "/media/hc.jpg");
});

test("mapCafeMenu accepts a paginated { results } body", () => {
  const menu = mapCafeMenu({ count: 1, results: [payload[0]] });
  assert.equal(menu.length, 1);
  assert.equal(menu[0].name, "Hot Drinks");
});

test("mapCafeMenu tolerates a non-array payload", () => {
  assert.deepEqual(mapCafeMenu(null), []);
  assert.deepEqual(mapCafeMenu({ detail: "nope" }), []);
});

test("selectVisibleMenu keeps only active categories with available items", () => {
  const visible = selectVisibleMenu(mapCafeMenu(payload));
  assert.equal(visible.length, 1);

  const [hot] = visible;
  assert.equal(hot.name, "Hot Drinks");
  assert.deepEqual(
    hot.items.map((item) => item.name),
    ["Tea", "Hot Chocolate"]
  );
});

test("selectVisibleMenu drops active categories that only hold unavailable items", () => {
  const visible = selectVisibleMenu(
    mapCafeMenu([
      {
        id: 3,
        name: "Empty",
        is_active: true,
        items: [{ id: 30, name: "Gone", is_available: false }],
      },
    ])
  );
  assert.deepEqual(visible, []);
});

test("unavailability is explicit — a missing flag never exposes an item", () => {
  const [category] = mapCafeMenu([
    { id: 4, name: "C", is_active: true, items: [{ id: 40, name: "No Flag" }] },
  ]);
  assert.equal(category.items[0].isAvailable, false);
});

test("inactive categories are skipped even when items are available", () => {
  const visible = selectVisibleMenu(
    mapCafeMenu([
      { id: 5, name: "Hidden", is_active: false, items: [{ id: 50, name: "Shown?", is_available: true }] },
    ])
  );
  assert.deepEqual(visible, []);
});

test("accepts the legacy isactive / isavailable aliases", () => {
  const [category] = mapCafeMenu([
    {
      id: 6,
      name: "Legacy",
      isactive: true,
      items: [{ id: 60, name: "L", isavailable: true }],
    },
  ]);
  assert.equal(category.isActive, true);
  assert.equal(category.items[0].isAvailable, true);
});

// Data-layer tests: pure helpers (slug / money / list) and the mock repository
// integrity rules. Runs with `node --test` (no DOM, memory storage adapter).

import test, { beforeEach } from "node:test";
import assert from "node:assert/strict";

import { slugify, isSlug, uniqueSlug } from "../lib/slug.js";
import { toMinor, fromMinor, formatMoney, currencySymbol } from "../lib/money.js";
import { queryRows, paginate } from "../lib/list.js";
import { createMemoryAdapter, setStorageAdapter, readDatabase } from "./mock/store.js";
import { createMockRepositories, setMockLatency } from "./mock/mockRepositories.js";
import { ValidationError, ConflictError, NotFoundError, errorMessage, fieldErrors } from "./errors.js";
import { isCafeAdminPath } from "../routes.js";

const repos = createMockRepositories();

beforeEach(() => {
    setStorageAdapter(createMemoryAdapter());
    setMockLatency(0);
});

// ---------------------------------------------------------------------------
// slug
// ---------------------------------------------------------------------------

test("slugify lowercases, folds accents and hyphenates", () => {
    assert.equal(slugify("Masala Chai!"), "masala-chai");
    assert.equal(slugify("Café Crème"), "cafe-creme");
    assert.equal(slugify("  Scones __ Jam  "), "scones-jam");
});

test("isSlug accepts clean slugs and rejects malformed ones", () => {
    assert.equal(isSlug("cold-brew-250g"), true);
    assert.equal(isSlug("Bad Slug"), false);
    assert.equal(isSlug("UPPER"), false);
    assert.equal(isSlug("-leading"), false);
    assert.equal(isSlug(""), false);
});

test("uniqueSlug appends a counter only when the base is taken", () => {
    assert.equal(uniqueSlug("tea", () => false), "tea");
    assert.equal(uniqueSlug("tea", (s) => s === "tea"), "tea-2");
    assert.equal(uniqueSlug("tea", (s) => s === "tea" || s === "tea-2"), "tea-3");
});

// ---------------------------------------------------------------------------
// money (prices are integer minor units)
// ---------------------------------------------------------------------------

test("toMinor converts major units to integer minor units", () => {
    assert.equal(toMinor("150"), 15000);
    assert.equal(toMinor(150.5), 15050);
    assert.equal(toMinor("1,234.50"), 123450);
    assert.equal(toMinor("₹150"), 15000);
    assert.equal(Number.isNaN(toMinor("")), true);
});

test("fromMinor and formatting round-trip at the UI edge", () => {
    assert.equal(fromMinor(15000), "150");
    assert.match(formatMoney(15000, "INR"), /150\.00/);
    assert.equal(currencySymbol("INR"), "₹");
});

// ---------------------------------------------------------------------------
// list
// ---------------------------------------------------------------------------

const rows = [
    { name: "Espresso", status: "active", price: 15000 },
    { name: "Cappuccino", status: "active", price: 22000 },
    { name: "Cold Brew", status: "inactive", price: 26000 },
];

test("queryRows searches, filters and sorts in one pass", () => {
    const active = queryRows(rows, {
        search: "c",
        searchFields: ["name"],
        filters: { status: "active" },
        sort: { field: "price", dir: "desc" },
    });
    assert.deepEqual(active.map((r) => r.name), ["Cappuccino"]);
});

test("paginate slices rows and reports navigation metadata", () => {
    const page = paginate(rows, 2, 2);
    assert.equal(page.page, 2);
    assert.equal(page.pageCount, 2);
    assert.equal(page.total, 3);
    assert.equal(page.from, 3);
    assert.equal(page.to, 3);
    assert.deepEqual(page.rows.map((r) => r.name), ["Cold Brew"]);
});

test("paginate clamps out-of-range pages", () => {
    const page = paginate(rows, 99, 2);
    assert.equal(page.page, 2);
});

// ---------------------------------------------------------------------------
// mock repositories — integrity
// ---------------------------------------------------------------------------

test("seed database loads and exposes both cafes", async () => {
    const cafes = await repos.cafes.list();
    assert.equal(cafes.length, 2);
    assert.ok(readDatabase().cafes.length >= 2);
});

test("creating a cafe derives a unique slug and validates", async () => {
    const cafe = await repos.cafes.create({ name: "Pahadi Rovers Café" });
    assert.match(cafe.id, /^cafe_/);
    assert.equal(cafe.slug, "pahadi-rovers-cafe-2");

    await assert.rejects(
        () => repos.cafes.create({ name: "A" }),
        (error) => error instanceof ValidationError && Boolean(error.fields.name)
    );
});

test("categories are scoped to a cafe and reject duplicate names", async () => {
    const cafe = await repos.cafes.create({ name: "Test Cafe" });
    const first = await repos.categories.create({ cafeId: cafe.id, name: "Coffee" });
    assert.equal(first.slug, "coffee");
    assert.equal(first.displayOrder, 0);

    await assert.rejects(
        () => repos.categories.create({ cafeId: cafe.id, name: "coffee" }),
        (error) => error instanceof ValidationError && Boolean(error.fields.name)
    );

    const names = (await repos.categories.list({ cafeId: cafe.id })).map((c) => c.name);
    assert.deepEqual(names, ["Coffee"]);
});

test("menu items must reference a category owned by the same cafe", async () => {
    const cafe = await repos.cafes.create({ name: "Item Cafe" });
    const category = await repos.categories.create({ cafeId: cafe.id, name: "Mains" });

    const item = await repos.menuItems.create({
        cafeId: cafe.id,
        categoryId: category.id,
        name: "Thukpa",
        price: 32000,
    });
    assert.equal(item.slug, "thukpa");
    assert.equal(item.price, 32000);

    await assert.rejects(
        () => repos.menuItems.create({ cafeId: cafe.id, categoryId: "cat_nope", name: "Ghost", price: 100 }),
        (error) => error instanceof ValidationError && Boolean(error.fields.categoryId)
    );

    await assert.rejects(
        () => repos.menuItems.create({ cafeId: cafe.id, categoryId: category.id, name: "Free", price: 0 }),
        (error) => error instanceof ValidationError && Boolean(error.fields.price)
    );
});

test("deletes are blocked while children still reference the record", async () => {
    const cafe = await repos.cafes.create({ name: "Guarded Cafe" });
    const category = await repos.categories.create({ cafeId: cafe.id, name: "Snacks" });
    const item = await repos.menuItems.create({
        cafeId: cafe.id,
        categoryId: category.id,
        name: "Veg Puff",
        price: 15000,
    });

    await assert.rejects(() => repos.cafes.remove(cafe.id), ConflictError);
    await assert.rejects(() => repos.categories.remove(category.id), ConflictError);

    await repos.menuItems.remove(item.id);
    await repos.categories.remove(category.id);
    assert.equal(await repos.cafes.remove(cafe.id), true);

    const seeded = await repos.cafes.get("cafe_pahadi");
    await assert.rejects(() => repos.cafes.remove(seeded.id), ConflictError);
});

test("reorder validates that the id list matches the cafe exactly", async () => {
    const cafe = await repos.cafes.create({ name: "Order Cafe" });
    const a = await repos.categories.create({ cafeId: cafe.id, name: "Alpha" });
    const b = await repos.categories.create({ cafeId: cafe.id, name: "Beta" });

    const reordered = await repos.categories.reorder(cafe.id, [b.id, a.id]);
    assert.deepEqual(reordered.map((c) => c.id), [b.id, a.id]);
    assert.equal(reordered[0].displayOrder, 0);

    await assert.rejects(() => repos.categories.reorder(cafe.id, [a.id]), ValidationError);
    await assert.rejects(() => repos.categories.reorder(cafe.id, [a.id, a.id]), ValidationError);
});

test("missing records surface a NotFoundError and stay isolated per cafe", async () => {
    await assert.rejects(() => repos.cafes.get("nope"), NotFoundError);

    const db = readDatabase();
    const seeded = db.cafes[0].id;
    const list = await repos.categories.list({ cafeId: seeded });
    assert.ok(list.every((c) => c.cafeId === seeded));
});

test("seed exposes editable sample testimonials", async () => {
    const list = await repos.testimonials.list();
    assert.ok(list.length >= 1);
    assert.ok(list.every((t) => t.rating >= 1 && t.rating <= 5));
    assert.ok(readDatabase().testimonials.length >= 1);
});

test("testimonials validate required fields and clamp the rating", async () => {
    await assert.rejects(
        () => repos.testimonials.create({ name: "A", quote: "short" }),
        (error) => error instanceof ValidationError && Boolean(error.fields.name) && Boolean(error.fields.quote)
    );

    const created = await repos.testimonials.create({
        name: "Rohan Mehta",
        location: "Bengaluru",
        quote: "Perfect stop on our drive to Manali.",
        rating: 9,
        context: "Stayed for a night",
    });
    assert.match(created.id, /^test_/);
    assert.equal(created.rating, 5);

    const updated = await repos.testimonials.update(created.id, { rating: 3, name: "R. Mehta" });
    assert.equal(updated.rating, 3);
    assert.equal(updated.name, "R. Mehta");

    assert.equal(await repos.testimonials.remove(created.id), true);
    await assert.rejects(() => repos.testimonials.get(created.id), NotFoundError);
});

test("the panel owns its module paths but not the app root", () => {
    for (const path of ["/dashboard", "/cafes", "/cafes/cafe_1", "/categories", "/menu-items", "/menu-items/item_1", "/testimonials"]) {
        assert.equal(isCafeAdminPath(path), true, `${path} should route to the panel`);
    }
    for (const path of ["/", "/home", "/about", "/cafe", "/cafe/menu", "/rooms", "/contact", "/admin"]) {
        assert.equal(isCafeAdminPath(path), false, `${path} should route to the public site`);
    }
});

test("error helpers read validation fields and messages consistently", () => {
    const error = new ValidationError({ name: "Name is required." });
    assert.deepEqual(fieldErrors(error), { name: "Name is required." });
    assert.equal(errorMessage(error), "Please fix the highlighted fields.");
    assert.match(errorMessage(new Error("boom")), /boom/);
});

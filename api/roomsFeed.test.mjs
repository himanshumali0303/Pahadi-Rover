import test from "node:test";
import assert from "node:assert/strict";
import { buildRoomsUrl, mapRoomFeed, selectActiveRooms } from "./roomsFeed.js";

// Mirrors the public /api/rooms/ shape: snake_case flags, price as a string,
// facilities and images nested inside each room. Image URLs are absolute.
const payload = [
  {
    id: 1,
    name: "Mountain View Room",
    slug: "Mountain-View-Room",
    short_description: "Wake up to the mountains.",
    long_description: "A comfortable private room.",
    max_guests: 2,
    bedrooms: 1,
    bathrooms: 1,
    bed_type: "Double bed",
    price: "2499.00",
    availability_text: "Only one room left",
    is_active: true,
    facilities: [
      { id: 1, name: "Private bath" },
      { id: 2, name: "Mountain view" },
    ],
    images: [
      {
        id: 1,
        image: "https://api.saharantechverse.com/media/rooms/Mountain_View_Room.png",
        alt_text: "Room",
        is_primary: true,
      },
      { id: 2, image: "", alt_text: "missing src", is_primary: false },
    ],
  },
  {
    id: 2,
    name: "Hidden Room",
    slug: "Hidden-Room",
    is_active: false,
    price: "999.00",
    facilities: [],
    images: [],
  },
];

test("mapRoomFeed maps nested facilities/images and room fields", () => {
  const rooms = mapRoomFeed(payload);
  assert.equal(rooms.length, 1);

  const [room] = rooms;
  assert.equal(room.id, "1");
  assert.equal(room.slug, "Mountain-View-Room");
  assert.equal(room.name, "Mountain View Room");
  assert.equal(room.bedType, "Double bed");
  assert.equal(room.price, "2499.00");
  assert.equal(room.priceUnit, null);
  assert.equal(room.availabilityText, "Only one room left");
  assert.equal(room.isActive, true);
  assert.deepEqual(room.facilities, ["Private bath", "Mountain view"]);
  // Only the image with a usable src is kept.
  assert.equal(room.images.length, 1);
  assert.equal(
    room.images[0].src,
    "https://api.saharantechverse.com/media/rooms/Mountain_View_Room.png"
  );
  assert.equal(room.images[0].isPrimary, true);
});

test("mapRoomFeed drops rooms that are not explicitly active", () => {
  const rooms = mapRoomFeed(payload);
  assert.deepEqual(
    rooms.map((room) => room.name),
    ["Mountain View Room"]
  );
});

test("mapRoomFeed accepts a paginated { results } body", () => {
  const rooms = mapRoomFeed({ count: 1, results: [payload[0]] });
  assert.equal(rooms.length, 1);
  assert.equal(rooms[0].name, "Mountain View Room");
});

test("mapRoomFeed tolerates a non-array payload", () => {
  assert.deepEqual(mapRoomFeed(null), []);
  assert.deepEqual(mapRoomFeed({ detail: "nope" }), []);
});

test("a missing is_active flag never exposes a room", () => {
  const rooms = mapRoomFeed([{ id: 3, name: "No Flag", price: "1.00" }]);
  assert.deepEqual(rooms, []);
});

test("selectActiveRooms keeps only explicit active rooms", () => {
  const active = selectActiveRooms([
    { isActive: true },
    { isActive: false },
    {},
  ]);
  assert.equal(active.length, 1);
});

test("buildRoomsUrl appends only present filter params", () => {
  assert.equal(buildRoomsUrl({}), "/api/rooms/");
  assert.equal(buildRoomsUrl({ bedrooms: 2, min_price: 0, max_guests: "" }), "/api/rooms/?bedrooms=2&min_price=0");
});

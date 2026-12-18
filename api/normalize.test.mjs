import test from "node:test";
import assert from "node:assert/strict";
import {
  mapGalleryRecord,
  mapRoomImageRecord,
  mapTestimonialRecord,
} from "./normalize.js";

// These mirror the real backend field names (see src/api/schema.js): the
// gallery's accessible description lives in `description`, a testimonial's
// text lives in `message`, and a room image's alt text lives in `alt_text`.

test("mapGalleryRecord reads the accessible description from `description`", () => {
  const gallery = mapGalleryRecord({
    id: 7,
    title: "Morning at the café",
    description: "Sunlit terrace table",
    image: "https://api.example.com/media/gallery/terrace.png",
    category: "Café",
    is_active: true,
  });
  assert.equal(gallery.id, "7");
  assert.equal(gallery.title, "Morning at the café");
  assert.equal(gallery.alt, "Sunlit terrace table");
  assert.equal(gallery.description, "Sunlit terrace table");
  assert.equal(gallery.category, "Café");
  assert.equal(gallery.isActive, true);
});

test("mapGalleryRecord falls back to the title when there is no description", () => {
  const gallery = mapGalleryRecord({ id: 1, title: "Ridge", image: "x" });
  assert.equal(gallery.alt, "Ridge");
});

test("mapTestimonialRecord reads the review text from `message`", () => {
  const testimonial = mapTestimonialRecord({
    id: 3,
    name: "Ananya Sharma",
    message: "A wonderful stay with the best views.",
    rating: 5,
    is_active: true,
  });
  assert.equal(testimonial.name, "Ananya Sharma");
  assert.equal(testimonial.quote, "A wonderful stay with the best views.");
  assert.equal(testimonial.rating, 5);
});

test("mapTestimonialRecord clamps an out-of-range rating", () => {
  assert.equal(mapTestimonialRecord({ id: 1, message: "ok", rating: 9 }).rating, 5);
  assert.equal(mapTestimonialRecord({ id: 2, message: "ok", rating: 0 }).rating, 5);
});

test("mapRoomImageRecord reads alt text from `alt_text`", () => {
  const image = mapRoomImageRecord({
    id: 4,
    image: "https://api.example.com/media/rooms/room1.png",
    alt_text: "Room 1, main view",
    is_primary: true,
  });
  assert.equal(image.alt, "Room 1, main view");
  assert.equal(image.isPrimary, true);
  assert.equal(image.src, "https://api.example.com/media/rooms/room1.png");
});

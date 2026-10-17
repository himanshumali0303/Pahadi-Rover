import test from "node:test";
import assert from "node:assert/strict";
import {
  clearImageCache,
  isImageLoaded,
  markImageLoaded,
  preloadImage,
} from "./imageCache.js";

test("markImageLoaded / isImageLoaded track a URL by value", () => {
  clearImageCache();
  assert.equal(isImageLoaded("https://cdn/room-a.png"), false);
  markImageLoaded("https://cdn/room-a.png");
  assert.equal(isImageLoaded("https://cdn/room-a.png"), true);
  // Different URL, and non-string inputs, are never treated as loaded.
  assert.equal(isImageLoaded("https://cdn/room-b.png"), false);
  assert.equal(isImageLoaded(""), false);
  assert.equal(isImageLoaded(null), false);
  assert.equal(isImageLoaded(undefined), false);
});

test("markImageLoaded ignores empty / non-string values", () => {
  clearImageCache();
  markImageLoaded("");
  markImageLoaded(null);
  markImageLoaded(undefined);
  assert.equal(isImageLoaded(""), false);
});

test("clearImageCache empties every remembered URL", () => {
  markImageLoaded("https://cdn/room-c.png");
  clearImageCache();
  assert.equal(isImageLoaded("https://cdn/room-c.png"), false);
});

test("preloadImage is a safe no-op for empty / non-string sources", () => {
  clearImageCache();
  assert.doesNotThrow(() => preloadImage(""));
  assert.doesNotThrow(() => preloadImage(null));
  assert.doesNotThrow(() => preloadImage(undefined));
});

test("preloadImage warms the cache once, and skips already-loaded URLs", async () => {
  clearImageCache();
  const OriginalImage = globalThis.Image;
  const requested = [];

  // Minimal stand-in for the browser Image constructor: records the URL and
  // fires onload on the next microtask, like a fast cache hit.
  globalThis.Image = class {
    set src(value) {
      this._src = value;
      requested.push(value);
      queueMicrotask(() => this.onload && this.onload());
    }
    get src() {
      return this._src;
    }
  };

  try {
    preloadImage("https://cdn/room-d.png");
    await Promise.resolve();
    assert.equal(isImageLoaded("https://cdn/room-d.png"), true);
    assert.deepEqual(requested, ["https://cdn/room-d.png"]);

    // Already loaded -> no second request is issued.
    preloadImage("https://cdn/room-d.png");
    assert.equal(requested.length, 1);
  } finally {
    globalThis.Image = OriginalImage;
    clearImageCache();
  }
});

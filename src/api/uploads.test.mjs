import test from "node:test";
import assert from "node:assert/strict";
import { buildFormData } from "./uploads.js";

test("buildFormData attaches the chosen file under the image field name", () => {
  const file = new File(["ab"], "photo.png", { type: "image/png" });
  const form = buildFormData({ title: "Ridge" }, file, "image");
  assert.equal(form.get("title"), "Ridge");
  assert.ok(form.get("image") instanceof File);
  assert.equal(form.get("image").name, "photo.png");
});

test("buildFormData serialises booleans and omits empty values", () => {
  const form = buildFormData({
    title: "Ridge",
    description: "",
    category: null,
    is_active: false,
    is_primary: true,
  });
  assert.equal(form.get("title"), "Ridge");
  assert.equal(form.get("description"), null);
  assert.equal(form.get("category"), null);
  assert.equal(form.get("is_active"), "false");
  assert.equal(form.get("is_primary"), "true");
});

test("buildFormData appends each array element under the same key", () => {
  const form = buildFormData({ tags: ["veg", "signature"] });
  assert.deepEqual(form.getAll("tags"), ["veg", "signature"]);
});

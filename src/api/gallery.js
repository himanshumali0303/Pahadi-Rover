import client from "./client";

// GET /api/gallery/  (params: { page } for DRF-style pagination)
export const getGallery = (params = {}) =>
  client.get("/api/gallery/", { params });

// POST /api/gallery/
export const createGalleryItem = (data) =>
  client.post("/api/gallery/", data);

// GET /api/gallery/{gallery_id}/
export const getGalleryItem = (galleryId) =>
  client.get(`/api/gallery/${galleryId}/`);

// PATCH /api/gallery/{gallery_id}/
export const updateGalleryItem = (galleryId, data) =>
  client.patch(`/api/gallery/${galleryId}/`, data);

// DELETE /api/gallery/{gallery_id}/
export const deleteGalleryItem = (galleryId) =>
  client.delete(`/api/gallery/${galleryId}/`);

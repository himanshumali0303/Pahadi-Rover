import client from "./client";

// GET /api/testimonials/  (params: { page })
export const getTestimonials = (params = {}) =>
  client.get("/api/testimonials/", { params });

// POST /api/testimonials/
export const createTestimonial = (data) =>
  client.post("/api/testimonials/", data);

// GET /api/testimonials/{testimonial_id}/
export const getTestimonial = (testimonialId) =>
  client.get(`/api/testimonials/${testimonialId}/`);

// PATCH /api/testimonials/{testimonial_id}/
export const updateTestimonial = (testimonialId, data) =>
  client.patch(`/api/testimonials/${testimonialId}/`, data);

// DELETE /api/testimonials/{testimonial_id}/
export const deleteTestimonial = (testimonialId) =>
  client.delete(`/api/testimonials/${testimonialId}/`);

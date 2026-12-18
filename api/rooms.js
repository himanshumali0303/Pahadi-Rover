import client from "./client";

// Rooms — list / create / retrieve / update / delete.
//
// Detail is keyed by SLUG (GET/PATCH/DELETE /api/rooms/<slug>/); the numeric id
// is NOT a valid detail key on this backend. Facilities and images, by
// contrast, are nested under the room's numeric id (room_id).

// GET /api/rooms/  (params: { page })
export const getRooms = (params = {}) =>
  client.get("/api/rooms/", { params });

// POST /api/rooms/
export const createRoom = (data) => client.post("/api/rooms/", data);

// GET /api/rooms/{slug}/
export const getRoom = (slug) => client.get(`/api/rooms/${slug}/`);

// PATCH /api/rooms/{slug}/
export const updateRoom = (slug, data) => client.patch(`/api/rooms/${slug}/`, data);

// DELETE /api/rooms/{slug}/
export const deleteRoom = (slug) => client.delete(`/api/rooms/${slug}/`);

// --- Room facilities (scoped to a room's NUMERIC id) ---

// GET /api/rooms/{room_id}/facilities/  (params: { page })
export const getRoomFacilities = (roomId, params = {}) =>
  client.get(`/api/rooms/${roomId}/facilities/`, { params });

// POST /api/rooms/{room_id}/facilities/
export const createRoomFacility = (roomId, data) =>
  client.post(`/api/rooms/${roomId}/facilities/`, data);

// PATCH /api/rooms/{room_id}/facilities/{facility_id}/
export const updateRoomFacility = (roomId, facilityId, data) =>
  client.patch(`/api/rooms/${roomId}/facilities/${facilityId}/`, data);

// DELETE /api/rooms/{room_id}/facilities/{facility_id}/
export const deleteRoomFacility = (roomId, facilityId) =>
  client.delete(`/api/rooms/${roomId}/facilities/${facilityId}/`);

// --- Room images (scoped to a room's NUMERIC id) ---

// GET /api/rooms/{room_id}/images/  (params: { page })
export const getRoomImages = (roomId, params = {}) =>
  client.get(`/api/rooms/${roomId}/images/`, { params });

// POST /api/rooms/{room_id}/images/
export const createRoomImage = (roomId, data) =>
  client.post(`/api/rooms/${roomId}/images/`, data);

// PATCH /api/rooms/{room_id}/images/{image_id}/
export const updateRoomImage = (roomId, imageId, data) =>
  client.patch(`/api/rooms/${roomId}/images/${imageId}/`, data);

// DELETE /api/rooms/{room_id}/images/{image_id}/
export const deleteRoomImage = (roomId, imageId) =>
  client.delete(`/api/rooms/${roomId}/images/${imageId}/`);

import client from "./client";

// Rooms — list / create / retrieve only. The supplied contract has NO room
// update or delete endpoints, so none are exposed here.

// GET /api/rooms/  (params: { page })
export const getRooms = (params = {}) =>
  client.get("/api/rooms/", { params });

// POST /api/rooms/
export const createRoom = (data) => client.post("/api/rooms/", data);

// GET /api/rooms/{room_id}/
export const getRoom = (roomId) => client.get(`/api/rooms/${roomId}/`);

// --- Room facilities (scoped to a room) ---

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

// --- Room images (scoped to a room) ---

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

import client from "./client";

// Categories
export const getCategories = (params = {}) =>
  client.get("/api/cafe/categories/", { params });

export const createCategory = (data) =>
  client.post("/api/cafe/categories/", data);

export const getCategory = (categoryId) =>
  client.get(`/api/cafe/categories/${categoryId}/`);

export const updateCategory = (categoryId, data) =>
  client.patch(`/api/cafe/categories/${categoryId}/`, data);

export const deleteCategory = (categoryId) =>
  client.delete(`/api/cafe/categories/${categoryId}/`);

// Items inside a category (items only exist under their parent category)
export const getCategoryItems = (categoryId, params = {}) =>
  client.get(`/api/cafe/categories/${categoryId}/items/`, { params });

export const createCategoryItem = (categoryId, data) =>
  client.post(`/api/cafe/categories/${categoryId}/items/`, data);

export const getCategoryItem = (categoryId, itemId) =>
  client.get(`/api/cafe/categories/${categoryId}/items/${itemId}/`);

export const updateCategoryItem = (categoryId, itemId, data) =>
  client.patch(`/api/cafe/categories/${categoryId}/items/${itemId}/`, data);

export const deleteCategoryItem = (categoryId, itemId) =>
  client.delete(`/api/cafe/categories/${categoryId}/items/${itemId}/`);

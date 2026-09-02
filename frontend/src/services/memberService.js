import api from "./api";

export default {
  getAll: async () => (await api.get("/members")).data,
  search: async (keyword) => (await api.get("/members/search", { params: { keyword } })).data,
  create: async (data) => (await api.post("/members", data)).data,
  update: async (id, data) => (await api.put(`/members/${id}`, data)).data,
  deactivate: async (id) => (await api.patch(`/members/${id}/deactivate`)).data,
};
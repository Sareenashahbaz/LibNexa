import api from "./api";

export default {
  getAll: async () => (await api.get("/members")).data,
  search: async (keyword) => (await api.get("/members/search", { params: { keyword } })).data,
  create: async (data) => {
    if (data.official_photo instanceof File) {
      const formData = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          formData.append(key, value);
        }
      });
      return (await api.post("/members", formData)).data;
    }
    const { official_photo, ...memberData } = data;
    return (await api.post("/members", memberData)).data;
  },
  update: async (id, data) => {
    if (data.official_photo instanceof File) {
      const formData = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          formData.append(key, value);
        }
      });
      return (await api.put(`/members/${id}`, formData)).data;
    }
    const { official_photo, ...memberData } = data;
    return (await api.put(`/members/${id}`, memberData)).data;
  },
  deactivate: async (id) => (await api.patch(`/members/${id}/deactivate`)).data,
  activate: async (id) => (await api.patch(`/members/${id}/activate`)).data,
  email: async (id, data) => (await api.post(`/members/${id}/email`, data)).data,
};

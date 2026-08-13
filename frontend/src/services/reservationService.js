import api from "./api";
export default { getAll: async () => (await api.get("/reservations/details")).data.reservations, create: async (data) => (await api.post("/reservations", data)).data, cancel: async (id) => (await api.put(`/reservations/cancel/${id}`)).data };

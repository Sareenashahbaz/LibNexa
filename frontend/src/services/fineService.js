import api from "./api";
export default { getAll: async () => (await api.get("/fines/details")).data.fines, pay: async (id) => (await api.put(`/fines/pay/${id}`)).data };

import api from "./api";
export default { getAll: async () => (await api.get("/transactions")).data, issue: async (data) => (await api.post("/transactions/issue", data)).data, returnBook: async (id) => (await api.put(`/transactions/return/${id}`)).data };

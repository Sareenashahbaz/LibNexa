import api from "./api";

const getAll = async () => {
  return (await api.get("/transactions")).data;
};

const getRecentTransactions = async () => {
  return (await api.get("/transactions/recent")).data;
};

const create = async (data) => {
  return (await api.post("/transactions", data)).data;
};

const issue = async (id) => {
  return (await api.put(`/transactions/${id}/issue`)).data;
};

const returnBook = async (id) => {
  return (await api.put(`/transactions/return/${id}`)).data;
};

const cancelReturnRequest = async (id) => {
  return (await api.put(`/transactions/${id}/cancel-return`)).data;
};

export default {
  getAll,
  getRecentTransactions,
  create,
  issue,
  returnBook,
  cancelReturnRequest,
};


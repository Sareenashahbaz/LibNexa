import api from "./api";

const getAll = async () => {
  return (await api.get("/transactions")).data;
};

const getRecentTransactions = async () => {
  return (await api.get("/transactions/recent")).data;
};

const issue = async (data) => {
  return (await api.post("/transactions/issue", data)).data;
};

const returnBook = async (id) => {
  return (await api.put(`/transactions/return/${id}`)).data;
};

export default {
  getAll,
  getRecentTransactions,
  issue,
  returnBook,
};
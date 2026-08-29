import api from "./api";

const getAll = async () => {
  return (await api.get("/transactions")).data;
};

const getRecentTransactions = async () => {
  return (await api.get("/transactions/recent")).data;
};

const issue = async (id) => {
  return (await api.put(`/transactions/${id}/issue`)).data;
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

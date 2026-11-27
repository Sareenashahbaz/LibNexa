import api from "./api";

const getAll = async () => {
  return (await api.get("/reservations/details")).data.reservations;
};

const getPendingReservations = async () => {
  return (await api.get("/reservations/pending")).data;
};

const create = async (data) => {
  return (await api.post("/reservations", data)).data;
};

const cancel = async (id) => {
  return (await api.put(`/reservations/cancel/${id}`)).data;
};

const issue = async (id) => {
  return (await api.post(`/reservations/${id}/issue`)).data;
};

export default {
  getAll,
  getPendingReservations,
  create,
  cancel,
  issue,
};
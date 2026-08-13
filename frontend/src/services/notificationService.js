import api from "./api";

const getAll = async () => (await api.get("/notifications")).data;

export default { getAll };

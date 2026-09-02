import api from "./api";

const getPending = async () => (await api.get("/extension-requests/pending")).data;
const approve = async (id, data = {}) => (await api.put(`/extension-requests/${id}/approve`, data)).data;
const reject = async (id, data = {}) => (await api.put(`/extension-requests/${id}/reject`, data)).data;

export default { getPending, approve, reject };

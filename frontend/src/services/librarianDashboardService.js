import api from "./api";

const getDashboardStats = async () => {
    const response = await api.get("/librarian-dashboard/stats");
    return response.data.stats;
};

export default {
    getDashboardStats,
};
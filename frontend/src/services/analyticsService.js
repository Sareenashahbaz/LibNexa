import api from "./api";

const getDashboardStats = async () => (await api.get("/analytics/stats")).data.stats;
const getBorrowTrends = async () => (await api.get("/analytics/borrow-trends")).data.trends;
const getPopularBooks = async () => (await api.get("/analytics/popular-books")).data.books;
const getCategoryDistribution = async () =>
  (await api.get("/analytics/category-distribution")).data.categories;

export default {
  getDashboardStats,
  getBorrowTrends,
  getPopularBooks,
  getCategoryDistribution,
};

import api from "./api";

const downloadIntelligenceReport = async () => {
    const response = await api.get("/reports/intelligence/pdf", {
        responseType: "blob",
    });

    const url = window.URL.createObjectURL(
        new Blob([response.data])
    );

    const link = document.createElement("a");

    link.href = url;
    link.download = "Library-Intelligence-Report.pdf";

    document.body.appendChild(link);
    link.click();

    link.remove();

    window.URL.revokeObjectURL(url);
};

export default {
    health: async () =>
        (await api.get("/intelligence/health-score")).data,

    demand: async () =>
        (await api.get("/intelligence/demand-prediction")).data.categories,

    acquisition: async () =>
        (await api.get("/intelligence/acquisition-intelligence")).data.books,

    risks: async () =>
        (await api.get("/intelligence/risk-members")).data.members,

    insights: async () =>
        (await api.get("/intelligence/insights")).data.insights,

    downloadIntelligenceReport,
};
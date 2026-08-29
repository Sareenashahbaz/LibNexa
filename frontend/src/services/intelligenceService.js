import api from "./api";

const downloadIntelligenceReport = async () => {
  try {
    const response = await api.get(
      "/reports/intelligence/pdf",
      {
        responseType: "blob",
      }
    );

    const blob = new Blob(
      [response.data],
      {
        type: "application/pdf",
      }
    );

    const url = window.URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "Library-Intelligence-Report.pdf";

    document.body.appendChild(link);

    link.click();

    link.remove();

    window.URL.revokeObjectURL(url);

  } catch (error) {

    console.error(
      "Intelligence report download error:",
      error
    );

    throw error;
  }
};


const health = async () => {
  const response = await api.get(
    "/intelligence/health-score"
  );

  return response.data;
};


const demand = async () => {
  const response = await api.get(
    "/intelligence/demand-prediction"
  );

  return response.data.categories || [];
};


const acquisition = async () => {
  const response = await api.get(
    "/intelligence/acquisition-intelligence"
  );

  return response.data.books || [];
};


const risks = async () => {
  const response = await api.get(
    "/intelligence/risk-members"
  );

  return response.data.members || [];
};


const insights = async () => {
  const response = await api.get(
    "/intelligence/insights"
  );

  return response.data.insights || [];
};


export default {
  health,
  demand,
  acquisition,
  risks,
  insights,
  downloadIntelligenceReport,
};
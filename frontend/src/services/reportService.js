import api from "./api";

const download = async (path, filename) => {
  try {
    const response = await api.get(path, { responseType: "blob" });
    const url = URL.createObjectURL(response.data);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  } catch (err) {
    alert("Couldn't generate this report. You may not have permission, or the server had an issue.");
  }
};

const get = async (report) => (await api.get(`/reports/${report}`)).data.report;

export default { get, download };
import api from "./api";

const download = async (path, filename) => {
  try {

    const response = await api.get(
      path,
      {
        responseType: "blob",
      }
    );

    const blob = new Blob(
      [response.data]
    );

    const url = window.URL.createObjectURL(
      blob
    );

    const link = document.createElement("a");

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);

    link.click();

    link.remove();

    window.URL.revokeObjectURL(url);

  } catch (error) {

    console.error(
      "Report download error:",
      error
    );

    throw new Error("Couldn't generate this report. You may not have permission, or the server had an issue.", { cause: error });
  }
};


const get = async (report) => {

  const response = await api.get(
    `/reports/${report}`
  );

  return response.data.report;
};


export default {
  get,
  download,
};
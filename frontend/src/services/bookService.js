import api from "./api";

const createFormData = (data) => {
  const formData = new FormData();

  Object.keys(data).forEach((key) => {
    const value = data[key];

    if (value === undefined || value === null) {
      return;
    }

    if (key === "cover_image") {
      if (value instanceof File) {
        formData.append("cover_image", value);
      }
      return;
    }

    formData.append(key, value);
  });

  return formData;
};

const bookService = {
  getAll: async () => {
    const response = await api.get("/books");
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/books/${id}`);
    return response.data;
  },

  create: async (data) => {
    const formData = createFormData(data);

    const response = await api.post("/books", formData);

    return response.data;
  },

  update: async (id, data) => {
    const formData = createFormData(data);

    const response = await api.put(`/books/${id}`, formData);

    return response.data;
  },

  remove: async (id) => {
    const response = await api.delete(`/books/${id}`);
    return response.data;
  },

  restore: async (id) => {
    const response = await api.put(`/books/restore/${id}`);
    return response.data;
  },

  search: async (keyword, filter = "all") => {
    const response = await api.get("/books/search", {
      params: {
        keyword,
        filter,
      },
    });

    return response.data;
  },
};

export default bookService;
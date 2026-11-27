import api from "./api";

const memberPortalService = {

  // ==========================================
  // MEMBER PROFILE
  // ==========================================

  getProfile: async () => {
    const response = await api.get("/members/me");
    return response.data;
  },

  updateProfile: async (data) => {
    const response = await api.put(
      "/members/profile",
      data
    );

    return response.data;
  },

  uploadProfileImage: async (formData) => {
    const response = await api.post(
      "/auth/profile/image",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    return response.data;
  },

  changePassword: async (data) => {
    const response = await api.post(
      "/auth/change-password",
      data
    );

    return response.data;
  },


  // ==========================================
  // MEMBER BOOKS / BORROWING
  // ==========================================

  getBorrowedBooks: async () => {
    const response = await api.get(
      "/transactions/my"
    );

    return response.data;
  },

  getReservations: async () => {
    const response = await api.get(
      "/reservations/my"
    );

    return response.data;
  },

  cancelReservation: async (reservationId) => {
    const response = await api.put(`/reservations/cancel/${reservationId}`);
    return response.data;
  },

  getFines: async () => {
    const response = await api.get(
      "/fines/my"
    );

    return response.data;
  },

  borrowBook: async (data) => {
    const response = await api.post(
      "/transactions/request",
      data
    );

    return response.data;
  },

  requestExtension: async (transactionId, data) => {
    const response = await api.post(`/transactions/${transactionId}/extension-requests`, data);
    return response.data;
  },

  requestReturn: async (transactionId) => {
    const response = await api.put(`/transactions/${transactionId}/request-return`);
    return response.data;
  },

  reserveBook: async (data) => {
    const response = await api.post(
      "/reservations",
      data
    );

    return response.data;
  },


  // ==========================================
  // MEMBER PAYMENTS
  // ==========================================

  getPayments: async () => {
    const response = await api.get(
      "/api/payments/my"
    );

    return response.data;
  },


  // ==========================================
  // MEMBER CONTACT / HELP
  // ==========================================

  submitInquiry: async (data) => {
    const response = await api.post(
      "/api/contact-inquiries",
      data
    );

    return response.data;
  },

};


export default memberPortalService;

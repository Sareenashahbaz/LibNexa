import api from "./api";

const settingsService = {

  // ======================================================
  // GLOBAL SYSTEM SETTINGS
  // ======================================================

  // Admin + Librarian can VIEW
  getSettings: async () => {
    const response = await api.get("/settings");
    return response.data;
  },


  // Admin ONLY
  updateSettings: async (settingsData) => {
    const response = await api.put(
      "/settings",
      settingsData
    );

    return response.data;
  },


  // ======================================================
  // USER PROFILE
  // ======================================================

  getProfile: async () => {
    const response = await api.get("/auth/profile");
    return response.data;
  },


  updateProfile: async (profileData) => {
    const response = await api.put(
      "/auth/profile",
      profileData
    );

    return response.data;
  },


  uploadProfileImage: async (imageData) => {
    const response = await api.post(
      "/auth/profile/image",
      imageData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    return response.data;
  },


  // ======================================================
  // PASSWORD / SECURITY
  // ======================================================

  changePassword: async (passwordData) => {
    const response = await api.post(
      "/auth/change-password",
      passwordData
    );

    return response.data;
  },


  // ======================================================
  // PERSONAL NOTIFICATION PREFERENCES
  // ======================================================

  // Get current user's notification preferences
  getNotificationPreferences: async () => {

    const response = await api.get(
      "/settings/preferences"
    );

    return response.data;
  },


  // Update current user's notification preferences
  updateNotificationPreferences: async (
    preferences
  ) => {

    const response = await api.put(
      "/settings/preferences",
      preferences
    );

    return response.data;
  },

};

export default settingsService;
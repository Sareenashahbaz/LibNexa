import api from "./api";

const settingsService = {
  // Get all system settings
  getSettings: async () => {
    const response = await api.get("/settings");
    return response.data;
  },

  // Update system settings (Admin only)
  updateSettings: async (settingsData) => {
    const response = await api.put("/settings", settingsData);
    return response.data;
  },

  // Get user profile
  getProfile: async () => {
    const response = await api.get("/auth/profile");
    return response.data;
  },

  // Update user profile
  updateProfile: async (profileData) => {
    const response = await api.put("/auth/profile", profileData);
    return response.data;
  },

  uploadProfileImage: async (imageData) => {
    const response = await api.post("/auth/profile/image", imageData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },

  // Change user password
  changePassword: async (passwordData) => {
    const response = await api.post("/auth/change-password", passwordData);
    return response.data;
  }
};

export default settingsService;

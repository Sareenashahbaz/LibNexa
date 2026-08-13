export function getProfileImageUrl(profileImage) {
  if (!profileImage) {
    return null;
  }

  if (profileImage.startsWith("http")) {
    return profileImage;
  }

  const base =
    import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

  return `${base}${profileImage}`;
}

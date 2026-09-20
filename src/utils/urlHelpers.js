export const getImageUrl = (imageUrl) => {
  const defaultFallback = "https://images.pexels.com/photos/2116475/pexels-photo-2116475.jpeg";

  if (!imageUrl) {
    return defaultFallback;
  }

  imageUrl = String(imageUrl).trim();

  // If already a full http/https URL
  if (imageUrl.startsWith("http://") || imageUrl.startsWith("https://")) {
    return imageUrl;
  }

  // Frontend public static images (/Images/ or /images/)
  if (imageUrl.toLowerCase().startsWith("/images/")) {
    return imageUrl;
  }

  // Backend upload path
  if (imageUrl.startsWith("/uploads/")) {
    const serverBase = "http://localhost:8081";
    return `${serverBase}${imageUrl}`;
  }

  // Fallback Pexels image if unspecified format
  return defaultFallback;
};
export const getImageUrl = (imageUrl) => {
  const serverBase = "https://bikeverse-backend.onrender.com";

  // No image
  if (!imageUrl) {
    return "/Images/placeholder.jpg";
  }

  // Remove accidental spaces
  imageUrl = String(imageUrl).trim();

  // =====================================================
  // FRONTEND PUBLIC IMAGES
  // These are inside:
  // frontend/public/Images/
  // =====================================================

  if (
    imageUrl.startsWith("/Images/") ||
    imageUrl.startsWith("/images/")
  ) {
    return imageUrl;
  }

  // =====================================================
  // ALREADY A FULL URL
  // =====================================================

  if (imageUrl.startsWith("https://")) {
    return imageUrl;
  }

  if (imageUrl.startsWith("http://")) {
    // Old localhost backend URL
    if (imageUrl.startsWith("http://localhost:8080")) {
      return imageUrl.replace(
        "http://localhost:8080",
        serverBase
      );
    }

    return imageUrl;
  }

  // =====================================================
  // BACKEND UPLOAD PATH
  //
  // Example:
  // /uploads/images/bmw.jpg
  // =====================================================

  if (imageUrl.startsWith("/uploads/")) {
    return `${serverBase}${imageUrl}`;
  }

  // =====================================================
  // OTHER BACKEND RELATIVE PATH
  // =====================================================

  if (imageUrl.startsWith("/")) {
    return `${serverBase}${imageUrl}`;
  }

  // =====================================================
  // ONLY FILENAME
  //
  // Example:
  // bmw.jpg
  // =====================================================

  return `${serverBase}/bikes/${imageUrl}`;
};
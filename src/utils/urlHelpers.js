export const getImageUrl = (imageUrl) => {
  const serverBase = "https://bikeverse-backend.onrender.com";

  if (!imageUrl) {
    return "https://via.placeholder.com/300";
  }

  // Already a localhost URL from old database
  if (imageUrl.startsWith("http://localhost:8080")) {
    return imageUrl.replace(
      "http://localhost:8080",
      serverBase
    );
  }

  // Already a production URL
  if (imageUrl.startsWith("http")) {
    return imageUrl;
  }

  // Relative path like /bikes/ktm.jpg
  if (imageUrl.startsWith("/")) {
    return `${serverBase}${imageUrl}`;
  }

  // Only filename like ktm.jpg
  return `${serverBase}/bikes/${imageUrl}`;
};
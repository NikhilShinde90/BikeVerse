export const getApiBaseUrl = () => {
  return import.meta.env.VITE_API_BASE_URL || "http://localhost:8081/api";
};

export const getServerBaseUrl = () => {
  const base = getApiBaseUrl();
  return base.replace(/\/api\/?$/, "");
};

export const getImageUrl = (imageUrl) => {
  if (!imageUrl) {
    return "https://via.placeholder.com/300";
  }

  if (imageUrl.startsWith("http")) {
    return imageUrl;
  }

  const serverBase = getServerBaseUrl();
  const normalizedPath = imageUrl.startsWith("/") ? imageUrl : `/${imageUrl}`;
  return `${serverBase}${normalizedPath}`;
};

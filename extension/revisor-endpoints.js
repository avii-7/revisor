export function getRevisorEndpoints(mode) {
  if (mode === "local-extension") {
    return {
      apiUrl: "http://127.0.0.1:8080/api/",
      appUrl: "http://localhost:5173/",
    };
  }

  return {
    apiUrl: "https://revisor.up.railway.app/api/",
    appUrl: "https://revisor-free.web.app/",
  };
}

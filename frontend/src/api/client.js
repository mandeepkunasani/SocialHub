import axios from "axios";

const api = axios.create({ baseURL: `${import.meta.env.VITE_API_URL || ""}/api` });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("sh_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && localStorage.getItem("sh_token")) {
      localStorage.removeItem("sh_token");
      window.dispatchEvent(new Event("sh:logout"));
    }
    return Promise.reject(err);
  }
);

export const errorMessage = (err) =>
  err?.response?.data?.message ||
  (err?.request ? "Can't reach the server. Check your connection." : "Something went wrong.");

export async function uploadImage(file) {
  const form = new FormData();
  form.append("image", file);
  const { data } = await api.post("/upload", form);
  return data.imageUrl;
}

export default api;

import router from "@/router";
import { useUserStore } from "@/stores/user";
import axios from "axios";
import { ElMessage } from "element-plus";

const request = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
});

request.interceptors.request.use(
  (config) => {
    const userStore = useUserStore();
    const localToken = localStorage.getItem("rsod_token");
    const token = userStore.token || localToken;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (err) => Promise.reject(err),
);

request.interceptors.response.use(
  (res) => res.data,
  (err) => {
    const res = err.response;
    if (res) {
      switch (res.status) {
        case 401:
          ElMessage.error("Session expired, please log in again");
          const userStore = useUserStore();
          userStore.logout();
          localStorage.removeItem("rsod_token");
          localStorage.removeItem("rsod_user");
          router.push("/login");
          break;
        case 403:
          ElMessage.error("You do not have permission to perform this action");
          break;
        case 404:
          ElMessage.error("Requested resource not found");
          break;
        case 500:
          ElMessage.error("Internal server error");
          break;
        default:
          ElMessage.error(res.data?.detail || "Request failed");
      }
    } else {
      ElMessage.error("Failed to connect to backend service");
    }
    return Promise.reject(err);
  },
);

export default request;

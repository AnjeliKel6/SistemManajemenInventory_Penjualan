import axios from "axios";
import { useAuthStore } from "../stores/auth"; // Sesuaikan path jika berbeda

const axiosInstance = axios.create({
    baseURL: "http://localhost:8000",
    withCredentials: true,
    withXSRFToken: true
});

// Tambahkan interceptor untuk menyisipkan token
axiosInstance.interceptors.request.use(
    (config) => {
        const authStore = useAuthStore(); // Panggil pinia store
        const token = authStore.token;

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

// Interceptor untuk redirect jika 401
axiosInstance.interceptors.response.use(
    response => response,
    error => {
        if (error.response && error.response.status === 401) {
            window.location.href = '/login'
        }
        return Promise.reject(error)
    }
);

export default axiosInstance;

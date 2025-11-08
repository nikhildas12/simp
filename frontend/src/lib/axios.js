import axios from "axios";
const BASE_URL=import.meta.env.MODE==="development"?"https://localhost:5001/api":"/api"
export const axiosInstance = axios.create({
    // Route through Vite dev proxy to avoid direct port dependency
    baseURL: BASE_URL,
    withCredentials: true,
});
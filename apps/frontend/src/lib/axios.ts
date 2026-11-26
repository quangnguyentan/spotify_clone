import axios from "axios";
import { BACKEND_URL } from "@/lib/backendUrl";

export const axiosInstance = axios.create({
  baseURL: `${BACKEND_URL}/api`,
});

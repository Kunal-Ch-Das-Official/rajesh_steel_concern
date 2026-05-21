import axios from "axios";
import envConfig from "../config/envConfig";

const instance = axios.create({
  baseURL: envConfig.BACKEND_BASE_URL,
  timeout: 30000,
});

const quickFetch = instance;
export default quickFetch;

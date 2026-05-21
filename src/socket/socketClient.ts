import { io, Socket } from "socket.io-client";
import envConfig from "../config/envConfig";

let socket: Socket | null = null;

export const connectSocket = () => {
  if (socket) return socket;

  socket = io(envConfig.BACKEND_BASE_URL, {
    transports: ["websocket"],
    withCredentials: true, // 🔥 cookie-based auth
  });

  socket.on("connect", () => {
    console.log("🟢 Socket connected:", socket?.id);
  });

  socket.on("disconnect", () => {
    console.log("🔴 Socket disconnected");
  });

  socket.on("connect_error", (err) => {
    console.error("❌ Socket connection error:", err.message);
  });

  return socket;
};

export const disconnectSocket = () => {
  socket?.disconnect();
  socket = null;
};

export const getSocket = () => socket;

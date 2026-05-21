import { Server, Socket } from "socket.io";
import jwt from "jsonwebtoken";
import cookie from "cookie";

/**
 * JWT payload structure
 */
interface JwtPayload {
  userId: string;
  userRole: string;
}

/**
 * Extend socket data typing
 */
interface SocketData {
  userId: string;
  role: string;
}

let io: Server | null = null;

/**
 * Initialize Socket.IO
 */
export const initSocket = (httpServer: any): Server => {
  io = new Server(httpServer, {
    cors: {
      origin: "http://localhost:5173",
      credentials: true,
    },
  });

  /**
   * 🔐 Authentication middleware
   */
  io.use((socket: Socket, next) => {
    try {
      const rawCookie = socket.handshake.headers.cookie;
      if (!rawCookie) {
        return next(new Error("Unauthorized: No cookies"));
      }

      const { access_token } = cookie.parse(rawCookie);

      if (!access_token) {
        return next(new Error("Unauthorized: Missing token"));
      }

      const payload = jwt.verify(
        access_token,
        process.env.JWT_SECRET!
      ) as JwtPayload;

      if (!payload.userId || !payload.userRole) {
        return next(new Error("Unauthorized: Invalid token payload"));
      }

      // Attach to socket
      socket.data.userId = payload.userId;
      socket.data.role = payload.userRole;

      next();
    } catch (error) {
      console.error("❌ Socket auth failed:", error);
      next(new Error("Unauthorized"));
    }
  });

  /**
   * 🔌 Connection handler
   */
  io.on("connection", (socket: Socket<{}, {}, {}, SocketData>) => {
    const { userId, role } = socket.data;

    // Join rooms
    socket.join(`user:${userId}`);
    socket.join(`role:${role}`);

    console.log(`🟢 Socket connected | userId=${userId} | role=${role}`);

    socket.on("disconnect", () => {
      console.log(`🔴 Socket disconnected | userId=${userId}`);
    });
  });

  return io;
};

/**
 * 🧠 Get Socket.IO instance anywhere (services/controllers)
 */
export const getIO = (): Server => {
  if (!io) {
    throw new Error("Socket.IO has not been initialized");
  }
  return io;
};

"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getIO = exports.initSocket = void 0;
const socket_io_1 = require("socket.io");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const cookie_1 = __importDefault(require("cookie"));
let io = null;
/**
 * Initialize Socket.IO
 */
const initSocket = (httpServer) => {
    io = new socket_io_1.Server(httpServer, {
        cors: {
            origin: "http://localhost:5173",
            credentials: true,
        },
    });
    /**
     * 🔐 Authentication middleware
     */
    io.use((socket, next) => {
        try {
            const rawCookie = socket.handshake.headers.cookie;
            if (!rawCookie) {
                return next(new Error("Unauthorized: No cookies"));
            }
            const { access_token } = cookie_1.default.parse(rawCookie);
            if (!access_token) {
                return next(new Error("Unauthorized: Missing token"));
            }
            const payload = jsonwebtoken_1.default.verify(access_token, process.env.JWT_SECRET);
            if (!payload.userId || !payload.userRole) {
                return next(new Error("Unauthorized: Invalid token payload"));
            }
            // Attach to socket
            socket.data.userId = payload.userId;
            socket.data.role = payload.userRole;
            next();
        }
        catch (error) {
            console.error("❌ Socket auth failed:", error);
            next(new Error("Unauthorized"));
        }
    });
    /**
     * 🔌 Connection handler
     */
    io.on("connection", (socket) => {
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
exports.initSocket = initSocket;
/**
 * 🧠 Get Socket.IO instance anywhere (services/controllers)
 */
const getIO = () => {
    if (!io) {
        throw new Error("Socket.IO has not been initialized");
    }
    return io;
};
exports.getIO = getIO;

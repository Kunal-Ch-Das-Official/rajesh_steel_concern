"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.emitNotification = void 0;
const socket_1 = require("../middleware/socket/socket");
const emitNotification = (userId, payload) => {
    (0, socket_1.getIO)().to(`user:${userId}`).emit("notification:new", payload);
};
exports.emitNotification = emitNotification;

import { getIO } from "../middleware/socket/socket";

export const emitNotification = (userId: string, payload: any) => {
  getIO().to(`user:${userId}`).emit("notification:new", payload);
};

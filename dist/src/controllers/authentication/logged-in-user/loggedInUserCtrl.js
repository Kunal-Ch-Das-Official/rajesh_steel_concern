"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const loggedInUserCtrl = async (req, res) => {
    const currentUser = req.currentUser;
    if (!currentUser) {
        res.status(404).json({ message: "Something went wrong, user was not found." });
        return;
    }
    res.status(200).json({
        id: currentUser.id,
        userName: currentUser.userName,
        fullName: currentUser.fullName,
        emailId: currentUser.emailId,
        isEmailVerified: currentUser.isEmailVerified,
        avatarUrl: currentUser.avatar,
        role: currentUser.role,
        isActive: currentUser.isActive,
        createdAt: currentUser.createdAt,
        updatedAt: currentUser.updatedAt,
    });
};
exports.default = loggedInUserCtrl;

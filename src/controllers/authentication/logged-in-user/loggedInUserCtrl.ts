import { Request, Response } from "express";
const loggedInUserCtrl = async (req: Request, res: Response): Promise<void> => {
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

export default loggedInUserCtrl;

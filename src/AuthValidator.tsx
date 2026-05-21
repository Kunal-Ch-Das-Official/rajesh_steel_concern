import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import envConfig from "./config/envConfig";
import apiUrl from "./apis/apiUrl";
import { useAuthStore } from "../store/useAuthStore";

import { connectSocket, disconnectSocket } from "./socket/socketClient";
import InternalErrorRes from "./utils/toast/InternalErrorRes";
import { ensurePushSubscription } from "./services/pushNotifications";

export const AuthValidator = () => {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  const {
    setUserId,
    setUserName,
    setFullName,
    setUserAvatarUrl,
    setEmail,
    setRole,
  } = useAuthStore();

  useEffect(() => {
    let cancelled = false;

    const checkAuth = async () => {
      try {
        const res = await apiUrl.get(envConfig.FETCH_LOGGEDIN_USER_URL, {
          withCredentials: true,
        });

        if (cancelled) return;

        const user = res.data;

        setIsAuthenticated(true);
        setUserId(user.id);
        setUserName(user.userName);
        setFullName(user.fullName);
        setUserAvatarUrl(user.avatar);
        setEmail(user.emailId);
        setRole(user.role);

        ensurePushSubscription();
        connectSocket(); // safe (idempotent)
      } catch (error: unknown) {
        InternalErrorRes(error);
        if (cancelled) return;

        setIsAuthenticated(false);
        disconnectSocket();
        navigate("/sign-in", { replace: true });
      }
    };

    checkAuth();

    return () => {
      cancelled = true;
    };
  }, [
    navigate,
    setUserId,
    setUserName,
    setFullName,
    setUserAvatarUrl,
    setEmail,
    setRole,
  ]);

  return isAuthenticated;
};

// import { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import envConfig from "./config/envConfig";
// import apiUrl from "./apis/apiUrl";
// import { useAuthStore } from "../store/useAuthStore";
// import type { TypeUserData } from "./types/api-response/TypeApiResponse";

// import { connectSocket, disconnectSocket } from "./socket/socketClient";
// import InternalErrorRes from "./utils/toast/InternalErrorRes";
// import { ensurePushSubscription } from "./services/pushNotifications";

// export const AuthValidator = () => {
//   const navigate = useNavigate();
//   const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
//   const {
//     setUserName,
//     setFullName,
//     setEmail,
//     setRole,
//     setUserId,
//     setUserAvatarUrl,
//   } = useAuthStore();

//   useEffect(() => {
//     const checkAuth = async () => {
//       try {
//         const response = await apiUrl.get(envConfig.FETCH_LOGGEDIN_USER_URL, {
//           withCredentials: true,
//         });

//         if (response.status === 200) {
//           const resData: TypeUserData = response.data;

//           setIsAuthenticated(true);
//           setUserId(resData.id);
//           setUserName(resData.userName);
//           setFullName(resData.fullName);
//           setUserAvatarUrl(resData.avatar);
//           setEmail(resData.emailId);
//           setRole(resData.role);
//           ensurePushSubscription();

//           // 🔥 CONNECT SOCKET AFTER AUTH
//           connectSocket();
//         } else {
//           throw new Error("Unauthorized");
//         }
//       } catch (error: unknown) {
//         InternalErrorRes(error);
//         disconnectSocket(); // 🔴 ensure cleanup
//         setIsAuthenticated(false);
//         navigate("/sign-in");
//       }
//     };

//     checkAuth();

//     return () => {
//       disconnectSocket(); // 🔴 cleanup on unmount
//     };
//   }, [
//     navigate,
//     setUserId,
//     setEmail,
//     setUserName,
//     setFullName,
//     setIsAuthenticated,
//     setRole,
//     setUserAvatarUrl,
//   ]);

//   return isAuthenticated;
// };

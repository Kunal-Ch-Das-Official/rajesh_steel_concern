import { Navigate } from "react-router-dom";
import { AuthValidator } from "../AuthValidator";
import PrivateConsole from "./PrivateConsole";


const ProtectedRoute = () => {
  const isAuthenticated = AuthValidator();

  if (isAuthenticated === null) return null;
  return isAuthenticated === true ? (
    <PrivateConsole />
  ) : (
    <Navigate to="/sign-in" />
  );
};

export default ProtectedRoute;

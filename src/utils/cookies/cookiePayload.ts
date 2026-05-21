import jwt from "jsonwebtoken";
import envConfig from "../../config/envConfig";

const cookiePayload = (payload: any) => {
  const token = jwt.sign(payload, envConfig.JWT_SECRET, { expiresIn: "3d" });
  jwt.verify(token, envConfig.JWT_SECRET, (err, decoded) => {
    if (err) {
      console.error("JWT Error:", err.message);
    } else {
      console.log("Decoded payload:", decoded);
    }
  });
};

export default cookiePayload;

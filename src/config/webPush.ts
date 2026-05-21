import webPush from "web-push";
import envConfig from "./envConfig";

webPush.setVapidDetails(
  envConfig.VAPID_SUBJECT as string,
  envConfig.VAPID_PUBLIC_KEY as string,
  envConfig.VAPID_PRIVATE_KEY as string
);

export default webPush;

import apiUrl from "../apis/apiUrl";
import envConfig from "../config/envConfig";
import { urlBase64ToUint8Array } from "../helpers/url-base64-to-uint8-array/urlBase64ToUint8Array";

export const ensurePushSubscription = async () => {
  if (!("serviceWorker" in navigator)) return null;

  const registration = await navigator.serviceWorker.ready;

  // 1️⃣ Check existing subscription
  let subscription = await registration.pushManager.getSubscription();

  if (!subscription) {
    // 2️⃣ Ask permission
    const permission = await Notification.requestPermission();
    if (permission !== "granted") return null;

    // 3️⃣ Convert VAPID key correctly
    const vapidKey = import.meta.env.VITE_VAPID_PUBLIC_KEY;
    const convertedKey = urlBase64ToUint8Array(vapidKey);

    // 4️⃣ Create new subscription
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: convertedKey,
    });
  }

  // 5️⃣ Send subscription to backend
  await apiUrl.post(
    envConfig.WEB_PUSH_SUBSCRIPTION_URL,
    subscription,
    { withCredentials: true }
  );

  return subscription;
};

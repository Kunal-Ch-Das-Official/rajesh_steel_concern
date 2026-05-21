self.addEventListener("push", (event) => {
  const data = event.data?.json() || {};

  event.waitUntil(
    self.registration.showNotification(data.title || "Notification", {
      body: data.message || "You have a new notification",
      icon: "https://res.cloudinary.com/dtlwabk09/image/upload/v1766144533/cropped_circle_image_sycvzf.png",
      badge:
        "https://res.cloudinary.com/dtlwabk09/image/upload/v1766144533/cropped_circle_image_sycvzf.png",
      data: {
        url: data.url || "/",
      },
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  event.waitUntil(clients.openWindow(event.notification.data.url));
});

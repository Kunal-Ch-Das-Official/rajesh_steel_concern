const AVATAR_SIZE = 512;

export const getCroppedImg = (
  imageSrc: string,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  pixelCrop: any
): Promise<Blob> => {
  const image = new Image();
  image.src = imageSrc;
  image.crossOrigin = "anonymous";

  return new Promise((resolve) => {
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = AVATAR_SIZE;
      canvas.height = AVATAR_SIZE;

      const ctx = canvas.getContext("2d")!;
      ctx.imageSmoothingQuality = "high";

      ctx.drawImage(
        image,
        pixelCrop.x,
        pixelCrop.y,
        pixelCrop.width,
        pixelCrop.height,
        0,
        0,
        AVATAR_SIZE,
        AVATAR_SIZE
      );

      canvas.toBlob(
        (blob) => resolve(blob!),
        "image/jpeg",
        0.9
      );
    };
  });
};

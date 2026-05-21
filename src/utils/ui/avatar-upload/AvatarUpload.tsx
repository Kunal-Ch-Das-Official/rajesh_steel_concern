/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import Cropper from "react-easy-crop";

type Props = {
  imageSrc: string;
  onCropComplete: (croppedArea: any, croppedAreaPixels: any) => void;
  saveCroppedImage: () => void;
  setImageSrc: (value: string | null) => void;
  onClose: () => void;
};

const AvatarUpload = ({
  imageSrc,
  onCropComplete,
  saveCroppedImage,
  setImageSrc,
  onClose,
}: Props) => {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-9999">
      <div className="bg-white p-4 rounded-xl w-[320px]">
        {/* 🔒 FIXED CROP AREA */}
        <div className="relative w-[280px] h-[280px] mx-auto">
          <Cropper
            image={imageSrc}
            crop={crop}
            zoom={zoom}
            aspect={1}
            cropShape="round"
            showGrid={false}
            minZoom={1} // ⬅ prevents empty crop
            maxZoom={5}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={onCropComplete}
          />
        </div>

        <input
          type="range"
          min={1}
          max={5}
          step={0.1}
          value={zoom}
          onChange={(e) => setZoom(+e.target.value)}
          className="w-full mt-4"
        />

        <div className="flex justify-end gap-2 mt-4">
          <button
            className="cursor-pointer"
            onClick={() => {
              setImageSrc(null);
              onClose();
            }}
          >
            Cancel
          </button>
          <button
            onClick={saveCroppedImage}
            className="bg-green-600 text-white px-4 py-2 rounded-lg cursor-pointer"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
};

export default AvatarUpload;

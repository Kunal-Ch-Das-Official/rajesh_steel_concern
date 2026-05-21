import React from "react";

type AlphaSectionProps = {
  char: string;
};

const COLORS = [
  "#16a34a", // green
  "#2563eb", // blue
  "#dc2626", // red
  "#7c3aed", // purple
  "#ea580c", // orange
  "#0891b2", // cyan
  "#ca8a04", // yellow
  "#9333ea", // violet
  "#0f766e", // teal
  "#be185d", // pink
];

const AlphaSection: React.FC<AlphaSectionProps> = ({ char }) => {
  const letter = char.toUpperCase();

  const colorIndex = (letter.charCodeAt(0) - 65) % COLORS.length;

  const bgColor = COLORS[colorIndex];

  return (
    <div
      style={{ backgroundColor: bgColor }}
      className="flex items-center justify-center w-12 h-12 rounded-full text-white font-semibold"
    >
      {letter}
    </div>
  );
};

export default AlphaSection;

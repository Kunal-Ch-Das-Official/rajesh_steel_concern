"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const addStatusStamp = (doc) => {
    return (text, color, x, y, rotation = -15) => {
        doc.save();
        doc.translate(x, y).rotate(rotation);
        const width = 160;
        const height = 40;
        const cornerRadius = 12;
        // 🔹 Set opacity BEFORE drawing for correct transparency
        doc.opacity(0.3);
        // Rounded border
        doc
            .lineWidth(3)
            .strokeColor(color)
            .roundedRect(-width / 2, -height / 2, width, height, cornerRadius)
            .stroke();
        // Text inside
        doc
            .font("Helvetica-Bold")
            .fontSize(22)
            .fillColor(color)
            .text(text.toUpperCase(), -width / 2, -height / 2 + 12, {
            width,
            align: "center",
        });
        doc.restore(); // restore state after transform
        doc.opacity(0.8); // reset opacity for rest of content
    };
};
exports.default = addStatusStamp;

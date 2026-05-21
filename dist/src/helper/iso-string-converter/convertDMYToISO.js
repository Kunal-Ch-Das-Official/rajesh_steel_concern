"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
function convertDMYToISO(dateString) {
    // Split the input string into day, month, and year components
    const parts = dateString.split("/");
    const day = parseInt(parts[0], 10);
    // Months are 0-indexed in JavaScript Date objects, so subtract 1
    const month = parseInt(parts[1], 10) - 1;
    const year = parseInt(parts[2], 10);
    // Create a new Date object (stored internally as UTC)
    // Using UTC methods ensures the date components are respected without local timezone interference initially
    const date = new Date(Date.UTC(year, month, day));
    // Check if the date is valid
    if (isNaN(date.getTime())) {
        return "Invalid Date";
    }
    // Convert the Date object to an ISO 8601 string (e.g., "YYYY-MM-DDTHH:mm:ss.sssZ")
    // Note: toISOString() always converts the time to UTC (indicated by the 'Z' suffix)
    return date.toISOString();
}
exports.default = convertDMYToISO;

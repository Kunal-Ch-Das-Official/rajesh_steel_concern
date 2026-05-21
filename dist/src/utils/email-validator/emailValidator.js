"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const emailValidator = (emailId) => {
    var _a;
    if (!emailId.includes("@"))
        return false;
    const domain = (_a = emailId.split("@")[1]) === null || _a === void 0 ? void 0 : _a.toLowerCase();
    if (!domain)
        return false;
    // Domain regex: allow letters, digits, hyphens, dots; no spaces; must have at least one dot
    const domainRegex = /^[a-z0-9.-]+\.[a-z]{2,}$/;
    return domainRegex.test(domain);
};
exports.default = emailValidator;

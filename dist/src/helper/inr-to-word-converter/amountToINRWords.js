"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.amountToINRWords = amountToINRWords;
const ONES = [
    "zero",
    "one",
    "two",
    "three",
    "four",
    "five",
    "six",
    "seven",
    "eight",
    "nine",
    "ten",
    "eleven",
    "twelve",
    "thirteen",
    "fourteen",
    "fifteen",
    "sixteen",
    "seventeen",
    "eighteen",
    "nineteen",
];
const TENS = [
    "",
    "",
    "twenty",
    "thirty",
    "forty",
    "fifty",
    "sixty",
    "seventy",
    "eighty",
    "ninety",
];
/**
 * Indian scale names — **no arab/kharab**.
 * This gives: "", thousand, lakh, crore
 */
const SCALE_INDIAN = ["", "thousand", "lakh", "crore"]; // extend only if needed
function twoDigitToWords(n) {
    if (n < 20)
        return ONES[n];
    const t = Math.floor(n / 10);
    const r = n % 10;
    return TENS[t] + (r ? ` ${ONES[r]}` : "");
}
function threeDigitToWords(n) {
    const parts = [];
    if (n >= 100) {
        const h = Math.floor(n / 100);
        parts.push(`${ONES[h]} hundred`);
        n = n % 100;
        if (n)
            parts.push("and"); // british style "hundred and ..."
    }
    if (n > 0)
        parts.push(twoDigitToWords(n));
    return parts.join(" ");
}
/** Split numeric string in Indian grouping from right (last 3 then groups of 2) */
function splitIndianGroups(intStr) {
    if (intStr.length <= 3)
        return [intStr];
    const last3 = intStr.slice(-3);
    let rest = intStr.slice(0, -3);
    const groups = [];
    while (rest.length > 0) {
        const take = rest.length >= 2 ? 2 : rest.length;
        groups.unshift(rest.slice(-take));
        rest = rest.slice(0, -take);
    }
    groups.push(last3);
    return groups;
}
/** Convert positive integer (as string) to words using Indian grouping */
function integerToIndianWords(intStr) {
    intStr = intStr.replace(/^0+/, "") || "0";
    if (intStr === "0")
        return "zero";
    const groups = splitIndianGroups(intStr); // returns groups from left to right
    const words = [];
    // Map each group to scale name from RIGHT → LEFT
    // (i.e., last group → "", second last → thousand, then lakh, then crore, etc.)
    const totalGroups = groups.length;
    groups.forEach((group, i) => {
        var _a;
        const n = parseInt(group, 10);
        if (!n)
            return;
        const w = group.length <= 3 ? threeDigitToWords(n) : twoDigitToWords(n);
        const scaleIndex = totalGroups - i - 1; // correct position from right
        const scaleName = (_a = SCALE_INDIAN[scaleIndex]) !== null && _a !== void 0 ? _a : "";
        words.push(`${w}${scaleName ? ` ${scaleName}` : ""}`);
    });
    return words.join(" ").replace(/\s+/g, " ").trim();
}
/**
 * Main exported function.
 * Accepts number or string (e.g. 1234.56 or "1234.56" or "0000123.50")
 */
function amountToINRWords(amount, opts = {}) {
    const { capitalizeFirst = true, suffixOnly = true, rupeeWord = { singular: "rupee", plural: "rupees" }, paiseWord = "paise", useAndBetween = true, } = opts;
    // Normalize input to string and trim spaces
    let s = typeof amount === "number" ? String(amount) : amount.trim();
    // Reject empty
    if (s === "")
        throw new Error("Empty amount");
    // Accept and preserve sign
    let negative = false;
    if (s.startsWith("+"))
        s = s.slice(1);
    if (s.startsWith("-")) {
        negative = true;
        s = s.slice(1);
    }
    // Accept commas in input and remove
    s = s.replace(/,/g, "");
    // Validate numeric pattern (digits optionally with decimal portion)
    if (!/^\d+(\.\d+)?$/.test(s))
        throw new Error("Invalid numeric amount");
    // Split rupees and paise (limit paise to 2 digits - round/truncate)
    const [intPartRaw, decPartRaw = ""] = s.split(".");
    let intPart = intPartRaw.replace(/^0+/, "") || "0";
    // For paise, take first two digits, pad with zeros; if more than 2 digits, round to 2 decimals
    let paiseStr = decPartRaw.padEnd(2, "0").slice(0, 2);
    if (decPartRaw.length > 2) {
        // Simple safe rounding to 2 decimals (works for voucher amounts)
        const rounded = Math.round(Number(s) * 100) / 100;
        const roundedParts = rounded.toFixed(2).split(".");
        intPart = roundedParts[0];
        paiseStr = roundedParts[1];
        // call again with normalized string to avoid duplicating logic
        return amountToINRWords(intPart + "." + paiseStr, opts);
    }
    // Now paiseStr is exactly two digits
    const rupeesWords = integerToIndianWords(intPart);
    const rupeesNumeric = BigInt(intPart);
    const rupeeLabel = rupeesNumeric === BigInt(1) ? rupeeWord.singular : rupeeWord.plural;
    let outParts = [];
    if (rupeesNumeric > BigInt(0)) {
        outParts.push(`${rupeesWords} ${rupeeLabel}`);
    }
    else {
        outParts.push(`zero ${rupeeLabel}`);
    }
    const paiseNumeric = parseInt(paiseStr, 10);
    if (paiseNumeric > 0) {
        const paiseWords = integerToIndianWords(String(paiseNumeric));
        const joiner = useAndBetween ? " and " : " ";
        outParts.push(`${joiner}${paiseWords} ${paiseWord}`);
    }
    let final = outParts.join(""); // already contains joiner
    if (negative)
        final = `minus ${final}`;
    if (suffixOnly)
        final = `${final} only`;
    if (capitalizeFirst && final.length > 0) {
        final = final[0].toUpperCase() + final.slice(1);
    }
    return final;
}

window.WA_EXTRACTOR = window.WA_EXTRACTOR || {};

window.WA_EXTRACTOR.COUNTRY_CODES = {
    "1": "USA/Canada",
    "7": "Russia/Kazakhstan",
    "20": "Egypt",
    "27": "South Africa",
    "30": "Greece",
    "31": "Netherlands",
    "32": "Belgium",
    "33": "France",
    "34": "Spain",
    "36": "Hungary",
    "39": "Italy",
    "40": "Romania",
    "41": "Switzerland",
    "43": "Austria",
    "44": "UK",
    "45": "Denmark",
    "46": "Sweden",
    "47": "Norway",
    "48": "Poland",
    "49": "Germany",
    "51": "Peru",
    "52": "Mexico",
    "54": "Argentina",
    "55": "Brazil",
    "56": "Chile",
    "57": "Colombia",
    "58": "Venezuela",
    "60": "Malaysia",
    "61": "Australia",
    "62": "Indonesia",
    "63": "Philippines",
    "64": "New Zealand",
    "65": "Singapore",
    "66": "Thailand",
    "81": "Japan",
    "82": "South Korea",
    "84": "Vietnam",
    "86": "China",
    "90": "Turkey",
    "91": "India",
    "92": "Pakistan",
    "93": "Afghanistan",
    "94": "Sri Lanka",
    "95": "Myanmar",
    "98": "Iran",
    "212": "Morocco",
    "213": "Algeria",
    "216": "Tunisia",
    "218": "Libya",
    "234": "Nigeria",
    "254": "Kenya",
    "351": "Portugal",
    "353": "Ireland",
    "354": "Iceland",
    "355": "Albania",
    "358": "Finland",
    "370": "Lithuania",
    "371": "Latvia",
    "372": "Estonia",
    "380": "Ukraine",
    "966": "Saudi Arabia",
    "971": "UAE",
    "972": "Israel",
    "994": "Azerbaijan"
};

window.WA_EXTRACTOR.getCountry = function (phone) {
    if (!phone) return "";
    const clean = phone.replace('+', '');
    // Try 3 digits, then 2, then 1
    for (let i = 3; i > 0; i--) {
        const code = clean.substring(0, i);
        if (window.WA_EXTRACTOR.COUNTRY_CODES[code]) return window.WA_EXTRACTOR.COUNTRY_CODES[code];
    }
    return "Unknown";
};

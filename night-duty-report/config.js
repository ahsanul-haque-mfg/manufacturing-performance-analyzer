// =====================================================================
// NIGHT DUTY REPORT - CONFIGURATION
// Edit only this file to change buildings, floors or report title.
// After editing, also bump CACHE_VERSION in sw.js so phones get the update.
// =====================================================================

window.APP_CONFIG = {
  reportTitle: "Night Control Duty - Housekeeping Report",
  companyName: "", // optional, shown above the title in Excel

  // Photos placed side by side in one Excel row. Extra photos go to the next row.
  photosPerRow: 2,

  // Photo compression (keeps Excel small enough for WhatsApp)
  photoMaxSide: 1000,   // px, longest side
  photoQuality: 0.6,    // JPEG quality 0-1

  // Creator credit. Hidden by default: tap the blue title bar 5 times, enter the keyword,
  // and the credit card is shown. Not printed in the Excel report.
  // NOTE: this file is public, so the keyword is a convenience, not a security lock.
  credit: {
    keyword: "CHANGE-ME",          // case-insensitive
    lines: [                       // shown like an email signature, one line each
      "Designed & Developed by",
      "YOUR NAME",
      "Designation",
      "Company / Unit"
    ],
    // Contact block under the signature. Leave email or phone "" to hide that button.
    contactNote: "For suggestions or update requests, please contact me:",
    email: "",                     // e.g. "name@company.com"
    phone: "",                     // e.g. "+8801XXXXXXXXX"
    showFooter: false              // true = also show a small "Developed by" line at the bottom of the app
  },

  // Buildings in alphabetical order. Floors stay in the order given (physical order).
  // A building with no floors: leave floors as [] (floor is then not asked, Excel shows "-").
  // Order here = order in the app and in the Excel report.
  buildings: [
    { name: "ABS Plant",         floors: [] },
    { name: "Building 05",       floors: ["Ground Floor", "1st Floor", "B5 Assembly Floor"] },
    { name: "Building 15",       floors: ["Assembly Floor", "Ground Floor IMM", "WIP Store"] },
    { name: "Building 17 (IMM)", floors: [] },
    { name: "Metal Shed",        floors: [] },
    { name: "Tool Room",         floors: [] }
  ]
};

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

  // PLACEHOLDER LIST: replace with the real buildings and floors.
  // Order here = order in the Excel report.
  buildings: [
    { name: "Building-1", floors: ["Ground Floor", "1st Floor", "2nd Floor", "3rd Floor", "Roof"] },
    { name: "Building-2", floors: ["Ground Floor", "1st Floor", "2nd Floor", "Roof"] },
    { name: "Building-3", floors: ["Ground Floor", "1st Floor", "Roof"] },
    { name: "Warehouse",  floors: ["Ground Floor", "Mezzanine"] },
    { name: "Outside Area", floors: ["Main Gate", "Yard", "Canteen", "Washroom Block"] }
  ]
};

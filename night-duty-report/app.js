/* Night Duty Report - all processing runs on the phone. No server. */
(function () {
  "use strict";
  const CFG = window.APP_CONFIG;
  const $ = (id) => document.getElementById(id);

  // ---------------- Storage (IndexedDB, autosave) ----------------
  const DB_NAME = "night-duty-report", STORE = "kv", KEY = "draft";
  function idb() {
    return new Promise((res, rej) => {
      const r = indexedDB.open(DB_NAME, 1);
      r.onupgradeneeded = () => r.result.createObjectStore(STORE);
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
  }
  async function dbGet(k) {
    const db = await idb();
    return new Promise((res, rej) => {
      const q = db.transaction(STORE).objectStore(STORE).get(k);
      q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error);
    });
  }
  async function dbPut(k, v) {
    const db = await idb();
    return new Promise((res, rej) => {
      const tx = db.transaction(STORE, "readwrite");
      tx.objectStore(STORE).put(v, k);
      tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error);
    });
  }

  // ---------------- State ----------------
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  function todayISO() {
    const d = new Date();
    if (d.getHours() < 8) d.setDate(d.getDate() - 1); // after midnight still counts as the night it started
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }
  function blankReport() {
    return { officer: "", date: todayISO(), team: "", findings: [] };
  }
  let state = blankReport();

  let saveTimer = null;
  // Text typing is debounced; structural changes (add/edit/delete) save immediately.
  function save(immediate) {
    clearTimeout(saveTimer);
    $("saveStatus").textContent = "Saving...";
    saveTimer = setTimeout(async () => {
      try {
        await dbPut(KEY, state);
        localStorage.setItem("ndr-officer", state.officer); // remember name for next report
        $("saveStatus").textContent = "Auto-saved " + new Date().toLocaleTimeString();
      } catch (e) {
        $("saveStatus").textContent = "Save failed: " + e.message;
      }
    }, immediate ? 0 : 300);
  }

  // ---------------- UI helpers ----------------
  function toast(msg, ms = 2500) {
    const t = $("toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), ms);
  }
  const busy = (on, msg) => { $("busy").textContent = msg || "Working..."; $("busy").classList.toggle("hidden", !on); };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const bIndex = (name) => { const i = CFG.buildings.findIndex((b) => b.name === name); return i < 0 ? 999 : i; };
  function fIndex(bName, floor) {
    const b = CFG.buildings.find((x) => x.name === bName);
    const i = b ? b.floors.indexOf(floor) : -1; return i < 0 ? 999 : i;
  }
  function sortedFindings() {
    return state.findings
      .map((f, i) => ({ f, i }))
      .sort((a, b) => bIndex(a.f.building) - bIndex(b.f.building) ||
        fIndex(a.f.building, a.f.floor) - fIndex(b.f.building, b.f.floor) || a.i - b.i)
      .map((x) => x.f);
  }

  // ---------------- Render list ----------------
  function render() {
    const list = $("findingList");
    if (!state.findings.length) {
      list.innerHTML = '<div class="empty">No findings yet.<br>Tap <b>+ Add Finding</b> to start.</div>';
      return;
    }
    let html = "", last = null;
    for (const f of sortedFindings()) {
      if (f.building !== last) { html += `<div class="group-title">${esc(f.building)}</div>`; last = f.building; }
      html += `<div class="card finding" style="margin-bottom:8px">
        <div class="body">
          <div class="floor">${esc(f.floor)}</div>
          <div class="text">${esc(f.text)}</div>
          <div class="thumbs">${f.photos.map((p) => `<div class="t"><img src="${p.data}" alt=""></div>`).join("")}</div>
        </div>
        <div class="actions">
          <button class="btn-secondary" data-edit="${f.id}">Edit</button>
          <button class="btn-ghost" data-del="${f.id}">Delete</button>
        </div></div>`;
    }
    list.innerHTML = html;
  }
  $("findingList").addEventListener("click", (e) => {
    const ed = e.target.closest("[data-edit]"), del = e.target.closest("[data-del]");
    if (ed) openDialog(ed.dataset.edit);
    if (del && confirm("Delete this finding?")) {
      state.findings = state.findings.filter((f) => f.id !== del.dataset.del);
      render(); save(true);
    }
  });

  // ---------------- Header fields ----------------
  for (const k of ["officer", "date", "team"]) {
    $(k).addEventListener("input", () => { state[k] = $(k).value; save(); });
  }
  function fillHeader() { $("officer").value = state.officer; $("date").value = state.date; $("team").value = state.team; }

  // ---------------- Finding dialog ----------------
  let editing = null; // working copy
  function fillBuildings(sel) {
    $("fBuilding").innerHTML = '<option value="">Select building</option>' +
      CFG.buildings.map((b) => `<option ${b.name === sel ? "selected" : ""}>${esc(b.name)}</option>`).join("");
  }
  function fillFloors(bName, sel) {
    const b = CFG.buildings.find((x) => x.name === bName);
    const none = b && !b.floors.length;
    $("fFloor").disabled = none;
    $("fFloor").innerHTML = none ? '<option value="">No floor (not required)</option>' :
      '<option value="">Select floor / area</option>' +
      (b ? b.floors.map((f) => `<option ${f === sel ? "selected" : ""}>${esc(f)}</option>`).join("") : "");
  }
  const hasFloors = (bName) => { const b = CFG.buildings.find((x) => x.name === bName); return !!(b && b.floors.length); };
  function renderThumbs() {
    $("fThumbs").innerHTML = editing.photos.map((p, i) =>
      `<div class="t"><img src="${p.data}" alt=""><button type="button" class="x" data-rm="${i}">×</button></div>`).join("");
  }
  $("fThumbs").addEventListener("click", (e) => {
    const b = e.target.closest("[data-rm]"); if (!b) return;
    editing.photos.splice(+b.dataset.rm, 1); renderThumbs();
  });
  function openDialog(id) {
    const src = id ? state.findings.find((f) => f.id === id) : null;
    const lastB = state.findings.length ? state.findings[state.findings.length - 1].building : "";
    editing = src ? { ...src, photos: [...src.photos] } : { id: null, building: lastB, floor: "", text: "", photos: [] };
    $("fTitle").textContent = src ? "Edit Finding" : "Add Finding";
    fillBuildings(editing.building); fillFloors(editing.building, editing.floor);
    $("fText").value = editing.text; $("fErr").textContent = ""; renderThumbs();
    $("fDialog").showModal();
  }
  $("fBuilding").addEventListener("change", () => fillFloors($("fBuilding").value, ""));
  $("addBtn").addEventListener("click", () => openDialog(null));
  $("fCancel").addEventListener("click", () => $("fDialog").close());
  $("camBtn").addEventListener("click", () => $("camInput").click());
  $("galBtn").addEventListener("click", () => $("galInput").click());
  for (const inp of ["camInput", "galInput"]) {
    $(inp).addEventListener("change", async (e) => {
      const files = [...e.target.files]; e.target.value = "";
      if (!files.length) return;
      busy(true, "Processing photos...");
      try {
        for (const file of files) editing.photos.push(await compress(file));
      } catch (err) { $("fErr").textContent = "Could not read a photo: " + err.message; }
      busy(false); renderThumbs();
    });
  }
  $("fForm").addEventListener("submit", (e) => {
    e.preventDefault();
    editing.building = $("fBuilding").value; editing.floor = $("fFloor").value; editing.text = $("fText").value.trim();
    if (!editing.building) return ($("fErr").textContent = "Select a building.");
    if (!editing.floor && hasFloors(editing.building)) return ($("fErr").textContent = "Select a floor / area.");
    if (!editing.text) return ($("fErr").textContent = "Write the finding.");
    if (!editing.photos.length && !confirm("No photo added. Save without photo?")) return;
    if (editing.id) {
      const i = state.findings.findIndex((f) => f.id === editing.id); state.findings[i] = editing;
    } else { editing.id = uid(); state.findings.push(editing); }
    $("fDialog").close(); render(); save(true); toast("Finding saved");
  });

  // ---------------- Photo compression ----------------
  function loadImg(file) {
    return new Promise((res, rej) => {
      const url = URL.createObjectURL(file), img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); res(img); };
      img.onerror = () => { URL.revokeObjectURL(url); rej(new Error(file.name || "image")); };
      img.src = url;
    });
  }
  async function compress(file) {
    const img = await loadImg(file); // browsers apply EXIF rotation automatically
    const s = Math.min(1, CFG.photoMaxSide / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.round(img.naturalWidth * s), h = Math.round(img.naturalHeight * s);
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const ctx = c.getContext("2d"); ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, w, h); ctx.drawImage(img, 0, 0, w, h);
    return { data: c.toDataURL("image/jpeg", CFG.photoQuality), w, h };
  }

  // ---------------- Excel generation ----------------
  const colPx = (w) => Math.floor(w * 7 + 5);   // Excel column width (chars) -> px (Calibri 11)
  const PT2PX = 4 / 3;

  function validate() {
    if (!state.officer.trim()) return "Enter Duty Officer name.";
    if (!state.date) return "Select duty date.";
    if (!state.findings.length) return "Add at least one finding.";
    return null;
  }
  function fmtDate(iso) {
    const [y, m, d] = iso.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  }

  async function buildWorkbook() {
    const per = Math.max(1, CFG.photosPerRow | 0);
    const wb = new ExcelJS.Workbook();
    wb.creator = state.officer; wb.created = new Date();
    const ws = wb.addWorksheet("Report", {
      pageSetup: { paperSize: 9, orientation: "portrait", fitToPage: true, fitToWidth: 1, fitToHeight: 0,
        horizontalCentered: true, margins: { left: 0.3, right: 0.3, top: 0.4, bottom: 0.4, header: 0.2, footer: 0.2 } },
      views: [{ showGridLines: false }]
    });

    // Columns: SL | Building | Floor/Area | Finding | Photo x per
    const photoW = per >= 3 ? 16 : 22;
    const cols = [{ w: 5 }, { w: 13 }, { w: 12 }, { w: 30 }];
    for (let i = 0; i < per; i++) cols.push({ w: photoW });
    ws.columns = cols.map((c) => ({ width: c.w }));
    const lastCol = cols.length;
    const L = (n) => ws.getColumn(n).letter;
    const thin = { style: "thin", color: { argb: "FF9AA5B1" } };
    const box = { top: thin, left: thin, bottom: thin, right: thin };
    const navy = "FF1F4E79";

    let r = 1;
    if (CFG.companyName) {
      ws.mergeCells(r, 1, r, lastCol);
      Object.assign(ws.getCell(r, 1), { value: CFG.companyName,
        font: { bold: true, size: 12 }, alignment: { horizontal: "center" } });
      r++;
    }
    ws.mergeCells(r, 1, r, lastCol);
    Object.assign(ws.getCell(r, 1), { value: CFG.reportTitle,
      font: { bold: true, size: 14, color: { argb: "FFFFFFFF" } },
      fill: { type: "pattern", pattern: "solid", fgColor: { argb: navy } },
      alignment: { horizontal: "center", vertical: "middle" } });
    ws.getRow(r).height = 24; r++;

    const sorted = sortedFindings();
    const nBuildings = new Set(sorted.map((f) => f.building)).size;
    const nPhotos = sorted.reduce((s, f) => s + f.photos.length, 0);
    const info = [
      ["Duty Officer:", state.officer.trim(), "Date:", fmtDate(state.date)],
      ["Accompanied By:", state.team.trim() || "-", "Summary:",
        `${sorted.length} findings, ${nBuildings} buildings`]
    ];
    const split = 4; // label/value pairs: A:B label, C:D value, E label, F.. value
    for (const [l1, v1, l2, v2] of info) {
      ws.mergeCells(r, 1, r, 2); ws.mergeCells(r, 3, r, split);
      ws.getCell(r, 1).value = l1; ws.getCell(r, 3).value = v1;
      ws.getCell(r, split + 1).value = l2;
      if (lastCol > split + 2) ws.mergeCells(r, split + 2, r, lastCol);
      ws.getCell(r, Math.min(split + 2, lastCol)).value = v2;
      for (let c = 1; c <= lastCol; c++) {
        const cell = ws.getCell(r, c); cell.border = box;
        cell.alignment = { vertical: "middle", wrapText: true };
      }
      ws.getCell(r, 1).font = { bold: true }; ws.getCell(r, split + 1).font = { bold: true };
      ws.getRow(r).height = 20; r++;
    }
    r++; // spacer

    // Table header
    const headRow = r;
    const heads = ["SL", "Building", "Floor / Area", "Finding"];
    heads.forEach((h, i) => (ws.getCell(r, i + 1).value = h));
    ws.mergeCells(r, 5, r, lastCol); ws.getCell(r, 5).value = "Photos";
    for (let c = 1; c <= lastCol; c++) {
      Object.assign(ws.getCell(r, c), { border: box, font: { bold: true, color: { argb: "FFFFFFFF" } },
        fill: { type: "pattern", pattern: "solid", fgColor: { argb: "FF2E75B6" } },
        alignment: { horizontal: "center", vertical: "middle" } });
    }
    ws.getRow(r).height = 20; r++;
    ws.pageSetup.printTitlesRow = `${headRow}:${headRow}`;

    // Rows
    const ROW_PT = 82, rowPx = ROW_PT * PT2PX, pad = 4;
    const boxW = colPx(photoW) - pad * 2, boxH = rowPx - pad * 2;
    // Building cell merged over all its findings; Floor cell merged over all findings on the same floor.
    let sl = 0, bStart = null, bName = null, shade = false, flStart = null, flKey = null;
    const closeBuilding = (endRow) => {
      if (bStart !== null && endRow > bStart) ws.mergeCells(bStart, 2, endRow, 2);
    };
    const closeFloor = (endRow) => {
      if (flStart !== null && endRow > flStart) ws.mergeCells(flStart, 3, endRow, 3);
    };
    for (const f of sorted) {
      sl++;
      const nRows = Math.max(1, Math.ceil(f.photos.length / per));
      const r0 = r, r1 = r + nRows - 1;
      const key = f.building + "|" + (f.floor || "");
      if (key !== flKey) {
        closeFloor(r0 - 1); flStart = r0; flKey = key;
        ws.getCell(r0, 3).value = f.floor || "-";
        ws.getCell(r0, 3).alignment = { horizontal: "center", vertical: "middle", wrapText: true };
      }
      if (f.building !== bName) { closeBuilding(r0 - 1); bStart = r0; bName = f.building; shade = !shade; }
      for (let rr = r0; rr <= r1; rr++) {
        ws.getRow(rr).height = f.photos.length ? ROW_PT : 32;
        for (let c = 1; c <= lastCol; c++) {
          const cell = ws.getCell(rr, c); cell.border = box;
          if (c <= 3 && shade) cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF2F6FB" } };
        }
      }
      ws.getCell(r0, 1).value = sl;
      ws.getCell(r0, 2).value = f.building;
      ws.getCell(r0, 4).value = f.text;
      if (nRows > 1) { ws.mergeCells(r0, 1, r1, 1); ws.mergeCells(r0, 4, r1, 4); }
      ws.getCell(r0, 1).alignment = { horizontal: "center", vertical: "middle" };
      ws.getCell(r0, 2).alignment = { horizontal: "center", vertical: "middle", wrapText: true };
      ws.getCell(r0, 2).font = { bold: true, color: { argb: navy } };
      ws.getCell(r0, 4).alignment = { vertical: "middle", wrapText: true };

      f.photos.forEach((p, i) => {
        const rr = r0 + Math.floor(i / per), cc = 5 + (i % per); // 1-based
        const s = Math.min(boxW / p.w, boxH / p.h);
        const w = p.w * s, h = p.h * s;
        const id = wb.addImage({ base64: p.data, extension: "jpeg" });
        // 0-based anchor with fractional offset to centre the photo inside its cell
        ws.addImage(id, {
          tl: { col: cc - 1 + (colPx(photoW) - w) / 2 / colPx(photoW), row: rr - 1 + (rowPx - h) / 2 / rowPx },
          ext: { width: w, height: h }, editAs: "oneCell"
        });
      });
      r = r1 + 1;
    }
    closeFloor(r - 1); closeBuilding(r - 1);

    r++;
    ws.mergeCells(r, 1, r, lastCol);
    Object.assign(ws.getCell(r, 1), {
      value: `Generated ${new Date().toLocaleString("en-GB")} · Responsible department = building owner`,
      font: { italic: true, size: 9, color: { argb: "FF667085" } } });

    const buf = await wb.xlsx.writeBuffer();
    const safe = state.officer.trim().replace(/[^\w\- ]+/g, "").replace(/\s+/g, "_").slice(0, 30) || "Officer";
    const name = `Night_Duty_Report_${state.date}_${safe}.xlsx`;
    return new File([buf], name, { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  }

  async function makeFile() {
    const err = validate();
    if (err) { toast(err, 3000); return null; }
    busy(true, "Generating Excel...");
    try { return await buildWorkbook(); }
    catch (e) { alert("Excel generation failed: " + e.message); return null; }
    finally { busy(false); }
  }
  function download(file) {
    const a = document.createElement("a"); a.href = URL.createObjectURL(file); a.download = file.name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  }
  $("dlBtn").addEventListener("click", async () => {
    const file = await makeFile(); if (!file) return;
    download(file); toast(`Saved: ${file.name}`);
  });
  // Web apps cannot open WhatsApp or Gmail directly with an attachment, so both buttons open the
  // phone's share menu with the Excel attached; the user taps WhatsApp or the mail app there.
  async function shareFile(via) {
    const file = await makeFile(); if (!file) return;
    const subject = `Night Duty Report - ${fmtDate(state.date)} - ${state.officer.trim()}`;
    const body = `${subject}\n${state.findings.length} findings. Excel report attached.`;
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      toast(via === "mail" ? "Select Gmail / Outlook / Mail" : "Select WhatsApp", 3000);
      try {
        await navigator.share({ files: [file], title: subject, text: via === "mail" ? body : subject });
        return;
      } catch (e) { if (e.name === "AbortError") return; }
    }
    download(file);
    if (via === "mail") {
      location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      toast("File downloaded. Attach it to the email.", 5000);
    } else toast("File downloaded. Attach it in WhatsApp.", 5000);
  }
  $("waBtn").addEventListener("click", () => shareFile("wa"));
  $("mailBtn").addEventListener("click", () => shareFile("mail"));

  $("newBtn").addEventListener("click", () => {
    if (!confirm("Clear this report and start a new one? Make sure it has been sent.")) return;
    state = blankReport(); state.officer = localStorage.getItem("ndr-officer") || "";
    fillHeader(); render(); save(true);
  });

  // ---------------- Creator credit (hidden, keyword) ----------------
  const CR = CFG.credit || {};
  const creditHtml = () => (CR.lines || []).map((l) => `<div>${esc(l)}</div>`).join("");
  if (CR.showFooter && CR.lines && CR.lines.length > 1) {
    $("creditFoot").textContent = `${CR.lines[0]} ${CR.lines[1]}`; $("creditFoot").classList.remove("hidden");
  }
  let taps = 0, tapT = null;
  $("hdr").addEventListener("click", () => {
    taps++; clearTimeout(tapT); tapT = setTimeout(() => (taps = 0), 2500);
    if (taps < 5) return;
    taps = 0;
    $("aboutKey").value = ""; $("aboutErr").textContent = "";
    $("aboutAsk").classList.remove("hidden"); $("aboutCredit").classList.add("hidden"); $("aboutOk").classList.remove("hidden");
    $("aboutDialog").showModal(); $("aboutKey").focus();
  });
  function checkKey() {
    const ok = CR.keyword && $("aboutKey").value.trim().toLowerCase() === String(CR.keyword).trim().toLowerCase();
    if (!ok) { $("aboutErr").textContent = "Wrong keyword."; return; }
    $("aboutCredit").innerHTML = creditHtml();
    $("aboutAsk").classList.add("hidden"); $("aboutOk").classList.add("hidden"); $("aboutCredit").classList.remove("hidden");
  }
  $("aboutOk").addEventListener("click", checkKey);
  $("aboutKey").addEventListener("keydown", (e) => { if (e.key === "Enter") checkKey(); });
  $("aboutClose").addEventListener("click", () => $("aboutDialog").close());

  // ---------------- Boot ----------------
  (async () => {
    try {
      const d = await dbGet(KEY);
      if (d && d.findings) state = d;
      else state.officer = localStorage.getItem("ndr-officer") || "";
    } catch (e) { toast("Storage unavailable: data will not be auto-saved."); }
    fillHeader(); render();
  })();

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }

  // test hook (used only by automated tests)
  window.__ndr = { get state() { return state; }, set state(v) { state = v; fillHeader(); render(); }, buildWorkbook };
})();

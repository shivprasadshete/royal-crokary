// Google Sheet > Extensions > Apps Script mein paste karein
function doPost(e) {
  const req = JSON.parse(e.postData.contents);
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName("Orders") || ss.insertSheet("Orders");
  if (sh.getLastRow() === 0) sh.appendRow(["Bill No", "Date", "Customer", "Mobile", "Items", "Total"]);

  if (req.action === "add") {
    const o = req.order;
    if (!o || !/^[6-9]\d{9}$/.test(o.mobile) || !o.items || !o.items.length) return reply({ ok: false });
    const lines = o.items.map(i => i.name + " | " + i.qty + " x " + i.price + " = " + (i.qty * i.price)).join("\n");
    const total = o.items.reduce((t, i) => t + i.qty * i.price, 0);
    const lock = LockService.getScriptLock();
    lock.waitLock(20000);
    sh.appendRow([safe(o.id), safe(o.date), safe(o.name), o.mobile, safe(lines), total]);
    SpreadsheetApp.flush();
    lock.releaseLock();
    return reply({ ok: true });
  }

  if (req.action === "list") {
    const pin = PropertiesService.getScriptProperties().getProperty("PIN");
    if (!pin || req.pin !== pin) { Utilities.sleep(2000); return reply({ ok: false, error: "Galat PIN" }); }
    const rows = sh.getDataRange().getDisplayValues().slice(1);
    return reply({ ok: true, orders: rows.map(r => ({ id: r[0], date: r[1], name: r[2], mobile: r[3], items: r[4], total: Number(String(r[5]).replace(/,/g, "")) })) });
  }
  return reply({ ok: false });
}
// Sheet mein formula injection rokne ke liye
function safe(v) { v = String(v).slice(0, 5000); return /^[=+\-@]/.test(v) ? "'" + v : v; }
function reply(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

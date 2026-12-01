// Sunup waitlist: paste into Extensions → Apps Script on your "Sunup waitlist" Google Sheet,
// then Deploy → New deployment → Web app (Execute as: Me, Who has access: Anyone).

function doPost(e) {
  var p = (e && e.parameter) || {};
  var email = String(p.email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return ContentService.createTextOutput('invalid');
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    var existing = sheet.getLastRow() > 1
      ? sheet.getRange(2, 2, sheet.getLastRow() - 1, 1).getValues().map(function (r) { return String(r[0]).toLowerCase(); })
      : [];
    if (existing.indexOf(email) === -1) {
      sheet.appendRow([
        new Date(),
        email,
        String(p.role || '').slice(0, 80),
        String(p.plan || '').slice(0, 40),
        String(p.source || '').slice(0, 200)
      ]);
    }
  } finally {
    lock.releaseLock();
  }
  return ContentService.createTextOutput('ok');
}

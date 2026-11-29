// Deploy: Extensions → Apps Script; paste this file and set RESULTS_KEY.
// Deploy → New deployment → Web app; Execute as: Me; Who has access: Anyone.
// Copy the deployment URL into settings.json.
const RESULTS_KEY = 'CHANGE_ME_TO_A_LONG_RANDOM_KEY';
function doPost(e) {
  const payload = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName('responses');
  if (!sheet) { sheet = ss.insertSheet('responses'); sheet.appendRow(['received_at', 'p', 'arm', 'test', 'build', 'payload']); }
  sheet.appendRow([new Date(), payload.p || '', payload.arm || '', !!payload.test, payload.build || '', JSON.stringify(payload)]);
  return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
}
function doGet(e) {
  if (!e || !e.parameter || e.parameter.key !== RESULTS_KEY) return ContentService.createTextOutput(JSON.stringify({ error: 'Unauthorized' })).setMimeType(ContentService.MimeType.JSON);
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('responses');
  if (!sheet || sheet.getLastRow() < 2) return ContentService.createTextOutput(JSON.stringify({ rows: [] })).setMimeType(ContentService.MimeType.JSON);
  const includeTest = e.parameter.includeTest === '1';
  const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 6).getValues().map(row => { try { return JSON.parse(row[5]); } catch (_) { return null; } }).filter(row => row && (includeTest || !row.test));
  return ContentService.createTextOutput(JSON.stringify({ rows })).setMimeType(ContentService.MimeType.JSON);
}

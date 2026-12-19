const SPREADSHEET_ID = ""; // Optional if script is opened from inside the Google Sheet
const SHEET_NAME = "Sheet1";
const HEADERS = [
  "Timestamp",
  "Student Name",
  "Email",
  "Phone Number",
  "Date of Birth",
  "Gender",
  "Course",
  "Address"
];

function doGet() {
  return jsonResponse({
    success: true,
    message: "Student Registration API is ready."
  });
}

function doPost(e) {
  let lock;
  try {
    const params = e && e.parameter;
    if (!params) {
      throw new Error("No form data received.");
    }

    const rowData = [
      new Date(),
      req(params.name, "Student Name"),
      req(params.email, "Email"),
      req(params.phone, "Phone Number"),
      req(params.dob, "Date of Birth"),
      req(params.gender, "Gender"),
      req(params.course, "Course"),
      req(params.address, "Address")
    ];

    lock = LockService.getScriptLock();
    lock.waitLock(10000);

    const ss = SPREADSHEET_ID
      ? SpreadsheetApp.openById(SPREADSHEET_ID)
      : SpreadsheetApp.getActiveSpreadsheet();

    if (!ss) {
      throw new Error("Could not open spreadsheet. Set SPREADSHEET_ID in Code.gs.");
    }

    let sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME);
    }

    if (sheet.getLastRow() === 0) {
      sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    }

    sheet.appendRow(rowData);
    return jsonResponse({ success: true, message: "Registration saved." });
  } catch (err) {
    return jsonResponse({
      success: false,
      message: err && err.message ? err.message : String(err)
    });
  } finally {
    if (lock && lock.hasLock()) {
      lock.releaseLock();
    }
  }
}

function req(val, label) {
  const s = String(val || "").trim();
  if (!s) throw new Error(label + " is required.");
  return s;
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
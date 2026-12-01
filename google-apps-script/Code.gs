/**
 * HNIVC RSVP endpoint for a public GitHub Pages invitation.
 * Set Script Property SPREADSHEET_ID before deploying this web app.
 * This endpoint writes responses only; it never returns the guest list.
 */

const SHEET_NAME = "RSVP";
const HEADERS = ["Thời gian gửi", "Họ và tên", "Trạng thái", "Lời chúc / ghi chú", "Mã yêu cầu"];
const MAX_NOTE_LENGTH = 500;
const MAX_REQUESTS_PER_VISITOR = 5;
const RATE_WINDOW_SECONDS = 600;

function doGet() {
  const ready = Boolean(PropertiesService.getScriptProperties().getProperty("SPREADSHEET_ID"));
  return jsonResponse({
    ok: ready,
    service: "HNIVC RSVP",
    message: ready ? "Endpoint sẵn sàng nhận xác nhận." : "Chưa cấu hình SPREADSHEET_ID."
  });
}

function doPost(event) {
  let payload;
  try {
    payload = JSON.parse(event && event.postData && event.postData.contents || "{}");
  } catch (error) {
    return jsonResponse({ ok: false, saved: false, message: "Dữ liệu gửi lên không hợp lệ." });
  }

  const rawFullName = typeof payload.fullName === "string" ? payload.fullName : "";
  const rawNote = payload.note === undefined || payload.note === null
    ? ""
    : typeof payload.note === "string" ? payload.note : null;
  if (rawNote === null) {
    return jsonResponse({ ok: false, saved: false, message: "Ghi chú chưa đúng định dạng." });
  }
  if (rawFullName.length > 100) {
    return jsonResponse({ ok: false, saved: false, message: "Họ và tên tối đa 100 ký tự." });
  }
  if (rawNote.length > MAX_NOTE_LENGTH) {
    return jsonResponse({ ok: false, saved: false, message: "Ghi chú tối đa 500 ký tự." });
  }

  const fullName = normalizeText(rawFullName);
  const attendance = String(payload.attendance || "");
  const note = normalizeText(rawNote);
  const requestId = String(payload.requestId || "").trim();
  const clientId = String(payload.clientId || "").trim();

  if (String(payload.honeypot || "").trim()) {
    return jsonResponse({ ok: false, saved: false, message: "Không thể xử lý phản hồi này." });
  }
  if (fullName.length < 2 || fullName.length > 100) {
    return jsonResponse({ ok: false, saved: false, message: "Họ và tên cần có từ 2 đến 100 ký tự." });
  }
  if (attendance !== "yes" && attendance !== "no") {
    return jsonResponse({ ok: false, saved: false, message: "Vui lòng chọn trạng thái tham dự." });
  }
  if (!/^[A-Za-z0-9_-]{8,100}$/.test(requestId)) {
    return jsonResponse({ ok: false, saved: false, message: "Mã gửi chưa hợp lệ. Vui lòng tải lại trang." });
  }
  if (!/^[A-Za-z0-9_-]{8,100}$/.test(clientId)) {
    return jsonResponse({ ok: false, saved: false, message: "Không xác thực được thiết bị gửi." });
  }

  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const spreadsheetId = PropertiesService.getScriptProperties().getProperty("SPREADSHEET_ID");
    if (!spreadsheetId) {
      return jsonResponse({ ok: false, saved: false, message: "Ban tổ chức chưa kết nối bảng phản hồi." });
    }

    const spreadsheet = SpreadsheetApp.openById(spreadsheetId);
    const sheet = spreadsheet.getSheetByName(SHEET_NAME) || spreadsheet.insertSheet(SHEET_NAME);
    ensureHeader(sheet);

    const lastRow = sheet.getLastRow();
    if (lastRow > 1) {
      const match = sheet.getRange(2, 5, lastRow - 1, 1)
        .createTextFinder(requestId)
        .matchEntireCell(true)
        .findNext();
      if (match) {
        return jsonResponse({ ok: true, saved: true, duplicate: true });
      }
    }

    const cache = CacheService.getScriptCache();
    const rateKey = "rate:" + clientId;
    const requestCount = Number(cache.get(rateKey) || "0");
    if (requestCount >= MAX_REQUESTS_PER_VISITOR) {
      return jsonResponse({ ok: false, saved: false, message: "Bạn đã gửi nhiều phản hồi gần đây. Vui lòng thử lại sau." });
    }

    const row = sheet.getLastRow() + 1;
    sheet.getRange(row, 1, 1, HEADERS.length).setValues([[
      new Date(),
      safeCell(fullName),
      attendance === "yes" ? "Sẽ tham dự" : "Không thể tham dự",
      safeCell(note),
      requestId
    ]]);
    SpreadsheetApp.flush();

    const savedRequestId = String(sheet.getRange(row, 5).getDisplayValue());
    if (savedRequestId !== requestId) {
      return jsonResponse({ ok: false, saved: false, message: "Chưa xác nhận được dữ liệu đã lưu. Vui lòng liên hệ Ban tổ chức." });
    }
    cache.put(rateKey, String(requestCount + 1), RATE_WINDOW_SECONDS);
    return jsonResponse({ ok: true, saved: true, duplicate: false });
  } catch (error) {
    console.error("RSVP save failed: " + String(error && error.message || error));
    return jsonResponse({ ok: false, saved: false, message: "Không lưu được phản hồi lúc này. Vui lòng thử lại sau." });
  } finally {
    try {
      lock.releaseLock();
    } catch (ignored) {
      // The lock may not have been acquired if waitLock timed out.
    }
  }
}

function ensureHeader(sheet) {
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
  }
}

function normalizeText(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

function safeCell(value) {
  const text = String(value || "");
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}


// Thin, generic wrappers around SpreadsheetApp/FormApp.
// Kept deliberately small to reduce the untested Apps Script surface area.

export function formatSheetDate(value: unknown): string {
  if (value instanceof Date) {
    return Utilities.formatDate(
      value,
      Session.getScriptTimeZone(),
      "yyyy-MM-dd",
    );
  }
  return String(value);
}

export function getHeaders(
  sheet: GoogleAppsScript.Spreadsheet.Sheet,
): string[] {
  const lastCol = sheet.getLastColumn();
  if (lastCol === 0) return [];

  return sheet
    .getRange(1, 1, 1, lastCol)
    .getValues()[0]
    .map((h) => String(h).trim());
}

export function readRowsAsObjects<T>(
  sheet: GoogleAppsScript.Spreadsheet.Sheet,
): T[] {
  const range = sheet.getDataRange().getValues();
  if (range.length < 2) return [];

  const headers = range[0].map((h) => String(h).trim());

  return range
    .slice(1)
    .filter((row) => row.some((cell) => cell !== "" && cell !== null))
    .map((row) => {
      const obj: Record<string, unknown> = {};

      headers.forEach((h, i) => {
        obj[h] = row[i];
      });

      return obj as T;
    });
}

export function appendObjectRow(
  sheet: GoogleAppsScript.Spreadsheet.Sheet,
  headers: string[],
  obj: Record<string, unknown>,
): void {
  sheet.appendRow(headers.map((h) => obj[h] ?? ""));
}

export function getOrCreateSheet(
  spreadsheet: GoogleAppsScript.Spreadsheet.Spreadsheet,
  name: string,
  headers: string[],
): GoogleAppsScript.Spreadsheet.Sheet {
  let sheet = spreadsheet.getSheetByName(name);

  if (!sheet) {
    sheet = spreadsheet.insertSheet(name);
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.setFrozenRows(1);
  }

  return sheet;
}

/**
 * Appends missing headers without changing existing columns or data.
 */
export function ensureHeaders(
  sheet: GoogleAppsScript.Spreadsheet.Sheet,
  headers: string[],
): void {
  const existing = getHeaders(sheet);
  const missing = headers.filter((h) => !existing.includes(h));

  if (missing.length === 0) return;

  const startCol = sheet.getLastColumn() + 1;

  sheet
    .getRange(1, startCol, 1, missing.length)
    .setValues([missing]);
}

/**
 * Finds a row where matchColumn equals matchValue
 * and updates only the specified fields.
 */
export function updateMatchingRow(
  sheet: GoogleAppsScript.Spreadsheet.Sheet,
  matchColumn: string,
  matchValue: string,
  updates: Record<string, unknown>,
): boolean {
  const headers = getHeaders(sheet);
  const matchCol = headers.indexOf(matchColumn);

  if (matchCol === -1) return false;

  const values = sheet.getDataRange().getValues();

  for (let r = 1; r < values.length; r++) {
    if (String(values[r][matchCol]) === matchValue) {
      Object.entries(updates).forEach(([key, value]) => {
        const col = headers.indexOf(key);

        if (col !== -1) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          sheet.getRange(r + 1, col + 1).setValue(value as any);
        }
      });

      return true;
    }
  }

  return false;
}

/**
 * Deletes matching rows from bottom to top.
 */
export function deleteMatchingRows(
  sheet: GoogleAppsScript.Spreadsheet.Sheet,
  matchColumn: string,
  matchValue: string,
): number {
  const headers = getHeaders(sheet);
  const matchCol = headers.indexOf(matchColumn);

  if (matchCol === -1) return 0;

  const values = sheet.getDataRange().getValues();
  let deleted = 0;

  for (let r = values.length - 1; r >= 1; r--) {
    if (String(values[r][matchCol]) === matchValue) {
      sheet.deleteRow(r + 1);
      deleted++;
    }
  }

  return deleted;
}

export function applyListValidation(
  sheet: GoogleAppsScript.Spreadsheet.Sheet,
  headerName: string,
  values: string[],
): void {
  const headers = getHeaders(sheet);
  const col = headers.indexOf(headerName) + 1;

  if (col === 0) return;

  const rule = SpreadsheetApp.newDataValidation()
    .requireValueInList(values, true)
    .setAllowInvalid(false)
    .build();

  sheet.getRange(2, col, 999, 1).setDataValidation(rule);
}

/**
 * Ensures all three ingestion tracking columns exist.
 * Existing columns and data are preserved.
 */
export function ensureStatusColumns(
  sheet: GoogleAppsScript.Spreadsheet.Sheet,
): void {
  ensureHeaders(sheet, [
    "_status",
    "_flagReason",
    "_processedAt",
  ]);
}

/**
 * Returns the ID of the form linked to a sheet.
 * Returns undefined if the association cannot be verified.
 */
function getLinkedFormId(
  sheet: GoogleAppsScript.Spreadsheet.Sheet,
): string | undefined {
  const url = sheet.getFormUrl();

  if (!url) return undefined;

  try {
    return FormApp.openByUrl(url).getId();
  } catch {
    return undefined;
  }
}

/**
 * Links a form to a spreadsheet without deleting existing sheets
 * or unlinking other forms.
 *
 * If an existing sheet has the desired name, it is preserved
 * under an archive name before the new response sheet is renamed.
 */
export function linkFormResponses(
  form: GoogleAppsScript.Forms.Form,
  spreadsheet: GoogleAppsScript.Spreadsheet.Spreadsheet,
  desiredSheetName: string,
): GoogleAppsScript.Spreadsheet.Sheet {
  const formId = form.getId();

  // Remember all existing sheet IDs before linking.
  const existingSheetIds = new Set(
    spreadsheet.getSheets().map((sheet) => sheet.getSheetId()),
  );

  // Assign this form's response destination.
  form.setDestination(
    FormApp.DestinationType.SPREADSHEET,
    spreadsheet.getId(),
  );

  SpreadsheetApp.flush();

  // First search for a newly created response sheet.
  let responseSheet = spreadsheet
    .getSheets()
    .find((sheet) => !existingSheetIds.has(sheet.getSheetId()));

  // If no new sheet appeared, search for one linked to this exact form.
  if (!responseSheet) {
    responseSheet = spreadsheet
      .getSheets()
      .find((sheet) => getLinkedFormId(sheet) === formId);
  }

  if (!responseSheet) {
    throw new Error(
      `Could not find a response sheet for form "${form.getTitle()}".`,
    );
  }

  // Verify that the selected sheet belongs to this form.
  if (getLinkedFormId(responseSheet) !== formId) {
    throw new Error(
      `Response sheet verification failed for form "${form.getTitle()}".`,
    );
  }

  // Preserve any existing sheet with the requested name.
  const conflictingSheet = spreadsheet.getSheetByName(desiredSheetName);

  if (
    conflictingSheet &&
    conflictingSheet.getSheetId() !== responseSheet.getSheetId()
  ) {
    const archiveName =
      `Legacy ${desiredSheetName} ${conflictingSheet.getSheetId()}`;

    conflictingSheet.setName(archiveName);
  }

  responseSheet.setName(desiredSheetName);
  responseSheet.setFrozenRows(1);

  ensureStatusColumns(responseSheet);

  return responseSheet;
}

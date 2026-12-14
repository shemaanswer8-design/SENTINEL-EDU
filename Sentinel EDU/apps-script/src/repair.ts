
/**
 * Safe spreadsheet repair for Sentinel EDU.
 *
 * This repair:
 * - Never deletes spreadsheet sheets.
 * - Never unlinks Google Forms.
 * - Never merges potentially duplicate records.
 * - Only renames a response sheet when its form ownership
 *   and column structure can be verified.
 * - Preserves ambiguous sheets for manual investigation.
 */

import {
  getTemplateAttendanceFormId,
  getTemplateScoresFormId,
  getTemplateSpreadsheetId,
} from "./config";

import { listSchools } from "./registry";

import {
  ensureStatusColumns,
  getHeaders,
} from "./sheetAccess";

import type { SchoolRow } from "./types";

const SCORE_SIGNATURE = [
  "studentId",
  "subject",
  "date",
  "score",
  "maxScore",
];

const ATTENDANCE_SIGNATURE = [
  "studentId",
  "date",
  "attendanceStatus",
];

/**
 * Checks whether a sheet contains all required response headers.
 */
function matchesSignature(
  headers: string[],
  signature: string[],
): boolean {
  return signature.every((header) => headers.includes(header));
}

/**
 * Gets the ID of the form connected to a sheet.
 * Returns undefined when ownership cannot be verified.
 */
function linkedFormId(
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
 * Safely checks and repairs one response sheet.
 *
 * Existing correctly named sheets are verified before migration.
 * Orphaned response sheets are renamed only when exactly one
 * candidate is linked to the expected form.
 */
function repairSheetKind(
  ss: GoogleAppsScript.Spreadsheet.Spreadsheet,
  desiredName: string,
  signature: string[],
  ownFormId: string,
): string {
  // First inspect an already correctly named sheet.
  const existing = ss.getSheetByName(desiredName);

  if (existing) {
    const headers = getHeaders(existing);

    if (!matchesSignature(headers, signature)) {
      return (
        `${desiredName}: CONFLICT — existing sheet has unexpected headers. ` +
        "No changes made."
      );
    }

    const existingFormId = linkedFormId(existing);

    if (!existingFormId) {
      return (
        `${desiredName}: UNVERIFIED — could not verify its linked form. ` +
        "No changes made."
      );
    }

    if (existingFormId !== ownFormId) {
      return (
        `${desiredName}: CONFLICT — sheet is linked to a different form. ` +
        "No changes made."
      );
    }

    ensureStatusColumns(existing);

    return `${desiredName}: OK — headers and form ownership verified.`;
  }

  // Find possible orphaned response sheets.
  const candidates = ss
    .getSheets()
    .filter((sheet) =>
      sheet.getName().startsWith("Form Responses"),
    )
    .filter((sheet) =>
      matchesSignature(getHeaders(sheet), signature),
    );

  if (candidates.length === 0) {
    return (
      `${desiredName}: NOT FOUND — no matching response sheet. ` +
      "No changes made."
    );
  }

  // Only consider sheets linked to this spreadsheet's own form.
  const verifiedCandidates = candidates.filter(
    (sheet) => linkedFormId(sheet) === ownFormId,
  );

  if (verifiedCandidates.length === 0) {
    return (
      `${desiredName}: UNVERIFIED — found ${candidates.length} possible ` +
      "response sheet(s), but none could be verified as belonging to " +
      "the expected form. No changes made."
    );
  }

  if (verifiedCandidates.length > 1) {
    return (
      `${desiredName}: AMBIGUOUS — found ${verifiedCandidates.length} ` +
      "response sheets linked to the expected form. " +
      "Manual review required. No changes made."
    );
  }

  const primary = verifiedCandidates[0];

  // Verify ownership again immediately before modifying the sheet.
  if (linkedFormId(primary) !== ownFormId) {
    return (
      `${desiredName}: VERIFICATION FAILED — form ownership changed. ` +
      "No changes made."
    );
  }

  // Rename only the uniquely verified response sheet.
  primary.setName(desiredName);
  primary.setFrozenRows(1);

  ensureStatusColumns(primary);

  return (
    `${desiredName}: REPAIRED — renamed verified response sheet. ` +
    "No existing sheets or response records were deleted."
  );
}

/**
 * Repairs Scores and Attendance in one spreadsheet.
 */
function repairSpreadsheet(
  spreadsheetId: string,
  scoresFormId: string,
  attendanceFormId: string,
): string[] {
  const ss = SpreadsheetApp.openById(spreadsheetId);

  return [
    repairSheetKind(
      ss,
      "Scores",
      SCORE_SIGNATURE,
      scoresFormId,
    ),

    repairSheetKind(
      ss,
      "Attendance",
      ATTENDANCE_SIGNATURE,
      attendanceFormId,
    ),
  ];
}

/**
 * Checks the shared template and all registered schools.
 *
 * Every spreadsheet is handled independently so one failure
 * does not prevent the remaining schools from being checked.
 */
export function repairAllSchoolSheets(): Record<string, string[]> {
  const result: Record<string, string[]> = {};

  // Repair the shared template.
  try {
    result["__template__"] = repairSpreadsheet(
      getTemplateSpreadsheetId(),
      getTemplateScoresFormId(),
      getTemplateAttendanceFormId(),
    );
  } catch (err) {
    result["__template__"] = [
      `ERROR: ${err instanceof Error ? err.message : String(err)}`,
    ];
  }

  // Repair registered schools independently.
  let schools: SchoolRow[];

  try {
    schools = listSchools() as SchoolRow[];
  } catch (err) {
    result["__registry__"] = [
      `ERROR: Could not read school registry: ${
        err instanceof Error ? err.message : String(err)
      }`,
    ];

    return result;
  }

  for (const school of schools) {
    try {
      result[school.schoolId] = repairSpreadsheet(
        school.spreadsheetId,
        school.scoresFormId,
        school.attendanceFormId,
      );
    } catch (err) {
      result[school.schoolId] = [
        `ERROR: ${err instanceof Error ? err.message : String(err)}`,
      ];
    }
  }

  return result;
}

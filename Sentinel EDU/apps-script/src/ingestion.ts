
import { listSchools } from "./registry";
import {
  ensureStatusColumns,
  formatSheetDate,
  getHeaders,
  readRowsAsObjects,
} from "./sheetAccess";
import {
  attendanceKey,
  scoreKey,
  validateAttendanceEntries,
  validateScoreEntries,
} from "./validation";
import type {
  AttendanceEntry,
  DataIssueRow,
  ScoreEntry,
  Student,
} from "./types";

/**
 * Runs on a single shared time-driven trigger.
 * A script lock prevents overlapping polling executions.
 */
export function pollAndValidateSubmissions(): void {
  const lock = LockService.getScriptLock();

  if (!lock.tryLock(1000)) {
    Logger.log("Submission polling skipped: another execution is running.");
    return;
  }

  try {
    for (const school of listSchools()) {
      if (school.status !== "active") continue;

      try {
        processSchool(school.spreadsheetId);
      } catch (err) {
        Logger.log(
          `pollAndValidateSubmissions failed for ${school.schoolId}: ${err}`,
        );
      }
    }
  } finally {
    lock.releaseLock();
  }
}

function processSchool(spreadsheetId: string): void {
  const ss = SpreadsheetApp.openById(spreadsheetId);
  const studentsSheet = ss.getSheetByName("Students");

  const knownStudentIds = new Set(
    studentsSheet
      ? readRowsAsObjects<Student>(studentsSheet).map((s) =>
          String(s.studentId ?? "").trim(),
        )
      : [],
  );

  processScores(ss, knownStudentIds);
  processAttendance(ss, knownStudentIds);
}

function hasRequiredHeaders(
  sheetName: string,
  headers: string[],
  required: string[],
): boolean {
  const missing = required.filter((header) => !headers.includes(header));

  if (missing.length > 0) {
    Logger.log(
      `${sheetName} sheet skipped. Missing required headers: ${missing.join(", ")}`,
    );
    return false;
  }

  return true;
}

function processScores(
  ss: GoogleAppsScript.Spreadsheet.Spreadsheet,
  knownStudentIds: Set<string>,
): void {
  const sheet = ss.getSheetByName("Scores");
  if (!sheet) return;

  const requiredHeaders = [
    "studentId",
    "subject",
    "date",
    "score",
    "maxScore",
  ];

  let headers = getHeaders(sheet);

  if (
    !hasRequiredHeaders("Scores", headers, requiredHeaders)
  ) {
    return;
  }

  ensureStatusColumns(sheet);
  headers = getHeaders(sheet);

  const statusCol = headers.indexOf("_status") + 1;
  const flagReasonCol = headers.indexOf("_flagReason") + 1;
  const processedAtCol = headers.indexOf("_processedAt") + 1;

  const studentIdCol = headers.indexOf("studentId");
  const subjectCol = headers.indexOf("subject");
  const dateCol = headers.indexOf("date");
  const scoreCol = headers.indexOf("score");
  const maxScoreCol = headers.indexOf("maxScore");

  const values = sheet.getDataRange().getValues();
  const existingKeys = new Set<string>();
  const pending: Array<{ rowIndex: number; entry: ScoreEntry }> = [];

  for (let r = 1; r < values.length; r++) {
    const row = values[r];

    const entry: ScoreEntry = {
      studentId: String(row[studentIdCol] ?? "").trim(),
      subject: String(row[subjectCol] ?? "").trim(),
      date: formatSheetDate(row[dateCol]),
      score: Number(row[scoreCol]),
      maxScore: Number(row[maxScoreCol]),
    };

    const status = row[statusCol - 1];

    if (status === "ok" || status === "flagged") {
      existingKeys.add(scoreKey(entry));
      continue;
    }

    pending.push({ rowIndex: r + 1, entry });
  }

  if (pending.length === 0) return;

  const { flagged } = validateScoreEntries(
    pending.map((p) => p.entry),
    knownStudentIds,
    existingKeys,
  );

  const flaggedByEntry = new Map<ScoreEntry, string>(
    flagged.map((f) => [f.entry, f.reason]),
  );

  const now = new Date().toISOString();
  const issues: DataIssueRow[] = [];

  pending.forEach(({ rowIndex, entry }) => {
    const reason = flaggedByEntry.get(entry);

    sheet.getRange(rowIndex, statusCol).setValue(
      reason ? "flagged" : "ok",
    );

    sheet.getRange(rowIndex, processedAtCol).setValue(now);

    if (reason) {
      sheet.getRange(rowIndex, flagReasonCol).setValue(reason);

      issues.push({
        detectedAt: now,
        sheet: "Scores",
        studentId: entry.studentId,
        reason,
        rawRow: JSON.stringify(entry),
      });
    }
  });

  if (issues.length > 0) {
    appendDataIssues(ss, issues);
  }
}

function processAttendance(
  ss: GoogleAppsScript.Spreadsheet.Spreadsheet,
  knownStudentIds: Set<string>,
): void {
  const sheet = ss.getSheetByName("Attendance");
  if (!sheet) return;

  const requiredHeaders = [
    "studentId",
    "date",
    "attendanceStatus",
  ];

  let headers = getHeaders(sheet);

  if (
    !hasRequiredHeaders("Attendance", headers, requiredHeaders)
  ) {
    return;
  }

  ensureStatusColumns(sheet);
  headers = getHeaders(sheet);

  const statusCol = headers.indexOf("_status") + 1;
  const flagReasonCol = headers.indexOf("_flagReason") + 1;
  const processedAtCol = headers.indexOf("_processedAt") + 1;

  const studentIdCol = headers.indexOf("studentId");
  const dateCol = headers.indexOf("date");
  const attendanceStatusCol = headers.indexOf("attendanceStatus");

  const values = sheet.getDataRange().getValues();
  const existingKeys = new Set<string>();
  const pending: Array<{
    rowIndex: number;
    entry: AttendanceEntry;
  }> = [];

  for (let r = 1; r < values.length; r++) {
    const row = values[r];

    const entry: AttendanceEntry = {
      studentId: String(row[studentIdCol] ?? "").trim(),
      date: formatSheetDate(row[dateCol]),
      attendanceStatus: String(
        row[attendanceStatusCol] ?? "",
      ).trim().toLowerCase() as AttendanceEntry["attendanceStatus"],
    };

    const status = row[statusCol - 1];

    if (status === "ok" || status === "flagged") {
      existingKeys.add(attendanceKey(entry));
      continue;
    }

    pending.push({ rowIndex: r + 1, entry });
  }

  if (pending.length === 0) return;

  const { flagged } = validateAttendanceEntries(
    pending.map((p) => p.entry),
    knownStudentIds,
    existingKeys,
  );

  const flaggedByEntry = new Map<AttendanceEntry, string>(
    flagged.map((f) => [f.entry, f.reason]),
  );

  const now = new Date().toISOString();
  const issues: DataIssueRow[] = [];

  pending.forEach(({ rowIndex, entry }) => {
    const reason = flaggedByEntry.get(entry);

    sheet.getRange(rowIndex, statusCol).setValue(
      reason ? "flagged" : "ok",
    );

    sheet.getRange(rowIndex, processedAtCol).setValue(now);

    if (reason) {
      sheet.getRange(rowIndex, flagReasonCol).setValue(reason);

      issues.push({
        detectedAt: now,
        sheet: "Attendance",
        studentId: entry.studentId,
        reason,
        rawRow: JSON.stringify(entry),
      });
    }
  });

  if (issues.length > 0) {
    appendDataIssues(ss, issues);
  }
}

function appendDataIssues(
  ss: GoogleAppsScript.Spreadsheet.Spreadsheet,
  issues: DataIssueRow[],
): void {
  const sheet = ss.getSheetByName("DataIssues");
  if (!sheet) return;

  const headers = getHeaders(sheet);

  issues.forEach((issue) => {
    sheet.appendRow(
      headers.map(
        (h) =>
          (issue as unknown as Record<string, unknown>)[h] ?? "",
      ),
    );
  });
}

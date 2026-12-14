
import type { ScoreEntry, AttendanceEntry } from "./types";

export interface ValidationResult<T> {
  valid: T[];
  flagged: Array<{ entry: T; reason: string }>;
}

function isValidIsoDate(value: string): boolean {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

export function scoreKey(
  entry: Pick<ScoreEntry, "studentId" | "subject" | "date">,
): string {
  return `${entry.studentId}|${entry.subject}|${entry.date}`;
}

export function attendanceKey(
  entry: Pick<AttendanceEntry, "studentId" | "date">,
): string {
  return `${entry.studentId}|${entry.date}`;
}

export function validateScoreEntries(
  entries: ScoreEntry[],
  knownStudentIds: ReadonlySet<string>,
  existingKeys: ReadonlySet<string>,
): ValidationResult<ScoreEntry> {
  const valid: ScoreEntry[] = [];
  const flagged: Array<{ entry: ScoreEntry; reason: string }> = [];
  const seenInBatch = new Set<string>();

  for (const entry of entries) {
    const key = scoreKey(entry);
    const reasons: string[] = [];

    if (!entry.studentId?.trim()) {
      reasons.push("Student ID is required");
    } else if (!knownStudentIds.has(entry.studentId)) {
      reasons.push(`Unknown student ID "${entry.studentId}"`);
    }

    if (!entry.subject?.trim()) {
      reasons.push("Subject is required");
    }

    if (!isValidIsoDate(entry.date)) {
      reasons.push("Date must be a valid date in yyyy-MM-dd format");
    }

    if (!Number.isFinite(entry.score)) {
      reasons.push("Score must be a valid number");
    }

    if (!Number.isFinite(entry.maxScore) || entry.maxScore <= 0) {
      reasons.push("Max score must be greater than 0");
    }

    if (Number.isFinite(entry.score) && entry.score < 0) {
      reasons.push("Score cannot be negative");
    }

    if (
      Number.isFinite(entry.score) &&
      Number.isFinite(entry.maxScore) &&
      entry.maxScore > 0 &&
      entry.score > entry.maxScore
    ) {
      reasons.push(
        `Score (${entry.score}) exceeds max score (${entry.maxScore})`,
      );
    }

    if (existingKeys.has(key) || seenInBatch.has(key)) {
      reasons.push(
        `Duplicate entry for student ${entry.studentId}, ${entry.subject}, ${entry.date}`,
      );
    }

    seenInBatch.add(key);

    if (reasons.length > 0) {
      flagged.push({ entry, reason: reasons.join("; ") });
    } else {
      valid.push(entry);
    }
  }

  return { valid, flagged };
}

export function validateAttendanceEntries(
  entries: AttendanceEntry[],
  knownStudentIds: ReadonlySet<string>,
  existingKeys: ReadonlySet<string>,
): ValidationResult<AttendanceEntry> {
  const valid: AttendanceEntry[] = [];
  const flagged: Array<{ entry: AttendanceEntry; reason: string }> = [];
  const seenInBatch = new Set<string>();
  const allowedStatuses = new Set(["present", "absent", "late"]);

  for (const entry of entries) {
    const key = attendanceKey(entry);
    const reasons: string[] = [];

    if (!entry.studentId?.trim()) {
      reasons.push("Student ID is required");
    } else if (!knownStudentIds.has(entry.studentId)) {
      reasons.push(`Unknown student ID "${entry.studentId}"`);
    }

    if (!isValidIsoDate(entry.date)) {
      reasons.push("Date must be a valid date in yyyy-MM-dd format");
    }

    if (!allowedStatuses.has(entry.attendanceStatus)) {
      reasons.push(
        `Unrecognized attendance status "${entry.attendanceStatus}"`,
      );
    }

    if (existingKeys.has(key) || seenInBatch.has(key)) {
      reasons.push(
        `Duplicate attendance entry for student ${entry.studentId} on ${entry.date}`,
      );
    }

    seenInBatch.add(key);

    if (reasons.length > 0) {
      flagged.push({ entry, reason: reasons.join("; ") });
    } else {
      valid.push(entry);
    }
  }

  return { valid, flagged };
}

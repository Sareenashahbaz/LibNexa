/**
 * Date and Time Formatting Utilities for LibNexa LMS
 * Enforces clean, human-readable date formatting without raw ISO string leaks.
 */

const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
];

/**
 * Formats a date-only string (e.g., '2026-09-01') or ISO string into 'DD MMM YYYY'.
 * Prevents date rollback issues for YYYY-MM-DD strings.
 */
export function formatDate(dateInput) {
  if (!dateInput) return "—";

  const str = String(dateInput).trim();
  if (!str) return "—";

  // Handle YYYY-MM-DD date-only string without timezone offset shift
  const dateOnlyMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (dateOnlyMatch) {
    const year = dateOnlyMatch[1];
    const monthIndex = parseInt(dateOnlyMatch[2], 10) - 1;
    const day = dateOnlyMatch[3];
    if (monthIndex >= 0 && monthIndex < 12) {
      return `${day.padStart(2, "0")} ${MONTH_NAMES[monthIndex]} ${year}`;
    }
  }

  const d = new Date(str);
  if (isNaN(d.getTime())) return "—";

  try {
    const formatter = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Karachi",
      year: "numeric",
      month: "numeric",
      day: "2-digit",
    });
    const parts = {};
    for (const { type, value } of formatter.formatToParts(d)) {
      parts[type] = value;
    }
    const day = (parts.day || "").padStart(2, "0");
    const month = MONTH_NAMES[parseInt(parts.month, 10) - 1] || "";
    const year = parts.year || "";
    return `${day} ${month} ${year}`;
  } catch {
    return "—";
  }
}

/**
 * Formats an ISO timestamp (e.g., '2026-09-01T14:00:00.000Z') into
 * 'DD Mon YYYY, h:mm AM/PM' converted to Pakistan Standard Time (UTC+5).
 * Example: 2026-09-01T14:00:00.000Z -> 01 Sep 2026, 7:00 PM
 * Example: 2026-09-01T19:00:00.000Z -> 02 Sep 2026, 12:00 AM
 */
export function formatDateTime(dateInput) {
  if (!dateInput) return "—";

  const str = String(dateInput).trim();
  if (!str) return "—";

  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return "—";

  try {
    const formatter = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Karachi",
      year: "numeric",
      month: "numeric",
      day: "2-digit",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
    const parts = {};
    for (const { type, value } of formatter.formatToParts(d)) {
      parts[type] = value;
    }
    const day = (parts.day || "").padStart(2, "0");
    const month = MONTH_NAMES[parseInt(parts.month, 10) - 1] || "";
    const year = parts.year || "";
    const hour = parts.hour || "";
    const minute = (parts.minute || "").padStart(2, "0");
    const dayPeriod = parts.dayPeriod ? parts.dayPeriod.toUpperCase() : "AM";
    return `${day} ${month} ${year}, ${hour}:${minute} ${dayPeriod}`;
  } catch {
    return formatDate(dateInput);
  }
}

export default {
  formatDate,
  formatDateTime,
};

/** "Dr. Arif Rahman" -> "AR", "Priya Sharma" -> "PS" (titles like Dr./Mr./Mrs. are skipped). */
export function initials(name: string) {
  return name
    .replace(/^(dr|mr|mrs|ms)\.?\s+/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

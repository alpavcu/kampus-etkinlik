export function formatDate(dateStr: string): string {
  const parts = dateStr.split("-");
  if (parts.length === 3) {
    const d = new Date(
      parseInt(parts[2], 10),
      parseInt(parts[1], 10) - 1,
      parseInt(parts[0], 10)
    );
    return d.toLocaleDateString("tr-TR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }
  return dateStr;
}

/**
 * Converts API date (GG-AA-YYYY) to HTML <input type="date"> format (YYYY-AA-GG).
 */
export function toInputDate(apiDate: string): string {
  const parts = apiDate.split("-");
  if (parts.length !== 3 || parts[2].length !== 4) return apiDate;
  return `${parts[2]}-${parts[1]}-${parts[0]}`;
}

/**
 * Converts HTML <input type="date"> format (YYYY-AA-GG) to API date (GG-AA-YYYY).
 */
export function toApiDate(inputDate: string): string {
  const parts = inputDate.split("-");
  if (parts.length !== 3 || parts[0].length !== 4) return inputDate;
  return `${parts[2]}-${parts[1]}-${parts[0]}`;
}

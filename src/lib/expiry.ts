/**
 * Volle Kalendertage von heute bis zum MHD ("YYYY-MM-DD"), negativ wenn abgelaufen.
 * Das Datum wird als lokale Mitternacht gelesen. `new Date("YYYY-MM-DD")` wäre
 * Mitternacht in UTC und ergäbe in deutscher Zeit einen Tag zu viel.
 */
export function getDaysLeft(mhd: string): number {
  const [year, month, day] = mhd.slice(0, 10).split("-").map(Number);
  const expiry = new Date(year, month - 1, day).getTime();
  const today = new Date().setHours(0, 0, 0, 0);
  // Runden, weil Tage mit Zeitumstellung 23 oder 25 Stunden haben.
  return Math.round((expiry - today) / (1000 * 60 * 60 * 24));
}

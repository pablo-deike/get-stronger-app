/** Lowercases and strips accents, so "Prés" matches "pres". */
export function foldText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
}

/** Trims and collapses inner whitespace: "  Bench   Press " -> "Bench Press". */
export function cleanSpaces(text: string): string {
  return text.trim().replace(/\s+/g, ' ');
}

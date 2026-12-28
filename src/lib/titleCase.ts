/**
 * Title Case for headings/titles/labels (owner rule: first letter of
 * EVERY word capital, including small words like At/To/The/For).
 * Applied at render so CMS-stored sentence-case values display
 * correctly without editing the database. Only Latin-script words are
 * transformed: Nepali (Devanagari), numbers, emails, URLs and phone
 * numbers pass through untouched. Known acronyms stay uppercase.
 */
const ACRONYMS = new Set([
  "ECA", "BS", "CSV", "CRM", "PG", "ICT", "GK", "AM", "PM", "NPR", "CV", "ID",
  "L.K.G", "U.K.G", "LKG", "UKG", "URL", "PDF", "SMS", "PTM", "MB", "GB", "SEE", "NEB", "SLC", "GPS", "IT",
]);

export function titleCase(input: string): string {
  if (!input) return input;
  // Leave emails / URLs / handles alone entirely.
  if (/[@]/.test(input) || /:\/\//.test(input)) return input;
  return input.replace(/[A-Za-z][A-Za-z'’.-]*/g, (word) => {
    const bare = word.replace(/[.]+$/, "");
    const upper = bare.toUpperCase();
    if (ACRONYMS.has(upper)) return upper + word.slice(bare.length);
    // Preserve internal capitals like PlayGroup / McX, only fix first letter
    // and all-caps words (LEARN -> Learn).
    if (/[a-z]/.test(word) && /[A-Z]/.test(word.slice(1))) {
      return word.charAt(0).toUpperCase() + word.slice(1);
    }
    return word
      .split("-")
      .map((part) =>
        part
          .split("'")
          .map((seg, i) =>
            !seg
              ? seg
              : i > 0 && seg.length === 1
                ? seg.toLowerCase() // What's, Principal's
                : seg.charAt(0).toUpperCase() + seg.slice(1).toLowerCase(),
          )
          .join("'"),
      )
      .join("-");
  });
}

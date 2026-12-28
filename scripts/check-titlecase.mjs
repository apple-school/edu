// Sanity check: Title Case must preserve spaces around numbers,
// colons and badges. Run: node scripts/check-titlecase.mjs
import { titleCase } from "../src/lib/titleCase.ts";

const cases = [
  ["Step 1 of 3", "Step 1 Of 3"],
  ["Only 5 Seats Left", "Only 5 Seats Left"],
  ["5 Seats Left", "5 Seats Left"],
  ["School Hours: Monday–Friday", "School Hours: Monday–Friday"],
  ["36 seats per class", "36 Seats Per Class"],
  ["Call the office to reserve: +977 9861371371", "Call The Office To Reserve: +977 9861371371"],
  ["35 / 40 settled", "35 / 40 Settled"],
  ["Admissions open — session 2084", "Admissions Open — Session 2084"],
  ["© 2026 Apple International School", "© 2026 Apple International School"],
];
let failed = 0;
for (const [input, expected] of cases) {
  const got = titleCase(input);
  if (got !== expected) {
    failed++;
    console.error(`FAIL ${JSON.stringify(input)} -> ${JSON.stringify(got)} (expected ${JSON.stringify(expected)})`);
  }
}
if (failed) process.exit(1);
console.log(`Title Case spacing OK (${cases.length} cases)`);

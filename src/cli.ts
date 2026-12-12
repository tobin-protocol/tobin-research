import { readFileSync } from "node:fs";
import { analyze, formatAmount, parseCsv } from "./netting.ts";

const file = process.argv[2];
if (!file) {
  console.error("usage: npm run analyze -- <payments.csv>");
  process.exit(1);
}
for (const r of analyze(parseCsv(readFileSync(file, "utf8")))) {
  console.log(`${r.asset}: ${r.payments} payments, ${r.participants} participants, gross ${formatAmount(r.gross)}, net ${formatAmount(r.net)}, savings ${(r.savings * 100).toFixed(1)}%`);
}

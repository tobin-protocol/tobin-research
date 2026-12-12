import assert from "node:assert/strict";
import { test } from "node:test";
import { analyze, formatAmount, parseAmount, parseCsv } from "../src/netting.ts";

const csv = (rows: string) => parseCsv(`from,to,asset,amount\n${rows}`);

test("a closed cycle nets to zero", () => {
  const [r] = analyze(csv("A,B,X,100\nB,C,X,100\nC,A,X,100"));
  assert.equal(r!.net, 0n);
  assert.equal(r!.savings, 1);
});

test("a one-way payment saves nothing", () => {
  assert.equal(analyze(csv("A,B,X,5"))[0]!.savings, 0);
});

test("assets are never netted against each other", () => {
  const result = analyze(csv("A,B,X,10\nB,A,Y,10"));
  assert.deepEqual(result.map((r) => r.savings), [0, 0]);
});

test("amounts keep seven decimal places exactly", () => {
  assert.equal(formatAmount(parseAmount("123456789012.0000001")), "123456789012.0000001");
});

test("bad input is rejected", () => {
  for (const bad of ["-1", "0", "1.00000001", "1e3", ""]) assert.throws(() => parseAmount(bad));
  assert.throws(() => csv("A,A,X,1"));
  assert.throws(() => csv("A,B,X"));
});

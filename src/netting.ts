// How much gross settlement does multilateral netting remove?
// Amounts are integers in stroop-sized units (7 decimal places), held as bigint. Assets are never netted against each other.

export interface Payment { from: string; to: string; asset: string; amount: bigint }

export interface AssetResult {
  asset: string;
  payments: number;
  participants: number;
  gross: bigint;
  /** Total that still has to move after netting: the sum of the net debtor positions. */
  net: bigint;
  /** 1 - net / gross, between 0 and 1. */
  savings: number;
}

const DECIMALS = 7;

export function parseAmount(text: string): bigint {
  const m = /^(\d+)(?:\.(\d{1,7}))?$/.exec(text.trim());
  if (!m) throw new Error(`invalid amount: "${text}"`);
  const value = BigInt(m[1]!) * 10n ** BigInt(DECIMALS) + BigInt((m[2] ?? "").padEnd(DECIMALS, "0"));
  if (value === 0n) throw new Error("amount must be positive");
  return value;
}

export function formatAmount(value: bigint): string {
  const scale = 10n ** BigInt(DECIMALS);
  const fraction = (value % scale).toString().padStart(DECIMALS, "0").replace(/0+$/, "");
  return `${value / scale}${fraction ? `.${fraction}` : ""}`;
}

/** CSV with the header from,to,asset,amount. Self-payments are rejected: they would inflate the gross figure. */
export function parseCsv(text: string): Payment[] {
  const [header, ...rows] = text.split(/\r?\n/).filter((line) => line.trim() !== "");
  if (header?.trim() !== "from,to,asset,amount") throw new Error("expected header: from,to,asset,amount");
  return rows.map((row, i) => {
    const cells = row.split(",").map((c) => c.trim());
    const [from, to, asset, amount] = cells;
    if (cells.length !== 4 || !from || !to || !asset || !amount) throw new Error(`row ${i + 2}: expected 4 values`);
    if (from === to) throw new Error(`row ${i + 2}: payer and payee are the same`);
    return { from, to, asset, amount: parseAmount(amount) };
  });
}

/** Per asset: net position = outgoing - incoming (positive = debtor), the same sign convention as Tobin. */
export function analyze(payments: Payment[]): AssetResult[] {
  const byAsset = new Map<string, Payment[]>();
  for (const p of payments) byAsset.set(p.asset, [...(byAsset.get(p.asset) ?? []), p]);
  return [...byAsset.keys()].sort().map((asset) => {
    const list = byAsset.get(asset)!;
    const positions = new Map<string, bigint>();
    let gross = 0n;
    for (const p of list) {
      gross += p.amount;
      positions.set(p.from, (positions.get(p.from) ?? 0n) + p.amount);
      positions.set(p.to, (positions.get(p.to) ?? 0n) - p.amount);
    }
    let net = 0n;
    for (const v of positions.values()) if (v > 0n) net += v;
    // Scale before converting so large bigints keep their precision.
    const savings = Number(((gross - net) * 1_000_000n) / gross) / 1_000_000;
    return { asset, payments: list.length, participants: positions.size, gross, net, savings };
  });
}

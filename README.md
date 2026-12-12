<div align="center">

<img src="https://raw.githubusercontent.com/tobin-protocol/tobin/main/docs/assets/tobin-banner.png" alt="Tobin Protocol" width="720">

# Tobin Research

**Open research on multilateral netting for institutional settlement on Stellar.**

[Website](https://tobinprotocol.xyz) ·
[Main repository](https://github.com/tobin-protocol/tobin) ·
[Open issues](https://github.com/tobin-protocol/tobin-research/issues) ·
[Methodology](docs/methodology.md) ·
[Contributing](CONTRIBUTING.md)

</div>

[Tobin](https://github.com/tobin-protocol/tobin) nets what institutions owe each other on Stellar, so that only net positions need to settle. Its clearing mechanics are built and run on Stellar Testnet. Whether that saves much in practice is still unknown. This repository is where the question gets measured, in public.

> [!IMPORTANT]
> **Status: early. There are no research findings yet.** The repository holds a small measurement tool, its tests, a synthetic example, the research questions and the method. **No real payment data has been collected or analysed.** A negative answer would be a useful result and will be published as one.

## The question

> **Are real payment flows on Stellar interconnected enough for multilateral netting to remove a meaningful share of gross settlement?**

Netting helps when obligations cross. If money only flows one way, there is nothing to offset. If A owes B, B owes C and C owes A, most or all of the movement cancels out. How often real institutional flows look like the second case decides how useful clearing infrastructure is.

## How netting is measured

Each participant's **net position** in one asset is what it pays out minus what it receives. Positive means it owes, negative means it is owed. Positions always sum to zero.

| Term | Meaning |
|---|---|
| Gross | the sum of every payment |
| Net | the sum of the positive net positions: what still has to move |
| Savings | `1 - net / gross` |

Worked example: A owes B 100, B owes C 80, C owes A 70.

```mermaid
flowchart LR
  A((A)) -- 100 --> B((B))
  B -- 80 --> C((C))
  C -- 70 --> A
```

| Participant | Pays | Receives | Net position |
|---|---|---|---|
| A | 100 | 70 | +30 |
| B | 80 | 100 | -20 |
| C | 70 | 80 | -10 |

Gross is 250, net is 30, so savings is 88%. This is arithmetic on made-up figures, not evidence about real flows.

Two rules hold everywhere:

- **Assets are never netted against each other.** USDC owed one way does not offset EURC owed the other. An asset should be identified by its code and issuer.
- **Amounts are exact.** They are integers with seven decimal places of precision, with no floating-point arithmetic on money.

## Research agenda

| Question | Why it matters | Issues |
|---|---|---|
| Where does real data come from? | nothing can be measured without it | [#1](https://github.com/tobin-protocol/tobin-research/issues/1) |
| How does the clearing window change savings? | longer windows may net more but delay settlement | [#2](https://github.com/tobin-protocol/tobin-research/issues/2) |
| What if only some accounts join? | adoption is never complete | [#3](https://github.com/tobin-protocol/tobin-research/issues/3) |
| Is multilateral better than bilateral netting? | if not, a shared protocol adds little | [#4](https://github.com/tobin-protocol/tobin-research/issues/4) |
| How much less liquidity is needed? | peak balance matters as much as value moved | [#5](https://github.com/tobin-protocol/tobin-research/issues/5) |
| How do network shapes behave? | controlled test cases for the method | [#6](https://github.com/tobin-protocol/tobin-research/issues/6) |
| What do existing netting systems report? | context for any figure we publish | [#8](https://github.com/tobin-protocol/tobin-research/issues/8) |
| Which flows are not real obligations? | exchange and same-owner loops inflate results | [#9](https://github.com/tobin-protocol/tobin-research/issues/9) |

Settlement resource cost as instruction count grows is also an [open question](docs/research-questions.md), without an issue yet.

## What exists today

| Capability | Status |
|---|---|
| Gross, net and savings per asset | implemented and tested |
| Exact amount parsing and input validation | implemented and tested |
| Command-line analysis of a CSV file | implemented |
| JSON output | not built ([#7](https://github.com/tobin-protocol/tobin-research/issues/7)) |
| Data collection from Stellar | not built |
| Time windows, participation, bilateral comparison, liquidity | not built |
| Published findings | none |

## Getting started

Requires Node.js 24 or later, which runs TypeScript directly. There are no dependencies to install.

```bash
git clone https://github.com/tobin-protocol/tobin-research.git
cd tobin-research
npm test
npm run analyze -- data/synthetic-example.csv
```

Output for the synthetic example:

```text
EURC: 2 payments, 3 participants, gross 70, net 50, savings 28.6%
USDC: 3 payments, 3 participants, gross 300, net 0, savings 100.0%
```

### Input format

A CSV file with this exact header:

```csv
from,to,asset,amount
A,B,USDC,100
B,C,USDC,100
```

Amounts must be positive with at most seven decimal places. A payment from an account to itself is rejected, because it would inflate the gross figure. The reader is deliberately simple and does not support quoted fields or commas inside values.

## Method and ethics

A finding is accepted when it states its **source**, **filtering**, **result** and **limits**, so that someone else can reproduce it. In addition:

- A payment on a ledger is not the same as an obligation between institutions. Say which one was measured.
- Do not attribute an address to an organization without a public source.
- Do not try to identify private individuals or commit address-level data about them.
- Read public data only. Nothing here signs or submits a transaction.
- Label synthetic data as synthetic.

The full rules are in [docs/methodology.md](docs/methodology.md).

## Repository

```text
src/        netting measurement (netting.ts) and command line (cli.ts)
test/       tests
data/       synthetic examples only; data/raw/ is ignored by Git
docs/       research questions and methodology
.github/    CI, issue and pull request templates
```

## Relationship to Tobin

| | [tobin](https://github.com/tobin-protocol/tobin) | tobin-research |
|---|---|---|
| Purpose | the clearing application and Soroban contracts | test the assumption behind them |
| Output | software | findings with their method and limits |
| Network | Stellar Testnet | read-only public data; no transactions |

A finding is merged here first. If it should change Tobin's design or priorities, a maintainer opens an issue in the main repository that links to it. Nothing here changes the protocol by itself.

## Contributing

Pick an [open issue](https://github.com/tobin-protocol/tobin-research/issues), comment on it and wait to be assigned. Keep the pull request to that issue, add a test for new logic, and say what you did not check. Read [CONTRIBUTING.md](CONTRIBUTING.md) first.

## Security

Do not commit secrets, keys or personal data. To report a vulnerability in Tobin itself, follow the [security policy](https://github.com/tobin-protocol/tobin/blob/main/SECURITY.md) in the main repository rather than opening a public issue.

## AI assistance

The initial version of this repository, including this README, was written with Claude Code (Anthropic) under the maintainer's direction.

## Licence

Apache-2.0, see [LICENSE](LICENSE). The Tobin name, logo and banner are not covered by that licence.

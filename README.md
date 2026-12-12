# Tobin Research

Open research for [Tobin](https://github.com/tobin-protocol/tobin), a clearing and settlement project on Stellar.

Tobin nets what institutions owe each other so that only net positions need to settle. The mechanics are built. The economic question is still open:

> **Are real payment flows on Stellar interconnected enough for multilateral netting to remove a meaningful share of gross settlement?**

This repository is where that question gets answered, in public. A negative answer is a useful result and will be published as one.

**Status:** early. There is a small measurement tool and a synthetic example. No real payment data has been analysed and there are no findings yet.

## Try it

Requires Node 24 or later. There are no dependencies.

```bash
npm test
npm run analyze -- data/synthetic-example.csv
```

The input is a CSV with the header `from,to,asset,amount`. Savings is `1 - net / gross`, calculated per asset.

## What is here

| Path | Contents |
|---|---|
| [`src/`](src/) | Netting measurement |
| [`test/`](test/) | Tests |
| [`data/`](data/) | Synthetic examples only |
| [`docs/research-questions.md`](docs/research-questions.md) | What we want to learn |
| [`docs/methodology.md`](docs/methodology.md) | How a result must be measured and reported |

## Contributing

Pick an [open issue](https://github.com/tobin-protocol/tobin-research/issues) and read [CONTRIBUTING.md](CONTRIBUTING.md).

## How findings reach Tobin

A finding is merged here with its data source, method and limits. If it should change Tobin's design or priorities, a maintainer opens an issue in the main repository that links to it. Nothing here changes the protocol by itself.

## AI assistance

The initial version of this repository was written with Claude Code (Anthropic) under the maintainer's direction.

## Licence

Apache-2.0.

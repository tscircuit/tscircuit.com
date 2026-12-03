# Power Designer CLI

Run from this repository with Bun installed. `bun scripts/power-designer.ts` and `bun run power-designer` also work. This is a repository CLI, not a published `tsci` subcommand.

```sh
./scripts/power-designer.ts --vin-min 10 --vin-max 14 --vout 3.3 --load 0.5 --json
```

The command fetches the real registry by default using the same loader and matcher as the website: public datasheet reference lookup, built release UUID, then the release's `dist/power-reference.json`. That published file supplies the actual configuration limits and provenance. There is no checked-in fallback. All four numeric inputs are required, in volts and amperes.

Versioned JSON contains `schemaVersion: 1`, `requirements`, and `matches`. Each match includes its chip, configuration, electrical limits, canonical registry package page pinned to the real release, selected TSX source-file page, chip datasheet, official design source and repository URL/path. Unknown repository metadata is null. No guessed performance ranking is performed.

No-match returns exit 0 with an empty array. Invalid arguments return exit 2; registry/schema failures return exit 1 with empty stdout. JSON errors go to stderr as `{schemaVersion:1,error:{code,message}}`. The command works from any working directory, writes no files, and does not publish or simulate circuits.

`--api-url` selects another registry API origin for contract tests. `--catalog /absolute/path/to/catalog.json` explicitly selects an offline build fixture for review; it is never an automatic fallback. Offline results have no registry reference URL because their artifact hashes are not registry release IDs. `--base-url` controls relative source links only for those explicit fixtures. `--help` lists options.

The curated discovery scope is the five reviewed power reference packages under `shibosoftwaredev`. Adding a package requires its reviewed metadata and built preview contract; it does not mean every chip's maximum ratings become a valid design envelope.

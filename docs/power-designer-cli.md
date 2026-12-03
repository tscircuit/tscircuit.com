# Power Designer CLI

Run from this repository with Bun installed. The executable can also be invoked as `bun scripts/power-designer.ts`; `bun run power-designer` is a convenient package alias. Direct invocation keeps stdout and stderr free of package-runner diagnostics. This is a repository CLI, not a published `tsci` subcommand.

```sh
./scripts/power-designer.ts --vin-min 10 --vin-max 14 --vout 3.3 --load 0.5 --json
```

It uses the exact catalog parser, configuration limits and matcher used by the website. The default is the checked-in built catalog. Each result includes the chip, actual output configuration, input/load limits, datasheet, official design source, reference-detail URL, downloadable configured TSX URL and repository metadata. Repository metadata comes from the catalog; unknown repositories are returned as null. No ranking by guessed performance or availability is performed.

For a deployed catalog and working links on a PR preview:

```sh
./scripts/power-designer.ts --vin-min 10 --vin-max 14 --vout 3.3 --load 0.5 \
  --base-url https://YOUR-PR-PREVIEW.vercel.app --json
```

Until this PR is merged, use the verified preview origin recorded in PR #6171. The production origin does not yet host this feature. `--catalog /path/to/catalog.json` selects a local catalog while `--base-url` controls link origins. All four numeric inputs are required, in volts and amperes. `--help` documents the command.

JSON output has `schemaVersion: 1`, the submitted `requirements`, and `matches`. A no-match is exit 0 with an empty array. Invalid options/requirements exit 2; catalog loading or validation failures exit 1. In JSON mode errors are written to stderr as `{schemaVersion:1,error:{code,message}}`, leaving stdout empty. The CLI works from any working directory, does not write files, and neither publishes packages nor runs simulation.

The new reference-detail routes reuse the existing package configuration preview and native viewers, with the same selected file, release and view as the designer. These checked-in demo snapshots remain separate from production registry registrations. The repository links identify where the editable source lives; they do not claim the demo is a published registry package.

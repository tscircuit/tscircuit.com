# Power Designer demo

`/power-designer` is an unlisted route in the existing website. It is absent from navigation and the sitemap; its HTML response sends `X-Robots-Tag: noindex, nofollow`. It is not an access-controlled/private route. Detail links use `?design=<catalog-id>` on the same route.

The form checks the entire requested input window, a fixed nominal output, and maximum load against five curated examples. Bounds are inclusive. It returns every match in catalog order, without performance ranking. An unsupported output or input/load outside an example's envelope produces an honest no-match and per-design reasons. The four fields describe nominal DC requirements, not output tolerance, transients, ambient temperature, efficiency or ripple guarantees.

## Workspace UI

The workbench uses the site's Geist typography and blue accent. Requirements and an aligned circuit comparison table share a left rail; the selected schematic occupies the main white canvas. Desktop rails scroll independently within the viewport and reserve native scrollbar space so filtering, loading, errors and tab changes do not resize their contents. Source and Details use the right rail’s vertical scroll instead of nested vertical scroll areas. Smaller screens stack the controls and preview with a single document scroll; the route reserves document scrollbar space as well. A single preset selector and four numeric fields drive matching; no decorative page icons or instructional subtitles are used.

Copy TSX and Download TSX stay beside the selected part number on larger screens. On narrow screens they occupy a consistent second row, so different circuit-title lengths do not move the export controls. Schematic, Source and Details use plain tabs. Details includes requested/reference limits, operating conditions, implementation, citations and validation scope. Excluded examples show their specific mismatches.

The demo uses the existing SchematicView unchanged, including its default colors, controls, size and click-to-interact behavior. The workbench styles only the surrounding requirements, catalog and source/detail panes.

The five schematic sources use tighter horizontal spacing and larger chip symbols. Only schematic geometry changed; component values, numeric pin maps, footprints, matching limits and all 94 connectivity contracts are preserved.

## Design references

Design decisions draw from these primary references:

- [Linear's interface refresh](https://linear.app/now/behind-the-latest-design-refresh): reduce competing chrome, keep action placement predictable, and use subtle structure around the primary workspace.
- [Vercel's Geist typography](https://vercel.com/geist/typography) and [materials](https://vercel.com/geist/materials): deliberate heading/label/data roles, tabular numeric alignment, low-elevation resting surfaces.
- [TI's WEBENCH flow](https://webench.ti.com/help/PowerDesigner/Overview.htm): requirements → selection → inspection → export. This demo only selects existing examples and hands off source; it does not reproduce synthesis, analysis or guessed performance metrics.

These principles inform the blue/slate workbench within tscircuit's existing site and component conventions.

## Electrical source review

These are original, editable tscircuit transcriptions. No vendor schematic images, CAD files, models, or simulation assets are redistributed. The SVGs are generated from the TSX in this PR. Limits describe the cited circuit example, not the chip's absolute maximum ratings and not measured performance of these transcriptions.

| Design | Input / nominal output / load envelope | Official source and scope |
| --- | --- | --- |
| TPS62160DSGR synchronous buck | 3.7–17 V / 3.3 V / 1 A | [TI SLVU483A](https://www.ti.com/lit/pdf/slvu483), §1.1 and Table 1-1 (25°C), Figure 5-1 and Table 5-1. Adjustable TPS62160EVM-627; 2.2 µH, 10 µF input, 68 µF input bulk, 22 µF output, 1.21 MΩ / 383 kΩ divider, 100 kΩ PG pull-up. EN tied to VIN; connectors/jumper/test points omitted. |
| TPS5430DDAR asynchronous buck | 10–35 V / 5 V / 3 A | [TI SLVU157A](https://www.ti.com/lit/pdf/slvu157), Tables 1-1/1-2 and Figure 4-1/Table 4-1, TPS5430EVM-173 population. 22 µH, two 4.7 µF inputs, 220 µF output, B340A, 10 nF bootstrap, 10 kΩ / 3.24 kΩ divider. EN floats as TI permits. EVM test points/jumper omitted; 0 Ω sense link replaced by a net. Its load envelope depends on the EVM thermal layout, which is not reproduced. |
| TPS61023DRLR synchronous boost | 2.7–4.35 V / 5 V / 1.5 A | [TI SLVSF14B](https://www.ti.com/lit/ds/symlink/tps61023.pdf), Figure 8-1 and Table 8-1. 1 µH from VIN to SW, 10 µF input, two 22 µF outputs, 732 kΩ / 100 kΩ divider. EN tied to VIN. Uses the Li-ion example's startup range rather than the chip's 0.5 V operating headline. |
| TPS63001DRCR synchronous buck-boost | 2.5–4.2 V / 3.3 V / 0.5 A | [TI SLVS520C](https://www.ti.com/lit/ds/symlink/tps63001.pdf), fixed-output application on p.1, §8.2 Table 1 and Figures 4, 6, 9–10. Conservative subset of the documented application curves at 2.4 V and 4.2 V, capped at 500 mA rather than switch current. 2.2 µH between L1/L2, 10 µF input, two 10 µF outputs, 100 Ω / 100 nF VINA filter, FB tied to VOUT. PS/SYNC low enables power-save; EN tied to VIN. |
| TPS7A2028PDBVR LDO | 3.1–3.6 V / 2.8 V / 0.2 A | [TI SBVS338H](https://www.ti.com/lit/ds/symlink/tps7a20.pdf), Figure 7-4, Table 7-1 and §7.2.2 (85°C maximum ambient example). Fixed 2.8 V device with 1 µF input/output. EN tied to VIN, DBV pin 4 NC. Final-board thermal design remains required. |

## Pin and footprint review

Numeric `connections.json` contracts were checked against the official pin tables and reference circuits. The build compares these contracts with the renderer's resolved connectivity keys, rejects merged named nets, unexpected connections and every `*_error`, and renders every design. It currently checks 94 connections. NC pins and TPS5430 EN are intentionally open. Net labels carry connectivity across the schematic; repeated labels are electrically connected.

The original chip pad geometries are expressed as editable `<smtpad>` elements, without third-party model downloads. Dimensions below are millimeters, with pin 1 at upper left and counterclockwise numbering in top view. The tests verify that each physical pad maps to the expected numeric source pin.

| Chip package | Pin table / land pattern | Pad geometry used |
| --- | --- | --- |
| TPS62160 DSG | [SLVSAM2E](https://www.ti.com/lit/ds/symlink/tps62160.pdf), §6 and DSG0008A land pattern | Eight 0.50 × 0.25 pads at 0.50 pitch, row centers ±0.95; 0.90 × 1.60 exposed pad (pin 9) tied to ground. |
| TPS5430 DDA | [SLVS632L](https://www.ti.com/lit/ds/symlink/tps5430.pdf), Table 4-1 and DDA0008J land pattern | Eight 1.55 × 0.60 pads at 1.27 pitch, row centers ±2.70; 2.95 × 4.90 copper thermal pad (pin 9), grounded. Solder-mask/paste and thermal vias are not specified by this demo. |
| TPS61023 DRL | [SLVSF14B](https://www.ti.com/lit/ds/symlink/tps61023.pdf), §5 and DRL0006A land pattern | Six 0.67 × 0.30 pads at 0.50 pitch, row centers ±0.74. |
| TPS63001 DRC | [SLVS520C](https://www.ti.com/lit/ds/symlink/tps63001.pdf), §5 and DRC0010J land pattern | Ten 0.60 × 0.24 pads at 0.50 pitch, row centers ±1.40; 1.65 × 2.40 exposed pad (pin 11), grounded. |
| TPS7A20 DBV | [SBVS338H](https://www.ti.com/lit/ds/symlink/tps7a20.pdf), Figure 4-4 and DBV0005A land pattern | Five 1.10 × 0.60 pads, row centers ±1.30, 0.95 pitch; 1 IN, 2 GND, 3 EN, 4 NC, 5 OUT. |

The renderer also emits metadata warnings for missing pin attributes, a schematic sheet and PCB courtyards; the schematic viewer shows the missing-sheet notice. These are not connectivity errors, and this draft does not claim a warning-free engineering package.

Passive footprints are illustrative placeholders, not approved manufacturer land patterns. In particular, the power inductors and bulk capacitors require actual part selection and footprint replacement before PCB work. The reference documents provide the component classes, ratings and example parts; this demo does not claim a procurement BOM. `pcbDisabled` intentionally limits the delivered preview to a schematic. The core renderer also emits pad geometry, used to check chip pin mapping; those elements are not a routed PCB deliverable.

## Artifacts and existing viewer integration

`public/power-designer/<id>/index.tsx` is the editable source served by Copy TSX and Download TSX. `circuit.json`, `schematic.svg` and `build.json` are checked-in build artifacts. `build.json` records the source SHA-256 and released renderer version. The unit test rejects stale artifacts. The build uses the repository's installed released `@tscircuit/core` and `circuit-to-svg`; the detail view supplies Circuit JSON through the existing `PackagePreviewProvider` to the existing `SchematicView`.

No new registry API, package publication or production datasheet mutation is involved. The current public datasheet/reference-package lookup routes are linked from each detail. These demo sources are not claimed to be published registry releases. Existing datasheet and CC2340 code is unchanged. Configuration controls are intentionally absent because each catalog entry is a fixed, source-reviewed circuit; electrical matching limits cannot safely follow arbitrary source edits.

Rebuild after editing a circuit:

```sh
bun run build:power-designer
bun test bun-tests/power-designer.test.ts
```

Use `bun run dev`, then open `/power-designer`. Browser tests start from that same entry point and open each catalog item through its UI link. They exercise matching, no-match, invalid input, boundaries, all five schematic viewers, direct-link reload, exact clipboard/download content, artifact failure/retry, example selection, mobile overflow, and the noindex response. They assert that demo details do not fetch package-release files from the registry.

```sh
bunx playwright test playwright-tests/power-designer.spec.ts playwright-tests/power-designer-layout.spec.ts
```

For a system Chromium or a deployed preview:

```sh
PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium \
POWER_DESIGNER_BASE_URL=https://YOUR-PR-PREVIEW.vercel.app \
bunx playwright test playwright-tests/power-designer.spec.ts playwright-tests/power-designer-layout.spec.ts
```

No hardware, fabrication, simulation, efficiency, cost, availability or EMC/thermal validation is claimed. An engineer must review real component ratings/derating, land patterns, layout, startup, compensation and thermal behavior before building hardware.

## Verification

The browser suite starts at `/power-designer` and covers matching, no-match, inclusive boundaries, invalid and edited inputs, all five circuit previews, direct-link reloads, exact TSX clipboard/download contents, Source and Details, failed artifact retry, single-list filtering, explicit mismatch reasons, mobile overflow and noindex headers. The two existing reference-design browser tests protect the reused path. Circuit rebuilds reject errors and verify every pin-to-net contract; unit tests check source hashes, pin maps and chip pad geometry.

The previous preview was verified anonymously on 2026-12-02. The workspace redesign is verified on the replacement deployment recorded in the PR. These are demo-only checked-in artifacts; none are registered on production.

## Deployed verification

The current immutable preview URL, application commit and deployed verification are recorded in [PR #6171](https://github.com/tscircuit/tscircuit.com/pull/6171). The seventeen browser checks cover stable control geometry with visible native scrollbars across seven viewport sizes, loading/failure/retry widths, single vertical scrolling per rail, matching, no-match, invalid input, inclusive boundaries, all five previews, exact TSX clipboard/download contents, source and detail tabs, failed artifact recovery, mobile overflow, direct-link reloads and standard viewer rendering.

The Cloud environment's fresh headless browser cannot directly trust its HTTPS proxy certificate. The deployed replay therefore uses a loopback-only test forwarder that validates upstream TLS with the environment's provided CA. The actual shared preview remains the Vercel HTTPS URL. No production packages or datasheets are changed.

The layout suite removes Playwright’s default `--hide-scrollbars` flag. Its geometry checks reproduced the original 15 px form-width change when the catalog shrank to one match; the corrected form remains 304 px wide in both states at 1280 × 720. The shared viewer is unchanged.

The layout checks also switch through all five titles and compare the export controls’ position relative to the preview. They reproduced a 38 px toolbar-row jump for TPS63001 with Geist loaded before the responsive toolbar fix. `POWER_DESIGNER_FONT_PROXY_URL` optionally supplies a TLS-validating font forwarder for Cloud test runs; normal runs load the site’s fonts directly.

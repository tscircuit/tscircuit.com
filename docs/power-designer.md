# Power Designer demo

`/power-designer` is a route in the existing website, linked under Product in app navigation (and in [the companion landing-page PR](https://github.com/tscircuit/tscircuit.com-landing/pull/82) for the separately hosted homepage). It remains absent from the sitemap; its HTML response sends `X-Robots-Tag: noindex, nofollow`. It is not an access-controlled/private route. Detail links use `?design=<catalog-id>` on the same route.

The form checks the entire requested input window, nominal output, and maximum load against the eight built configurations of five reference circuits. It reads generated package metadata rather than a frontend catalog. Each configuration carries its own electrical limits. Bounds are inclusive. It returns every match in catalog order, without performance ranking. An unsupported output or input/load outside an example's envelope produces an honest no-match. The four fields describe nominal DC requirements, not output tolerance, transients, ambient temperature, efficiency or ripple guarantees.

See [configuration architecture, supported settings and electrical review](./power-designer-configurations.md). Power Designer discovers the reviewed `shibosoftwaredev` references through the existing public registry lookup. It reads limits from each built release and uses `usePackageConfiguration` with the normal registry APIs. Checked-in snapshots are reproducible build/test artifacts, never a runtime fallback.

## Workspace UI

The workbench uses the site's Geist typography and blue accent. Requirements and an aligned circuit table share the left rail. Desktop rails reserve native scrollbar space and scroll independently; smaller screens use document scrolling with a reserved gutter. Narrow screens keep the datasheet and Open reference actions beneath the selected chip. Open reference opens the real registry package page in a new tab; Download TSX is absent.

The page uses `PackageConfigurationPreview` with its shared parameter panel in a compact inline layout, the existing toolbar, and `PackageCircuitPreview`. The selected configuration is kept in the URL and drives the source, BOM, PCB, 3D and available simulation views together. Viewer choices are derived from Circuit JSON: schematic components enable Schematic; a board with PCB components enables PCB; a board with CAD components enables 3D. Source components enable BOM, which uses the existing package-page `BOMView` and released `BomTable` directly. Simulation requires a simulation experiment and an associated supported analysis result, and uses the released `AnalogSimulationViewer`. Existing schematic, PCB and 3D viewer implementations, palettes and controls are unchanged. The shared toolbar's default views are unchanged for other callers.

All five checked-in artifacts contain schematic, PCB and CAD elements. TPS62160 and TPS7A2028 also include accepted recorded nominal simulations. The experiment titles state the ideal-passive nominal scope and the configured TPS7A20 family-model scope. The other three designs have no simulation results. See [simulation provenance and reproduction](./power-designer-simulations.md). A separate conditional-view regression still uses explicitly labeled synthetic test data.

The preset/custom dropdown is removed; all four requirement fields remain editable. Adjustable regulators show only supported output choices from their package manifest; fixed-output regulators have no parameter panel. Reset is absent. On mobile, choosing a circuit reveals and focuses its preview after loading. Source/Details tabs, mismatch notices, the citation footer, TSX/SVG download links and descriptive catalog prose are absent. Matching still uses the same reviewed limits; unsupported requirements produce no-match. Download datasheet links directly to each reviewed official manufacturer PDF. Cross-origin PDF saving/opening is controlled by the vendor/browser; no vendor PDF is redistributed or proxied by the application.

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
| TPS5430 DDA | [SLVS632L](https://www.ti.com/lit/ds/symlink/tps5430.pdf), Table 4-1 and DDA0008J land pattern | Eight 1.55 × 0.60 pads at 1.27 pitch, row centers ±2.70; 2.95 × 4.90 copper thermal pad (pin 9), grounded with thermal vias. Solder-mask/paste and via manufacturing details require review. |
| TPS61023 DRL | [SLVSF14B](https://www.ti.com/lit/ds/symlink/tps61023.pdf), §5 and DRL0006A land pattern | Six 0.67 × 0.30 pads at 0.50 pitch, row centers ±0.74. |
| TPS63001 DRC | [SLVS520C](https://www.ti.com/lit/ds/symlink/tps63001.pdf), §5 and DRC0010J land pattern | Ten 0.60 × 0.24 pads at 0.50 pitch, row centers ±1.40; 1.65 × 2.40 exposed pad (pin 11), grounded. |
| TPS7A20 DBV | [SBVS338H](https://www.ti.com/lit/ds/symlink/tps7a20.pdf), Figure 4-4 and DBV0005A land pattern | Five 1.10 × 0.60 pads, row centers ±1.30, 0.95 pitch; 1 IN, 2 GND, 3 EN, 4 NC, 5 OUT. |

The updated sources define pin electrical roles, an explicit schematic sheet, component courtyards and named manufacturer parts. Every populated component is assigned to that sheet. The build rejects components without a valid sheet assignment, and browser checks require each component's designator to be visible in the native schematic, excluding identically named chip pins. Deprecated pin-spacing props are removed. Every build now runs all released `@tscircuit/checks` checks, in addition to the 94 source connectivity contracts. Current artifacts have no reported electrical/DRC errors. Core retains its non-default-sheet styling advisory for the tighter schematic framing.

The original placeholder passive footprints are replaced with explicit copper geometry and courtyards for the selected packages. Parts carry manufacturer numbers, capacitor voltage ratings, inductor RMS-current ratings and resistor tolerances. The BOM is generated from those rendered components; it is not a second handwritten UI catalog. An independent manufacturer-specification audit rejects missing/unreviewed parts and mismatched nominal values or ratings. See [the electrical review](./power-designer-electrical-review.md) for substitutions, sources and remaining validation.

PCB sources now specify component positions, power-net nominal widths, top/bottom ground copper and thermal/ground vias. Released routing checks pass, but these remain layout drafts requiring power-loop, current-density, thermal and manufacturing review. The 3D preview prefers released native package models; only unsupported shielded-inductor and molded polarized-capacitor packages retain manual envelopes. Models are illustrative package geometry, not exact vendor-certified mechanical fit. No physical validation or fabrication readiness is implied by a successful render or DRC pass. Recorded simulations have the limited scopes documented separately.

## Artifacts and existing viewer integration

`public/power-designer/<id>/index.tsx` is the editable source used for the reviewed registry package. `circuit.json`, `schematic.svg` and `build.json` are checked-in build artifacts. `build.json` records the source SHA-256 and released renderer version. The unit test rejects stale artifacts. The build records component-audit, executed body-model and DRC issue counts and uses the repository's installed released `@tscircuit/core`, `@tscircuit/checks` and `circuit-to-svg`; the detail view supplies Circuit JSON through the existing `PackagePreviewProvider` to the existing package circuit viewers.

The five packages are prepared for publication under `shibosoftwaredev`, with their chip associations set through the existing package reference API. No new backend endpoint is introduced. The page requires genuine public built releases; publication and anonymous verification are recorded in the PR. Existing public datasheet/reference pages remain untouched. Existing datasheet and CC2340 code is unchanged. Configuration controls come from each release’s preview manifest; fixed-output designs have no parameter panel.

Rebuild after editing a circuit:

```sh
bun run build:power-designer
bun test bun-tests/power-designer.test.ts
```

Use `bun run dev`, then open `/power-designer`. Browser tests start from that same entry point and open each catalog item through its UI link. They exercise matching, no-match, invalid input, boundaries, all five schematic viewers, direct-link reload, registry package links and datasheet targets, artifact failure/retry, editable requirements, mobile overflow, and the noindex response. They require registry package-file requests and verify that the application does not fetch local circuit snapshots.

```sh
bunx playwright test playwright-tests/power-designer.spec.ts playwright-tests/power-designer-layout.spec.ts
```

For a system Chromium or a deployed preview:

```sh
PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium \
POWER_DESIGNER_BASE_URL=https://YOUR-PR-PREVIEW.vercel.app \
bunx playwright test playwright-tests/power-designer.spec.ts playwright-tests/power-designer-layout.spec.ts
```

The schematic/BOM, pin mapping, nominal component ratings and released DRC have been checked. No hardware, fabrication, efficiency, cost, availability or EMC/thermal validation is claimed. Only the three recorded simulation cases for two circuits are accepted, with their documented model limitations. An engineer must review real component ratings/derating, land patterns, layout, startup, compensation and thermal behavior before building hardware.

## Verification

The browser suite starts at `/power-designer` and covers matching, no-match, inclusive boundaries, invalid and edited inputs, all five circuit previews, direct-link reloads, new-tab registry package links and datasheet links, PCB/3D views and conditional simulation, failed artifact retry, single-list filtering, mobile overflow and noindex headers. The two existing reference-design browser tests protect the reused path. Circuit rebuilds reject errors and verify every pin-to-net contract; unit tests check source hashes, pin maps and chip pad geometry.

The exact preview revision, registry publication state and anonymous live verification are recorded in the PR. Fixture-based UI checks are reported separately from live registry checks.

## Deployed verification

The current immutable preview URL, application commit and deployed verification are recorded in [PR #6171](https://github.com/tscircuit/tscircuit.com/pull/6171). The browser checks cover stable control geometry with visible native scrollbars across eight viewport sizes, loading/failure/retry widths, scrolled native-view geometry including first-time 3D loading, keyboard configuration changes with exact simulation SVG identity, Product navigation, matching, no-match, invalid input, inclusive boundaries, all five previews, new-tab registry package links and datasheet links, PCB/3D views and conditional simulation, failed artifact recovery, mobile overflow, direct-link reloads and standard viewer rendering.

The Cloud environment's fresh headless browser cannot directly trust its HTTPS proxy certificate. The deployed replay therefore uses a loopback-only test forwarder that validates upstream TLS with the environment's provided CA. The actual shared preview remains the Vercel HTTPS URL. Registry publication is a separate authorized action; no production website deployment or PR merge is performed.

The layout suite removes Playwright’s default `--hide-scrollbars` flag. Its geometry checks reproduced the original 15 px form-width change when the catalog shrank to one match; the corrected form remains 304 px wide in both states at 1280 × 720. The shared viewer is unchanged.

The layout checks also switch through all five titles and compare the export controls’ position relative to the preview. They reproduced a 38 px toolbar-row jump for TPS63001 with Geist loaded before the responsive toolbar fix. `POWER_DESIGNER_FONT_PROXY_URL` optionally supplies a TLS-validating font forwarder for Cloud test runs; normal runs load the site’s fonts directly.

3D browser checks in Cloud use `POWER_DESIGNER_ASSET_PROXY_URL` with a test-only forwarder for the viewer’s normal CDN dependencies and fonts. Upstream TLS is validated with the environment CA. The application itself uses the released viewer’s normal asset pipeline. Simulation browser checks cover both recorded results through the catalog entry point, plus the synthetic conditional-view regression.

## Repeatable registry tests

The normal Power Designer browser suite installs explicit registry contract fixtures from the reviewed build outputs. These fixtures exercise the same public lookup, metadata, release, manifest and download endpoints as the application. They are test-only responses, not application fallbacks. Set `POWER_DESIGNER_LIVE_REGISTRY=1` for normal-flow checks against the actual public packages; synthetic failure/metadata-delay checks require their fixtures. The CLI tests also run the actual executable against an explicit registry fixture server, including registry failure with no local fallback.

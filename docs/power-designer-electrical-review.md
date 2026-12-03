# Power Designer electrical review

The five designs are editable transcriptions of TI reference schematics, with reviewed component selections and draft PCB geometry. They are not WEBENCH-generated designs. Passing structural checks does not establish electrical performance or fabrication readiness.

## Component selection

Every populated schematic component now has a manufacturer part number. The native BOM table reads the built Circuit JSON, so the displayed BOM and registry package artifacts use the same source. No price, stock or purchasing claims are made.

| Use | Selected part | Review |
| --- | --- | --- |
| TPS62160 and TPS63001 inductors | TDK VLS3012CX-2R2M-1 | 2.2 µH ±20%, 74 mΩ maximum DCR, 1.7 A at 30% inductance reduction, 2.55 A at 40°C rise (maximum-characteristic column). Original 3 × 3 mm package geometry replaces the unrelated small passive footprint. |
| TPS5430 inductor | Coilcraft MSS1278-223MLD | 22 µH ±20%, 39.5 mΩ maximum DCR, 6.04 A at 10% inductance reduction, 4 A at 40°C rise. Same electrical family as the EVM's MSS1278-223MLB; D specifies reel packaging. Replaces the incorrect 1210 footprint with a roughly 12 mm package. |
| TPS61023 inductor | Coilcraft XEL4030-102MEC | 1 µH ±20%, 9.8 mΩ maximum DCR, 9 A saturation characteristic, 8.4 A at 20°C rise. Listed in TI's recommended-inductor table. |
| 10 µF ceramic capacitors | TDK C2012X5R1E106K125AB | 25 V, X5R, ±10%, 0805. Replaces unspecified or 6.3/10 V generic choices. |
| 22 µF ceramic capacitors | TDK C2012X5R1E226M125AC | 25 V, X5R, ±20%, 0805. TPS62160 output and TPS61023 outputs. |
| TPS5430 input capacitors | TDK C4532X7R1H475K200KB | 4.7 µF, 50 V, X7R, ±10%, 1812. Same nominal capacitance, voltage and package as the reference; a documented X7R replacement for the old X5R selection. |
| Bootstrap capacitor | TDK C1608X7R1H103K080AA | 10 nF, 50 V, X7R, ±10%, 0603. |
| TPS63001 VINA bypass | TDK C1608X7R1H104K080AA | 100 nF, 50 V, X7R, ±10%, 0603; retains the 100 Ω filter resistor. |
| TPS7A20 capacitors | TDK C1608X7R1E105K080AB | 1 µF, 25 V, X7R, ±10%, 0603. TI requires at least 0.47 µF effective output capacitance, not merely a 1 µF label. |
| TPS62160 bulk input | KYOCERA AVX TPSV686M035R0150 | Exact EVM selection: 68 µF, 35 V, ±20%, 150 mΩ, polarized 7361/V package. Replaces the unrelated 2512 footprint. |
| TPS5430 bulk output | Panasonic 10TPB220M | Exact EVM selection: 220 µF, 10 V, ±20%, 40 mΩ POSCAP, 7.3 × 4.3 mm body. Keeps the reference's ESR class instead of silently substituting ceramic capacitance. Manufacturer marks this older part not recommended for new designs; it is retained to preserve the reference, not presented as a production sourcing recommendation. |
| Feedback and pull-up resistors | Vishay CRCW0603…FKEA | Explicit 1% parts for each resistance. Values and package checked against the D/CRCW e3 ordering table. |
| TPS5430 diode | Diodes Inc. B340A | Retains the EVM's 3 A, 40 V SMA Schottky. Reverse-voltage ringing and actual dissipation still require measurement. |

Manufacturer sources:

- [TDK VLS3012CX-2R2M-1](https://product.tdk.com/en/search/inductor/inductor/smd/info?part_no=VLS3012CX-2R2M-1). The EVM's older VLF3012ST is obsolete; TDK identifies this replacement while explicitly requiring interchangeability review.
- [Coilcraft MSS1278](https://www.coilcraft.com/getmedia/6eb5ea38-40e4-41a6-9f92-3cdf8e907dcd/mss1278.pdf), [XEL4030](https://www.coilcraft.com/getmedia/8245f050-f190-4295-8c41-7c03d662ee3d/xel4030.pdf).
- TDK [10 µF](https://product.tdk.com/en/search/capacitor/ceramic/mlcc/info?part_no=C2012X5R1E106K125AB), [22 µF](https://product.tdk.com/en/search/capacitor/ceramic/mlcc/info?part_no=C2012X5R1E226M125AC), [4.7 µF](https://product.tdk.com/en/search/capacitor/ceramic/mlcc/info?part_no=C4532X7R1H475K200KB), [1 µF](https://product.tdk.com/en/search/capacitor/ceramic/mlcc/info?part_no=C1608X7R1E105K080AB), [10 nF](https://product.tdk.com/en/search/capacitor/ceramic/mlcc/info?part_no=C1608X7R1H103K080AA), [100 nF](https://product.tdk.com/en/search/capacitor/ceramic/mlcc/info?part_no=C1608X7R1H104K080AA).
- [KYOCERA AVX TPS](https://datasheets.kyocera-avx.com/TPS.pdf), [Panasonic 10TPB220M](https://na.industrial.panasonic.com/products/capacitors/polymer-capacitors/series/13175/model/13243), [Vishay D/CRCW e3](https://www.vishay.com/docs/20035/dcrcwe3.pdf).
- The original TI schematic/pin references remain listed in [power-designer.md](./power-designer.md#electrical-source-review).

## Calculation review

These are component-selection screening calculations, not simulated or measured performance. Buck ripple uses `ΔIL = Vout × (1 − Vout/Vin)/(L × f)`; boost uses `ILavg = Vout × Iout/(Vin × η)` and `ΔIL = Vin × (1 − Vin/Vout)/(L × f)`. Peak is `ILavg + ΔIL/2`; RMS is `sqrt(ILavg² + ΔIL²/12)`. Parasitics, transient peaks, temperature changes and control-mode transitions are not covered by these first-order equations.

| Circuit | Explicit screening assumptions | Estimated inductor peak / RMS | Selected inductor characteristic |
| --- | --- | --- | --- |
| TPS62160 | 17 V → 3.3 V, 1 A; L reduced to 70% nominal; 1.5 MHz screening frequency | 1.576 A / 1.054 A | 1.7 A at 30% L reduction / 2.55 A at 40°C rise |
| TPS5430 | 35 V → 5 V, 3 A; L reduced to 80%; datasheet minimum 400 kHz | 3.304 A / 3.005 A | 6.04 A at 10% L reduction / 4 A at 40°C rise |
| TPS61023 | 2.7 V → 5 V, 1.5 A; L reduced to 70%; 1 MHz; assumed η = 0.85 | 4.155 A / 3.308 A | 9 A saturation characteristic / 8.4 A at 20°C rise |
| TPS63001 | 2.5 V → 3.3 V, 0.5 A; L reduced to 70%; 1.25 MHz; assumed η = 0.85 | 0.934 A / 0.782 A | 1.7 A at 30% L reduction / 2.55 A at 40°C rise |

The TPS62160 DCS switching frequency varies; 1.5 MHz is an engineering screening assumption, not a guaranteed minimum. The two 0.85 efficiencies are assumptions for current sizing, not efficiency claims. These comparisons do not certify behavior across all conditions or current-limit faults.

Nominal divider calculations give 3.327 V for TPS62160 (`0.8 × (1 + 1210/383)`), 4.990 V for TPS5430 (`1.221 × (1 + 10/3.24)`), and 4.992 V for TPS61023 (`0.6 × (1 + 732/100)`). Catalog outputs remain the reference designs' nominal 3.3 V and 5 V targets; matching does not promise exact output voltage or a tolerance budget.

For TPS7A20, maximum nominal pass-element loss is `(3.6 − 2.8) × 0.2 = 0.16 W`, excluding quiescent loss. TI's DBV package table gives 187.1°C/W on its characterization board; that number is not a measured thermal resistance for our layout. The 85°C ambient example therefore cannot be treated as a validated board temperature rating.

Input voltage stress is 17/25 V on TPS62160 ceramic input, 17/35 V on its bulk input, 35/50 V on TPS5430 input, 4.35/25 V on TPS61023 input, 4.2/25 V on TPS63001 input, and 3.6/25 V on TPS7A20 input. Output capacitors have corresponding nominal voltage margin. Voltage rating alone does not establish sufficient effective capacitance or ripple-current margin.

## PCB and 3D changes

The sources specify component positions, courtyards, two ground pours, ground/thermal vias, and nominal power widths of 0.8 mm for TPS5430, 1 mm for TPS61023 and 0.5 mm for the other stages. Fine-pitch escapes can neck down. These are draft two-layer boards; a nominal width does not certify a track's ampacity. A completed high-current board review must specify copper thickness, evaluate neck-downs/vias and hot loops, and verify continuous return paths. TPS5430's EVM uses 2 oz copper and its tested layout/thermal results do not transfer automatically.

3D uses the released native tscircuit package models for all ICs, resistors, ceramic capacitors and the diode (28 of 34 populated parts across the five defaults). Six shielded inductors and molded polarized capacitors have dimensional-envelope fallbacks because those package families are absent from the installed native library. Native models are generic package geometry, not exact manufacturer mechanical certification. No vendor CAD, PDF, SPICE model or measured waveform is redistributed.

## Checks and remaining sign-off

`build:power-designer` verifies all 94 pin-to-net contracts, checks every populated part against the independent manufacturer specification table, and runs all released `@tscircuit/checks` checks. `build.json` records source hash, component count and DRC issue count. The current build has zero reported DRC or pin-connectivity errors. Custom schematic sheet dimensions intentionally trigger the core’s non-default-sheet styling advisory; this is retained in the native viewer and is not an electrical error. It also executes the native model generators and six fallback body plans with the released JSCAD geometry engine, rejects missing or empty geometry, and records model counts. This catches invalid 3D operations that a JSON-only render would miss. Browser tests verify that the native BOM contains every populated manufacturer part number for each design.

Electrical sign-off remains open: effective MLCC capacitance over DC bias/temperature/aging, ripple/ESR and inductor losses over temperature, loop stability and load/startup transients, switch-node ringing, actual PCB current/thermal behavior, stencil/mask/via manufacturing review, and prototype measurements. Three recorded operating points for two circuits are now accepted with the limitations in [simulation provenance](./power-designer-simulations.md): exact-part TPS62160 at 1.8 V and 3.3 V with ideal passives, and TPS7A20 family model configured to 2.8 V. They do not close the remaining electrical sign-off items. Existing simulation UI remains conditional on actual results; synthetic regression fixtures are never shipped as circuit results. An independent power-electronics review and bench testing are needed before claiming parity with a completed manufacturer design.

## TI downloads

TI distinguishes **Download datasheet**, which opens the regulator IC datasheet, from **Print Report**, which produces the specific WEBENCH design report. See [TI's official export walkthrough](https://www.ti.com/ja-jp/video/5843980330001). Our datasheet action has the same IC-document scope; the cited EVM guide or application example is a different document. This change does not add a design-report download.

The released native BOM converter currently leaves the Footprint column blank for custom JSX footprints with original JSCAD body models. Their geometry and courtyards are present in the editable TSX and built PCB records, and every populated MPN is shown. The demo does not invent library identifiers or overwrite CAD metadata to fill that column.

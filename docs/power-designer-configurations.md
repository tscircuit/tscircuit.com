# Configurable power references

Power Designer now reads `/power-designer/catalog.json`, generated from the reference packages. It uses the existing `usePackageConfiguration`, manifest parser, gzip circuit-bundle loader, `PackageConfigurationPreview`, parameter panel and native viewers. A local artifact source transports the same release/manifest/variant contract for the PR preview. Omitting that source preserves the existing registry-backed package flow. These demo packages are not registered on production; no public datasheet/package records are mutated.

The authored circuit TSX is the source of circuit geometry and component values. Three adjustable regulators accept a typed `outputVoltage` prop and reject unsupported choices. The build renders each exact self-contained TSX handoff, checks connectivity, manufacturer specifications, body models and released DRC, exports its assembly GLB and publishes a version-2 `dist/preview.json` plus gzip bundle. Each release is identified by a hash of its artifacts. The runtime catalog holds per-variant electrical limits, rather than a separate hardcoded page catalog.

| Regulator | Output choices | Variant change and limits |
| --- | --- | --- |
| TPS62160 | 1.8 / 3.3 V | R1 = 475 kΩ / 1.21 MΩ; R2 = 383 kΩ. VOUT = 0.8 × (1 + R1/R2): 1.7922 / 3.3274 V nominal divider targets. The original 2.2 µH / 22 µF filter is within the datasheet's recommended LC combinations. Retain 3.7–17 V, 1 A as a draft design envelope. |
| TPS5430 | 3.3 / 5 V | SLVU157A §1.3.1, Table 1-3 explicitly specifies R2 = 5.90 / 3.24 kΩ with 10 kΩ R1. For 3.3 V, restrict input to 10–24 V and load to 2 A; 24 V leaves more than 200 ns on-time even at 600 kHz. Original 5 V envelope remains 10–35 V, 3 A. |
| TPS61023 | 3.6 / 5 V | R1 = 499 / 732 kΩ, R2 = 100 kΩ; VOUT = 0.6 × (1 + R1/R2): 3.594 / 4.992 V. Figure 6-2 includes 3.6 V operation. The 3.6 V variant is conservatively limited to 2.7–3.3 V input, 1 A, keeping the source below regulated output. Original 5 V envelope remains 2.7–4.35 V, 1.5 A. |
| TPS63001 | 3.3 V fixed | The fixed-output silicon and components remain unchanged; no artificial output control is shown. |
| TPS7A2028 | 2.8 V fixed | The actual 2.8 V device remains unchanged; no artificial output control is shown. |

The three alternate resistors are Vishay CRCW0603475KFKEA (475 kΩ), CRCW06035K90FKEA (5.90 kΩ), CRCW0603499KFKEA (499 kΩ); same 0603 package geometry and 1% tolerance as the original series. Manufacturer specification: https://www.vishay.com/docs/20035/dcrcwe3.pdf.

These are derived configurations, not additional TI-measured EVM results or hardware validation. Divider error is checked against the nominal output, not presented as total output accuracy. Stability, derating, thermal performance and full-envelope measurements still require independent review. Source references: https://www.ti.com/lit/ds/symlink/tps62160.pdf, https://www.ti.com/lit/pdf/slvu157, https://www.ti.com/lit/ds/symlink/tps61023.pdf.

Only the previously accepted TPS62160 3.3 V and TPS7A2028 2.8 V variants carry recorded simulations. TPS62160 was rerun with the parameterized source, at the original nominal conditions, and reproduced 3.326703 V. Alternate configurations have no recorded simulation; switching away from a simulated variant falls back to Schematic instead of retaining its waveform. Requirements remain selection criteria, not live simulation inputs.

Configuration changes update the URL, copied TSX, BOM, geometry and available views together. Existing package/reference pages retain their normal registry lookup and sidebar controls; Power Designer opts into the shared panel's compact inline layout. Copy TSX exports a complete editable circuit instantiated with the selected props, without pretending the demo package is installed on the public registry.

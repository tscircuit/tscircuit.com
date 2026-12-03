# Accepted Power Designer simulations

Three recorded simulations for two circuits are shipped through the existing native
Simulation viewer. They are precomputed results, not live simulation of edited
requirements. The other three catalog circuits have no simulation artifacts.
The original nominal electrical configurations are unchanged. The adjustable sources now accept reviewed output props; TPS62160 was rerun after that refactor and reproduced its original nominal result. Its 1.8 V configuration has a separate completed run, bound to its actual output prop. See [configurable reference packages](./power-designer-configurations.md).

| Circuit | Test conditions at 25°C | Result and scope |
| --- | --- | --- |
| TPS62160 | 12 V input, 6.6 Ω resistive load, 1 ms | Last-window mean 3.326703 V versus the 3.327415 V divider target. Exact-part TI transient model with ideal passives. This operating point is accepted; the full input/load range, tolerances and parasitics remain unverified. |
| TPS62160, 1.8 V | 12 V input, 3.6 Ω resistive load, 1 ms | Last-window mean 1.791970 V versus the 1.792167 V divider target (−0.011%). Exact-part TI transient model with ideal passives; 1,039,065 raw samples, completed 1 ms with no errors. This does not validate the full input/load envelope. |
| TPS7A2028 | 3.3 V input, 14 Ω resistive load, 5 ms | Last-window mean 2.774370 V versus 2.8 V. TI's parameterized TPS7A20 family model configured to 2.8 V, explicitly labeled in the native experiment title. This is not an exact fixed-part silicon model; temperature and ground/quiescent current are not modeled. |

The input pulse starts at 100 µs and rises over 10 µs. Loads are resistive, so
actual current varies with output voltage. These results do not establish
hardware validation, fabrication readiness, efficiency or TI board parity.

## Provenance and artifacts

The official models are [SLVM428B](https://www.ti.com/lit/zip/SLVM428B),
TPS62160_TRANS Final 1.10, and [SBVM961](https://www.ti.com/lit/zip/SBVM961),
TPS7A20_ADJ_TRANS with `V_out=2.8`. Original model files stay outside Git; no
redistribution permission is assumed. `cases.ts` records their exact SHA-256,
pin mappings and settings. The runner rejects another model revision.

Each accepted circuit's `simulation.json` (or `simulations/tps62160-1v8.json` for the alternate buck setting) contains source/model hashes, configuration values, settings,
raw completion evidence, numeric comparison and native result records. Display
samples are min/max selections from the native results; metrics are computed
before display sampling. Licensed model text, netlists, internal nodes and test
load components are not included in published Circuit JSON or the BOM.

The build validates the source hash, raw completion, sample times and VIN/VOUT
graphs, then appends only those result records to the exact matching variant.
`build.json` hashes the simulation artifact. Changing circuit TSX makes old
simulation data stale and fails the build until it is rerun or removed.

The raw completion check is necessary because the released adapter can resample
an aborted run through the requested plot duration. The audited runner uses the
same released EEcircuit runtime, compatibility rewriting and graph converters,
but rejects incomplete raw times and solver failures before conversion.

## Reproduction

Use the installed released core 0.0.2293, ngspice adapter 0.0.20 and EEcircuit
runtime 1.7.6. Download the two official ZIPs, extract them outside the repository
and retain these relative paths under `POWER_SPICE_MODEL_DIR`:

```text
slvm428b/TPS62160_PSPICE_TRANS/TPS62160_TRANS.lib
sbvm961/tps7a20-adj_trans.lib
```

Run from the repository root, one design per process:

```sh
POWER_SPICE_MODEL_DIR=/absolute/path/to/extracted-packages \
  bun scripts/power-designer-simulations/run.tsx tps62160-3v3 --write-artifact
POWER_SPICE_MODEL_DIR=/absolute/path/to/extracted-packages \
  bun scripts/power-designer-simulations/run.tsx tps62160-1v8 --write-artifact
POWER_SPICE_MODEL_DIR=/absolute/path/to/extracted-packages \
  bun scripts/power-designer-simulations/run.tsx tps7a2028-2v8 --write-artifact
bun run build:power-designer
bun test bun-tests/power-designer.test.ts bun-tests/power-designer-simulations.test.ts bun-tests/power-designer-model-coverage.test.tsx
```

The testbench reuses the original TSX and adds the model, source, load, probes and
`<analogsimulation>`. Without `--write-artifact`, results remain in the ignored
`scripts/power-designer-simulations/results` directory. Raw files there may
contain licensed model text and must stay local. The registry package source contains the hardware circuit; the reproduction
runner supplies its simulation testbench.

The TPS62160 run uses an initial operating-point solution, Gear integration and
the recorded TI-reference tolerance/iteration settings. It can take several
minutes because of the detailed switching model. The LDO uses UIC and the default
trapezoidal integration settings. The numeric results are checked in so app
builds and browser tests do not require vendor models or a fresh simulation.

References: [analogsimulation](https://docs.tscircuit.com/elements/analogsimulation),
[spicemodel](https://docs.tscircuit.com/elements/spicemodel),
[TI SLVU483A](https://www.ti.com/lit/pdf/slvu483),
[TI SBVS338H](https://www.ti.com/lit/ds/symlink/tps7a20.pdf).

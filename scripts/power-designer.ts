#!/usr/bin/env bun
import { runPowerDesigner } from "./power-designer-cli/run"
process.exitCode = await runPowerDesigner(process.argv.slice(2))

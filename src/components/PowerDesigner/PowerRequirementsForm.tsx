import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { PowerRequirements } from "@/lib/power-designer/power-reference-metadata-schema"

export const powerRequirementFields = [
  {
    id: "inputMinVolts",
    label: "Input minimum (V)",
    shortLabel: "Input min",
    unit: "V",
  },
  {
    id: "inputMaxVolts",
    label: "Input maximum (V)",
    shortLabel: "Input max",
    unit: "V",
  },
  {
    id: "outputVolts",
    label: "Output voltage (V)",
    shortLabel: "Output",
    unit: "V",
  },
  {
    id: "maxLoadAmps",
    label: "Maximum load (A)",
    shortLabel: "Max load",
    unit: "A",
  },
] as const

export function PowerRequirementsForm({
  form,
  onChange,
  onSubmit,
  disabled,
  error,
}: {
  form: Record<keyof PowerRequirements, string>
  onChange: (form: Record<keyof PowerRequirements, string>) => void
  onSubmit: (requirements: PowerRequirements) => void
  disabled: boolean
  error: string | null
}) {
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit({
          inputMinVolts: Number(form.inputMinVolts),
          inputMaxVolts: Number(form.inputMaxVolts),
          outputVolts: Number(form.outputVolts),
          maxLoadAmps: Number(form.maxLoadAmps),
        })
      }}
    >
      <div className="grid grid-cols-2 items-end gap-x-3 gap-y-4">
        {powerRequirementFields.map(({ id, label, shortLabel, unit }) => (
          <div key={id}>
            <Label
              htmlFor={id}
              className="mb-2 block text-sm font-medium text-slate-600"
            >
              {shortLabel}
            </Label>
            <div className="relative">
              <Input
                id={id}
                name={id}
                aria-label={label}
                type="number"
                min="0"
                step="any"
                required
                value={form[id]}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? "requirements-error" : undefined}
                className="h-10 rounded-md border-slate-200 bg-white pr-9 text-sm tabular-nums shadow-sm focus-visible:ring-blue-600"
                onChange={(event) => {
                  onChange({ ...form, [id]: event.target.value })
                }}
              />
              <span className="pointer-events-none absolute right-3 top-2.5 text-sm text-slate-500">
                {unit}
              </span>
            </div>
          </div>
        ))}
        <Button
          disabled={disabled}
          type="submit"
          className="col-span-2 mt-1 h-10 rounded-md bg-blue-600 px-5 shadow-none hover:bg-blue-700"
        >
          Find circuits
        </Button>
      </div>
      {error && (
        <p
          id="requirements-error"
          role="alert"
          className="mt-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}
    </form>
  )
}

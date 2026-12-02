// Independent manufacturer specifications used to audit the rendered BOM.
// Sources, substitutions and calculation assumptions: docs/power-designer-electrical-review.md.
type ReviewedPart = {
  ftype: string
  designId?: string
  capacitance?: number
  resistance?: number
  inductance?: string
  maxVoltageRating?: number
  maxCurrentRating?: number
}

export const powerComponentReviews: Record<string, ReviewedPart> = {
  TPS62160DSGR: { ftype: "simple_chip", designId: "tps62160-3v3" },
  TPS5430DDAR: { ftype: "simple_chip", designId: "tps5430-5v" },
  TPS61023DRLR: { ftype: "simple_chip", designId: "tps61023-5v" },
  TPS63001DRCR: { ftype: "simple_chip", designId: "tps63001-3v3" },
  TPS7A2028PDBVR: { ftype: "simple_chip", designId: "tps7a2028-2v8" },
  C2012X5R1E106K125AB: {
    ftype: "simple_capacitor",
    capacitance: 10e-6,
    maxVoltageRating: 25,
  },
  C2012X5R1E226M125AC: {
    ftype: "simple_capacitor",
    capacitance: 22e-6,
    maxVoltageRating: 25,
  },
  C1608X7R1E105K080AB: {
    ftype: "simple_capacitor",
    capacitance: 1e-6,
    maxVoltageRating: 25,
  },
  C1608X7R1H104K080AA: {
    ftype: "simple_capacitor",
    capacitance: 100e-9,
    maxVoltageRating: 50,
  },
  C1608X7R1H103K080AA: {
    ftype: "simple_capacitor",
    capacitance: 10e-9,
    maxVoltageRating: 50,
  },
  C4532X7R1H475K200KB: {
    ftype: "simple_capacitor",
    capacitance: 4.7e-6,
    maxVoltageRating: 50,
  },
  TPSV686M035R0150: {
    ftype: "simple_capacitor",
    capacitance: 68e-6,
    maxVoltageRating: 35,
  },
  "10TPB220M": {
    ftype: "simple_capacitor",
    capacitance: 220e-6,
    maxVoltageRating: 10,
  },
  "VLS3012CX-2R2M-1": {
    ftype: "simple_inductor",
    inductance: "2.2uH",
    maxCurrentRating: 2.55,
  },
  "MSS1278-223MLD": {
    ftype: "simple_inductor",
    inductance: "22uH",
    maxCurrentRating: 4,
  },
  "XEL4030-102MEC": {
    ftype: "simple_inductor",
    inductance: "1uH",
    maxCurrentRating: 8.4,
  },
  CRCW0603475KFKEA: { ftype: "simple_resistor", resistance: 475e3 },
  CRCW06035K90FKEA: { ftype: "simple_resistor", resistance: 5.9e3 },
  CRCW0603499KFKEA: { ftype: "simple_resistor", resistance: 499e3 },
  CRCW06031M21FKEA: { ftype: "simple_resistor", resistance: 1.21e6 },
  CRCW0603383KFKEA: { ftype: "simple_resistor", resistance: 383e3 },
  CRCW0603100KFKEA: { ftype: "simple_resistor", resistance: 100e3 },
  CRCW060310K0FKEA: { ftype: "simple_resistor", resistance: 10e3 },
  CRCW06033K24FKEA: { ftype: "simple_resistor", resistance: 3.24e3 },
  CRCW0603732KFKEA: { ftype: "simple_resistor", resistance: 732e3 },
  CRCW0603100RFKEA: { ftype: "simple_resistor", resistance: 100 },
  B340A: { ftype: "simple_diode" },
}

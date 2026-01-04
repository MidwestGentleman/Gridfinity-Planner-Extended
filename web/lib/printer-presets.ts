export interface PrinterPreset {
  manufacturer: string;
  model: string;
  printableArea: [number, number, number]; // [width, depth, height] in mm
}

export const PRINTER_PRESETS: PrinterPreset[] = [
  { manufacturer: 'Bambu Lab', model: 'H2S Large Format', printableArea: [340, 320, 340] },
  { manufacturer: 'Bambu Lab', model: 'P2S / X1C / P1S / A1', printableArea: [256, 256, 256] },
  { manufacturer: 'Bambu Lab', model: 'A1 Mini', printableArea: [180, 180, 180] },
  { manufacturer: 'Creality', model: 'K2 Plus', printableArea: [350, 350, 350] },
  { manufacturer: 'Creality', model: 'K1 Max', printableArea: [300, 300, 300] },
  { manufacturer: 'Creality', model: 'Ender 3 V3 SE', printableArea: [220, 220, 250] },
  { manufacturer: 'Prusa', model: 'CORE One', printableArea: [250, 210, 220] },
  { manufacturer: 'Prusa', model: 'MK4S / MK3S+', printableArea: [250, 210, 210] },
  { manufacturer: 'Elegoo', model: 'Centauri Carbon', printableArea: [256, 256, 256] },
  { manufacturer: 'Flashforge', model: 'Adventurer 5M Pro', printableArea: [220, 220, 220] },
  { manufacturer: 'Anycubic', model: 'Kobra 3 Max', printableArea: [420, 420, 500] },
  { manufacturer: 'Sovol', model: 'SV08 Max', printableArea: [600, 600, 600] },
  { manufacturer: 'CreatBot', model: 'D1000 Pro HS (Industrial)', printableArea: [1000, 1000, 1000] },
];

export const CUSTOM_PRINTER_ID = 'custom';

export function getPrinterDisplayName(preset: PrinterPreset): string {
  return `${preset.manufacturer} ${preset.model}`;
}

export function getPrinterSelectOptions() {
  return [
    ...PRINTER_PRESETS.map((preset) => ({
      value: `${preset.manufacturer}|${preset.model}`,
      label: getPrinterDisplayName(preset),
      preset,
    })),
    {
      value: CUSTOM_PRINTER_ID,
      label: 'Custom',
      preset: null as PrinterPreset | null,
    },
  ];
}


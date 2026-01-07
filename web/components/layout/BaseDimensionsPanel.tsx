'use client';

import { useState, useEffect, useMemo } from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import {
  layoutSceneAtom,
  layoutUpdateBaseplateAtom,
  GRID_UNIT_MM,
  layoutMeasurementUnitAtom,
  layoutRecalcPlacementsAtom,
} from '@/lib/layout-state-separate';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import {
  PRINTER_PRESETS,
  CUSTOM_PRINTER_ID,
  getPrinterSelectOptions,
} from '@/lib/printer-presets';

export default function BaseDimensionsPanel() {
  const scene = useAtomValue(layoutSceneAtom);
  const updateBaseplate = useSetAtom(layoutUpdateBaseplateAtom);
  const setMeasurementUnit = useSetAtom(layoutMeasurementUnitAtom);
  const recalcPlacements = useSetAtom(layoutRecalcPlacementsAtom);
  const {
    gridSize,
    maxPrinterSize,
    parameters,
    baseSizeMm,
    measurementUnit,
    maxPrintableGrid,
  } = scene.baseplate;
  const [baseWidthInput, setBaseWidthInput] = useState<string>('');
  const [baseDepthInput, setBaseDepthInput] = useState<string>('');
  const [gridWidthInput, setGridWidthInput] = useState<string>('');
  const [gridDepthInput, setGridDepthInput] = useState<string>('');

  // Find current printer preset or default to custom
  const findCurrentPrinter = () => {
    const match = PRINTER_PRESETS.find(
      (p) =>
        p.printableArea[0] === maxPrinterSize[0] &&
        p.printableArea[1] === maxPrinterSize[1]
    );
    return match ? `${match.manufacturer}|${match.model}` : CUSTOM_PRINTER_ID;
  };

  const [selectedPrinter, setSelectedPrinter] = useState<string>(
    findCurrentPrinter()
  );
  const [showCustomInputs, setShowCustomInputs] = useState(
    selectedPrinter === CUSTOM_PRINTER_ID
  );

  // Update when maxPrinterSize changes externally
  useEffect(() => {
    const current = findCurrentPrinter();
    setSelectedPrinter(current);
    setShowCustomInputs(current === CUSTOM_PRINTER_ID);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [maxPrinterSize]);

  // Helpers
  const mmPerInch = 25.4;
  const displayUnit = measurementUnit;
  const fromDisplay = (val: number) =>
    displayUnit === 'inches' ? val * mmPerInch : val;

  const baseWidthDisplay = useMemo(() => {
    return displayUnit === 'inches'
      ? Number((baseSizeMm.width / mmPerInch).toFixed(3))
      : baseSizeMm.width;
  }, [baseSizeMm.width, displayUnit, mmPerInch]);
  const baseDepthDisplay = useMemo(() => {
    return displayUnit === 'inches'
      ? Number((baseSizeMm.depth / mmPerInch).toFixed(3))
      : baseSizeMm.depth;
  }, [baseSizeMm.depth, displayUnit, mmPerInch]);

  // Keep local input strings in sync when base or unit changes
  useEffect(() => {
    setBaseWidthInput(baseWidthDisplay ? baseWidthDisplay.toString() : '');
    setBaseDepthInput(baseDepthDisplay ? baseDepthDisplay.toString() : '');
    // Only resync when unit changes to avoid overwriting user entry after blur
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [measurementUnit]);

  // Keep grid size inputs in sync with actual grid size
  useEffect(() => {
    setGridWidthInput(gridSize[0] ? gridSize[0].toFixed(1) : '');
    setGridDepthInput(gridSize[1] ? gridSize[1].toFixed(1) : '');
  }, [gridSize]);

  const updateBaseSize = (widthMm: number, depthMm: number) => {
    // snap base to grid units (down to nearest 0.5) for grid sizing, but do not restrict planning to printer
    const toGridUnits = (mm: number) =>
      Math.max(0.5, Math.floor((mm / GRID_UNIT_MM) * 2) / 2);

    const gridWidthUnits = toGridUnits(widthMm);
    const gridDepthUnits = toGridUnits(depthMm);
    const snappedWidthMm = gridWidthUnits * GRID_UNIT_MM;
    const snappedDepthMm = gridDepthUnits * GRID_UNIT_MM;

    const widthWhole = Math.floor(gridWidthUnits);
    const widthRemainderMm = Math.max(
      0,
      (gridWidthUnits - widthWhole) * GRID_UNIT_MM
    );
    const depthWhole = Math.floor(gridDepthUnits);
    const depthRemainderMm = Math.max(
      0,
      (gridDepthUnits - depthWhole) * GRID_UNIT_MM
    );

    const newParams = {
      ...parameters,
      Width: [widthWhole, widthRemainderMm] as [number, number],
      Depth: [depthWhole, depthRemainderMm] as [number, number],
    };

    updateBaseplate({
      parameters: newParams,
      gridSize: [gridWidthUnits, gridDepthUnits],
      baseSizeMm: { width: snappedWidthMm, depth: snappedDepthMm },
    });
    recalcPlacements();
  };

  const handlePrinterChange = (value: string) => {
    setSelectedPrinter(value);

    if (value === CUSTOM_PRINTER_ID) {
      setShowCustomInputs(true);
      // Keep current values
    } else {
      setShowCustomInputs(false);
      // Extract manufacturer and model
      const [manufacturer, ...modelParts] = value.split('|');
      const model = modelParts.join('|');
      const preset = PRINTER_PRESETS.find(
        (p) => p.manufacturer === manufacturer && p.model === model
      );

      if (preset) {
        const newSize: [number, number] = [
          preset.printableArea[0],
          preset.printableArea[1],
        ];
        updateBaseplate({
          maxPrinterSize: newSize,
          maxPrintableGrid: [
            Math.max(1, Math.floor(newSize[0] / GRID_UNIT_MM)),
            Math.max(1, Math.floor(newSize[1] / GRID_UNIT_MM)),
          ],
        });
        recalcPlacements();
      }
    }
  };

  const handleMaxPrinterSizeChange = (
    axis: 'width' | 'depth',
    value: number
  ) => {
    const newSize: [number, number] = [...maxPrinterSize];
    if (axis === 'width') {
      newSize[0] = Math.max(GRID_UNIT_MM, value);
    } else {
      newSize[1] = Math.max(GRID_UNIT_MM, value);
    }
    updateBaseplate({ maxPrinterSize: newSize });
    // Switch to custom if manually changed
    if (selectedPrinter !== CUSTOM_PRINTER_ID) {
      setSelectedPrinter(CUSTOM_PRINTER_ID);
      setShowCustomInputs(true);
    }
    recalcPlacements();
  };

  const handleGridSizeChange = (axis: 'width' | 'depth', value: number) => {
    // Support half units (0.5 increments); grid edits do NOT change base
    // Round down to nearest 0.5 unit (e.g., 6.1234 → 6, 6.75 → 6.5)
    const newSize: [number, number] = [...gridSize];
    if (axis === 'width') {
      const floored = Math.floor(value * 2) / 2;
      newSize[0] = Math.max(0.5, floored);
    } else {
      const floored = Math.floor(value * 2) / 2;
      newSize[1] = Math.max(0.5, floored);
    }

    // Update baseplate parameters to match grid-only
    const newParams = { ...parameters };
    newParams.Width = [Math.floor(newSize[0]), (newSize[0] % 1) * GRID_UNIT_MM];
    newParams.Depth = [Math.floor(newSize[1]), (newSize[1] % 1) * GRID_UNIT_MM];

    updateBaseplate({
      gridSize: newSize,
      parameters: newParams,
    });
    recalcPlacements();
  };

  const gridWidthMM = gridSize[0] * GRID_UNIT_MM;
  const gridDepthMM = gridSize[1] * GRID_UNIT_MM;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Base Dimensions</CardTitle>
        <CardDescription>Base size, printer, printable grid</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Unit Toggle */}
        <div className="flex items-center justify-between">
          <Label className="text-base font-semibold">Units</Label>
          <div className="flex items-center gap-2 text-sm">
            <span
              className={
                measurementUnit === 'mm'
                  ? 'font-medium'
                  : 'text-muted-foreground'
              }
            >
              mm
            </span>
            <Switch
              checked={measurementUnit === 'inches'}
              onCheckedChange={(checked) => {
                const next = checked ? 'inches' : 'mm';
                setMeasurementUnit(next);
                updateBaseplate({ measurementUnit: next });
              }}
            />
            <span
              className={
                measurementUnit === 'inches'
                  ? 'font-medium'
                  : 'text-muted-foreground'
              }
            >
              inches
            </span>
          </div>
        </div>

        <Separator />

        {/* Base size */}
        <div className="space-y-3">
          <Label className="text-base font-semibold">Base Size</Label>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="base-width">Width ({displayUnit})</Label>
              <Input
                id="base-width"
                type="number"
                min={0}
                step={displayUnit === 'mm' ? '1' : '0.001'}
                value={baseWidthInput}
                onChange={(e) => setBaseWidthInput(e.target.value)}
                onBlur={() => {
                  const raw = baseWidthInput;
                  const val = parseFloat(raw);
                  if (Number.isNaN(val)) {
                    setBaseWidthInput(baseWidthDisplay.toString());
                    return;
                  }
                  const mm = fromDisplay(val);
                  updateBaseSize(mm, baseSizeMm.depth);
                }}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="base-depth">Depth ({displayUnit})</Label>
              <Input
                id="base-depth"
                type="number"
                min={0}
                step={displayUnit === 'mm' ? '1' : '0.001'}
                value={baseDepthInput}
                onChange={(e) => setBaseDepthInput(e.target.value)}
                onBlur={() => {
                  const raw = baseDepthInput;
                  const val = parseFloat(raw);
                  if (Number.isNaN(val)) {
                    setBaseDepthInput(baseDepthDisplay.toString());
                    return;
                  }
                  const mm = fromDisplay(val);
                  updateBaseSize(baseSizeMm.width, mm);
                }}
              />
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            Grid size (snaps down to 0.5 units): {gridSize[0].toFixed(1)} ×{' '}
            {gridSize[1].toFixed(1)} units
          </p>
        </div>

        <Separator />

        {/* Printer Selection */}
        <div className="space-y-3">
          <Label className="text-base font-semibold">3D Printer</Label>
          <Select value={selectedPrinter} onValueChange={handlePrinterChange}>
            <SelectTrigger>
              <SelectValue placeholder="Select a printer" />
            </SelectTrigger>
            <SelectContent>
              {getPrinterSelectOptions().map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Custom Input Fields */}
          {showCustomInputs && (
            <div className="space-y-3 pt-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="max-width">Width (mm)</Label>
                  <Input
                    id="max-width"
                    type="number"
                    min={GRID_UNIT_MM}
                    step="1"
                    value={maxPrinterSize[0]}
                    onChange={(e) =>
                      handleMaxPrinterSizeChange(
                        'width',
                        parseFloat(e.target.value) || GRID_UNIT_MM
                      )
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="max-depth">Depth (mm)</Label>
                  <Input
                    id="max-depth"
                    type="number"
                    min={GRID_UNIT_MM}
                    step="1"
                    value={maxPrinterSize[1] === 0 ? '' : maxPrinterSize[1]}
                    onChange={(e) => {
                      const value = e.target.value;
                      handleMaxPrinterSizeChange(
                        'depth',
                        value === ''
                          ? GRID_UNIT_MM
                          : parseFloat(value) || GRID_UNIT_MM
                      );
                    }}
                  />
                </div>
              </div>
            </div>
          )}

          <p className="text-xs text-muted-foreground">
            Max printable area: {maxPrinterSize[0]} × {maxPrinterSize[1]} mm
          </p>
        </div>

        <Separator />

        {/* Max printable grid - only show when custom printer is selected */}
        {showCustomInputs && (
          <>
            <div className="space-y-3">
              <Label className="text-base font-semibold">
                Max Printable Grid
              </Label>
              <p className="text-xs text-muted-foreground">
                Used for color coding print batches (does not restrict grid
                size)
              </p>
              <div className="grid grid-cols-[1fr,auto,1fr] items-center gap-2 w-fit">
                <Input
                  type="number"
                  min={1}
                  value={maxPrintableGrid[0]}
                  onChange={(e) => {
                    const val = Math.max(1, Number(e.target.value) || 1);
                    updateBaseplate({
                      maxPrintableGrid: [val, maxPrintableGrid[1]],
                    });
                    recalcPlacements();
                  }}
                  className="w-20"
                />
                <span className="text-muted-foreground">×</span>
                <Input
                  type="number"
                  min={1}
                  value={maxPrintableGrid[1]}
                  onChange={(e) => {
                    const val = Math.max(1, Number(e.target.value) || 1);
                    updateBaseplate({
                      maxPrintableGrid: [maxPrintableGrid[0], val],
                    });
                    recalcPlacements();
                  }}
                  className="w-20"
                />
              </div>
            </div>
            <Separator />
          </>
        )}

        {/* Grid Size */}
        <div className="space-y-3">
          <Label className="text-base font-semibold">Grid Size</Label>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="grid-width">Width (units)</Label>
              <Input
                id="grid-width"
                type="number"
                min="0.5"
                step="0.5"
                value={gridWidthInput}
                onChange={(e) => {
                  const value = e.target.value;
                  setGridWidthInput(value); // Allow free typing
                }}
                onBlur={(e) => {
                  const value = e.target.value;
                  if (value === '') {
                    handleGridSizeChange('width', 0.5);
                  } else {
                    const numValue = parseFloat(value);
                    if (!isNaN(numValue)) {
                      // Round down to nearest 0.5 unit (e.g., 6.1234 → 6, 6.75 → 6.5)
                      const rounded = Math.floor(numValue * 2) / 2;
                      handleGridSizeChange('width', Math.max(0.5, rounded));
                    }
                  }
                }}
              />
              <p className="text-xs text-muted-foreground">
                {gridWidthMM.toFixed(1)} mm
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="grid-depth">Depth (units)</Label>
              <Input
                id="grid-depth"
                type="number"
                min="0.5"
                step="0.5"
                value={gridDepthInput}
                onChange={(e) => {
                  const value = e.target.value;
                  setGridDepthInput(value); // Allow free typing
                }}
                onBlur={(e) => {
                  const value = e.target.value;
                  if (value === '') {
                    handleGridSizeChange('depth', 0.5);
                  } else {
                    const numValue = parseFloat(value);
                    if (!isNaN(numValue)) {
                      // Round down to nearest 0.5 unit (e.g., 6.1234 → 6, 6.75 → 6.5)
                      const rounded = Math.floor(numValue * 2) / 2;
                      handleGridSizeChange('depth', Math.max(0.5, rounded));
                    }
                  }
                }}
              />
              <p className="text-xs text-muted-foreground">
                {gridDepthMM.toFixed(1)} mm
              </p>
            </div>
          </div>
        </div>

        <Separator />
      </CardContent>
    </Card>
  );
}

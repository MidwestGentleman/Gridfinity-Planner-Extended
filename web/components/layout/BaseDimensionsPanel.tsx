'use client';

import { useState, useEffect } from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { layoutSceneAtom, layoutUpdateBaseplateAtom, GRID_UNIT_MM } from '@/lib/layout-state-separate';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
import { PRINTER_PRESETS, CUSTOM_PRINTER_ID, getPrinterSelectOptions, getPrinterDisplayName } from '@/lib/printer-presets';

export default function BaseDimensionsPanel() {
  const scene = useAtomValue(layoutSceneAtom);
  const updateBaseplate = useSetAtom(layoutUpdateBaseplateAtom);
  const { gridSize, maxPrinterSize, parameters } = scene.baseplate;

  // Find current printer preset or default to custom
  const findCurrentPrinter = () => {
    const match = PRINTER_PRESETS.find(
      (p) => p.printableArea[0] === maxPrinterSize[0] && p.printableArea[1] === maxPrinterSize[1]
    );
    return match ? `${match.manufacturer}|${match.model}` : CUSTOM_PRINTER_ID;
  };

  const [selectedPrinter, setSelectedPrinter] = useState<string>(findCurrentPrinter());
  const [showCustomInputs, setShowCustomInputs] = useState(selectedPrinter === CUSTOM_PRINTER_ID);

  // Update when maxPrinterSize changes externally
  useEffect(() => {
    const current = findCurrentPrinter();
    setSelectedPrinter(current);
    setShowCustomInputs(current === CUSTOM_PRINTER_ID);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [maxPrinterSize]);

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
        const newSize: [number, number] = [preset.printableArea[0], preset.printableArea[1]];
        updateBaseplate({ maxPrinterSize: newSize });
      }
    }
  };

  const handleMaxPrinterSizeChange = (axis: 'width' | 'depth', value: number) => {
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
  };

  const handleGridSizeChange = (axis: 'width' | 'depth', value: number) => {
    const maxWidth = Math.floor(maxPrinterSize[0] / GRID_UNIT_MM);
    const maxDepth = Math.floor(maxPrinterSize[1] / GRID_UNIT_MM);
    
    const newSize: [number, number] = [...gridSize];
    if (axis === 'width') {
      newSize[0] = Math.max(1, Math.min(maxWidth, Math.floor(value)));
    } else {
      newSize[1] = Math.max(1, Math.min(maxDepth, Math.floor(value)));
    }
    
    // Update baseplate parameters to match
    const newParams = { ...parameters };
    newParams.Width = [newSize[0], 0];
    newParams.Depth = [newSize[1], 0];
    
    updateBaseplate({ 
      gridSize: newSize,
      parameters: newParams,
    });
  };

  const gridWidthMM = gridSize[0] * GRID_UNIT_MM;
  const gridDepthMM = gridSize[1] * GRID_UNIT_MM;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Base Dimensions</CardTitle>
        <CardDescription>Set your grid size and printer limits</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Printer Selection */}
        <div className="space-y-3">
          <Label className="text-base font-semibold">3D Printer</Label>
          <p className="text-sm text-muted-foreground">
            Select your 3D printer or choose custom
          </p>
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
                    onChange={(e) => handleMaxPrinterSizeChange('width', parseFloat(e.target.value) || GRID_UNIT_MM)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="max-depth">Depth (mm)</Label>
                  <Input
                    id="max-depth"
                    type="number"
                    min={GRID_UNIT_MM}
                    step="1"
                    value={maxPrinterSize[1]}
                    onChange={(e) => handleMaxPrinterSizeChange('depth', parseFloat(e.target.value) || GRID_UNIT_MM)}
                  />
                </div>
              </div>
            </div>
          )}

          <p className="text-xs text-muted-foreground">
            Max grid: {Math.floor(maxPrinterSize[0] / GRID_UNIT_MM)} × {Math.floor(maxPrinterSize[1] / GRID_UNIT_MM)} units
          </p>
        </div>

        <Separator />

        {/* Grid Size */}
        <div className="space-y-3">
          <Label className="text-base font-semibold">Grid Size</Label>
          <p className="text-sm text-muted-foreground">
            Set the size of your baseplate grid
          </p>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="grid-width">Width (units)</Label>
              <Input
                id="grid-width"
                type="number"
                min="1"
                max={Math.floor(maxPrinterSize[0] / GRID_UNIT_MM)}
                step="1"
                value={gridSize[0]}
                onChange={(e) => handleGridSizeChange('width', parseFloat(e.target.value) || 1)}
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
                min="1"
                max={Math.floor(maxPrinterSize[1] / GRID_UNIT_MM)}
                step="1"
                value={gridSize[1]}
                onChange={(e) => handleGridSizeChange('depth', parseFloat(e.target.value) || 1)}
              />
              <p className="text-xs text-muted-foreground">
                {gridDepthMM.toFixed(1)} mm
              </p>
            </div>
          </div>
        </div>

        <Separator />

        {/* Grid Info */}
        <div className="space-y-2">
          <Label className="text-base font-semibold">Grid Info</Label>
          <div className="text-sm space-y-1">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Total Grid Units:</span>
              <span className="font-medium">{gridSize[0] * gridSize[1]}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Total Size:</span>
              <span className="font-medium">{gridWidthMM.toFixed(1)} × {gridDepthMM.toFixed(1)} mm</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Available Space:</span>
              <span className="font-medium">
                {((maxPrinterSize[0] - gridWidthMM) / 2).toFixed(1)} mm margin
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}


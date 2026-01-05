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
import { Switch } from '@/components/ui/switch';
import { calculateDrawerFit } from '@/lib/drawer-calculator';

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
    const maxWidth = maxPrinterSize[0] / GRID_UNIT_MM;
    const maxDepth = maxPrinterSize[1] / GRID_UNIT_MM;
    
    // Support half units (0.5 increments)
    const newSize: [number, number] = [...gridSize];
    if (axis === 'width') {
      // Round to nearest 0.5, clamp between 0.5 and maxWidth
      const rounded = Math.round(value * 2) / 2;
      newSize[0] = Math.max(0.5, Math.min(maxWidth, rounded));
    } else {
      const rounded = Math.round(value * 2) / 2;
      newSize[1] = Math.max(0.5, Math.min(maxDepth, rounded));
    }
    
    // Update baseplate parameters to match
    const newParams = { ...parameters };
    newParams.Width = [Math.floor(newSize[0]), (newSize[0] % 1) * GRID_UNIT_MM];
    newParams.Depth = [Math.floor(newSize[1]), (newSize[1] % 1) * GRID_UNIT_MM];
    
    updateBaseplate({ 
      gridSize: newSize,
      parameters: newParams,
    });
  };

  const gridWidthMM = gridSize[0] * GRID_UNIT_MM;
  const gridDepthMM = gridSize[1] * GRID_UNIT_MM;
  const drawerSize = scene.baseplate.drawerSize || { enabled: false, unit: 'mm' as const, width: 0, depth: 0 };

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
                    value={maxPrinterSize[1] === 0 ? '' : maxPrinterSize[1]}
                    onChange={(e) => {
                      const value = e.target.value;
                      handleMaxPrinterSizeChange('depth', value === '' ? GRID_UNIT_MM : (parseFloat(value) || GRID_UNIT_MM));
                    }}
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
            Set the size of your baseplate grid (supports half units)
          </p>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="grid-width">Width (units)</Label>
              <Input
                id="grid-width"
                type="number"
                min="0.5"
                max={maxPrinterSize[0] / GRID_UNIT_MM}
                step="0.5"
                value={gridSize[0] === 0 ? '' : gridSize[0]}
                onChange={(e) => {
                  const value = e.target.value;
                  handleGridSizeChange('width', value === '' ? 0.5 : (parseFloat(value) || 0.5));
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
                max={maxPrinterSize[1] / GRID_UNIT_MM}
                step="0.5"
                value={gridSize[1] === 0 ? '' : gridSize[1]}
                onChange={(e) => {
                  const value = e.target.value;
                  handleGridSizeChange('depth', value === '' ? 0.5 : (parseFloat(value) || 0.5));
                }}
              />
              <p className="text-xs text-muted-foreground">
                {gridDepthMM.toFixed(1)} mm
              </p>
            </div>
          </div>
        </div>

        <Separator />

        {/* Drawer Sizing */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-base font-semibold">Drawer Size</Label>
              <p className="text-sm text-muted-foreground">
                Compare grid to drawer dimensions
              </p>
            </div>
            <Switch
              checked={drawerSize.enabled}
              onCheckedChange={(checked) => {
                updateBaseplate({
                  drawerSize: {
                    ...drawerSize,
                    enabled: checked,
                  },
                });
              }}
            />
          </div>

          {drawerSize.enabled && (
            <div className="space-y-3 pt-2">
              {/* Unit Toggle */}
              <div className="flex items-center gap-2">
                <Label className="text-sm">Unit:</Label>
                <Select
                  value={drawerSize.unit}
                  onValueChange={(value: 'mm' | 'inches') => {
                    updateBaseplate({
                      drawerSize: {
                        ...drawerSize,
                        unit: value,
                      },
                    });
                  }}
                >
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="mm">mm</SelectItem>
                    <SelectItem value="inches">inches</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Drawer Dimensions */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="drawer-width">Width ({drawerSize.unit})</Label>
                  <Input
                    id="drawer-width"
                    type="number"
                    min="0"
                    step={drawerSize.unit === 'mm' ? '1' : '0.1'}
                    value={drawerSize.width === 0 ? '' : drawerSize.width}
                    onChange={(e) => {
                      const value = e.target.value;
                      updateBaseplate({
                        drawerSize: {
                          ...drawerSize,
                          width: value === '' ? 0 : (parseFloat(value) || 0),
                        },
                      });
                    }}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="drawer-depth">Depth ({drawerSize.unit})</Label>
                  <Input
                    id="drawer-depth"
                    type="number"
                    min="0"
                    step={drawerSize.unit === 'mm' ? '1' : '0.1'}
                    value={drawerSize.depth === 0 ? '' : drawerSize.depth}
                    onChange={(e) => {
                      const value = e.target.value;
                      updateBaseplate({
                        drawerSize: {
                          ...drawerSize,
                          depth: value === '' ? 0 : (parseFloat(value) || 0),
                        },
                      });
                    }}
                  />
                </div>
              </div>

              {/* Drawer Calculation Info */}
              {drawerSize.width > 0 && drawerSize.depth > 0 && (
                <div className="pt-2 space-y-2 text-sm">
                  {(() => {
                    const calc = calculateDrawerFit(
                      drawerSize.width,
                      drawerSize.depth,
                      drawerSize.unit,
                      false
                    );
                    const drawerWidthMM = calc.drawerWidthMM;
                    const drawerDepthMM = calc.drawerDepthMM;
                    return (
                      <>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Drawer Size:</span>
                          <span className="font-medium">
                            {drawerWidthMM.toFixed(1)} × {drawerDepthMM.toFixed(1)} mm
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Grid Size:</span>
                          <span className="font-medium">
                            {gridWidthMM.toFixed(1)} × {gridDepthMM.toFixed(1)} mm
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Difference:</span>
                          <span className="font-medium">
                            {(drawerWidthMM - gridWidthMM).toFixed(1)} × {(drawerDepthMM - gridDepthMM).toFixed(1)} mm
                          </span>
                        </div>
                      </>
                    );
                  })()}
                </div>
              )}
            </div>
          )}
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


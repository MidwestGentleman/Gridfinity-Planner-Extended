'use client';

import { useState, useEffect, useMemo } from 'react';
import { BaseplateParameters } from '@/lib/types';
import { validateBaseplateParameters, ValidationError } from '@/lib/validation';
import { calculateDrawerFit } from '@/lib/drawer-calculator';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { AlertCircle, Info, Lightbulb } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

interface BaseplateFormProps {
  parameters: BaseplateParameters;
  onParametersChange: (params: BaseplateParameters) => void;
}

export default function BaseplateForm({
  parameters,
  onParametersChange,
}: BaseplateFormProps) {
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);

  // Validate parameters whenever they change
  useEffect(() => {
    const errors = validateBaseplateParameters(parameters);
    setValidationErrors(errors);
  }, [parameters]);

  const updateParameter = <K extends keyof BaseplateParameters>(
    key: K,
    value: BaseplateParameters[K]
  ) => {
    onParametersChange({ ...parameters, [key]: value });
  };

  // Helper to handle number input changes - allows empty string for clearing
  const handleNumberChange = (
    value: string,
    callback: (num: number) => void
  ) => {
    if (value === '' || value === '-') {
      callback(0);
    } else {
      const num = parseFloat(value);
      if (!isNaN(num)) {
        callback(num);
      }
    }
  };

  const getFieldError = (fieldName: string): string | undefined => {
    return validationErrors.find(e => e.field === fieldName)?.message;
  };

  const hasErrors = validationErrors.length > 0;

  // Calculate drawer fit suggestions
  const drawerCalculation = useMemo(() => {
    if (!parameters.drawer_sizing_enabled || parameters.drawer_width <= 0 || parameters.drawer_depth <= 0) {
      return null;
    }
    return calculateDrawerFit(
      parameters.drawer_width,
      parameters.drawer_depth,
      parameters.drawer_size_unit,
      parameters.center_in_drawer
    );
  }, [
    parameters.drawer_sizing_enabled,
    parameters.drawer_width,
    parameters.drawer_depth,
    parameters.drawer_size_unit,
    parameters.center_in_drawer,
  ]);

  // Apply drawer suggestions
  const applyDrawerSuggestions = () => {
    if (!drawerCalculation) return;
    
    updateParameter('Width', drawerCalculation.suggestedWidth);
    updateParameter('Depth', drawerCalculation.suggestedDepth);
    
    if (parameters.center_in_drawer) {
      // Update outer dimensions to match drawer size
      const drawerWidthMM = parameters.drawer_size_unit === 'inches' 
        ? parameters.drawer_width * 25.4 
        : parameters.drawer_width;
      const drawerDepthMM = parameters.drawer_size_unit === 'inches' 
        ? parameters.drawer_depth * 25.4 
        : parameters.drawer_depth;
      
      // Convert to grid units for outer dimensions
      updateParameter('outer_Width', [drawerWidthMM / 42, 0]);
      updateParameter('outer_Depth', [drawerDepthMM / 42, 0]);
      updateParameter('position_grid_in_outer_x', 'center');
      updateParameter('position_grid_in_outer_y', 'center');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Parameters</CardTitle>
        <CardDescription>Configure your Gridfinity Base Plate</CardDescription>
      </CardHeader>
      <CardContent>
        {hasErrors && (
          <Alert variant="destructive" className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Please fix {validationErrors.length} validation error{validationErrors.length > 1 ? 's' : ''} before generating.
            </AlertDescription>
          </Alert>
        )}
        <Tabs defaultValue="dimensions" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="dimensions">Dimensions</TabsTrigger>
            <TabsTrigger value="drawer">Drawer Fit</TabsTrigger>
            <TabsTrigger value="base">Base Options</TabsTrigger>
            <TabsTrigger value="connectors">Connectors</TabsTrigger>
          </TabsList>

          <TabsContent value="dimensions" className="space-y-4 mt-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Label htmlFor="Width">Width (42mm Units)</Label>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger>
                        <Info className="h-3 w-3 text-muted-foreground" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Width in Gridfinity units. 1 unit = 42mm. Minimum 0.5 units.</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
                <Input
                  id="Width"
                  type="number"
                  step="0.5"
                  min="0.5"
                  value={parameters.Width[0]}
                  onChange={(e) =>
                    updateParameter('Width', [parseFloat(e.target.value) || 0, parameters.Width[1]])
                  }
                  className={getFieldError('Width') ? 'border-destructive' : ''}
                />
                {getFieldError('Width') && (
                  <p className="text-xs text-destructive">{getFieldError('Width')}</p>
                )}
                <p className="text-xs text-muted-foreground">
                  {(parameters.Width[0] * 42 + parameters.Width[1]).toFixed(1)}mm
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="Depth">Depth (42mm Units)</Label>
                <Input
                  id="Depth"
                  type="number"
                  step="0.5"
                  min="0.5"
                  value={parameters.Depth[0] === 0 ? '' : parameters.Depth[0]}
                  onChange={(e) => {
                    handleNumberChange(e.target.value, (num) => {
                      updateParameter('Depth', [num, parameters.Depth[1]]);
                    });
                  }}
                />
                <p className="text-xs text-muted-foreground">
                  {((parameters.Depth[0] || 0) * 42 + (parameters.Depth[1] || 0)).toFixed(1)}mm
                </p>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t">
              <h4 className="font-medium">Plate Style</h4>
              <div className="space-y-2">
                <Label htmlFor="Base_Plate_Options">Base Plate Style</Label>
                <Select
                  value={parameters.Base_Plate_Options}
                  onValueChange={(value: 'default' | 'cnclaser') =>
                    updateParameter('Base_Plate_Options', value)
                  }
                >
                  <SelectTrigger id="Base_Plate_Options">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="default">Default (Efficient)</SelectItem>
                    <SelectItem value="cnclaser">CNC or Laser Cut</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="oversize_method">Oversize Method</Label>
                <Select
                  value={parameters.oversize_method}
                  onValueChange={(value: 'crop' | 'fill') =>
                    updateParameter('oversize_method', value)
                  }
                >
                  <SelectTrigger id="oversize_method">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="fill">Fill</SelectItem>
                    <SelectItem value="crop">Crop</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Label htmlFor="plate_corner_radius">Corner Radius (mm)</Label>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger>
                        <Info className="h-3 w-3 text-muted-foreground" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Corner radius for the plate. Maximum 3.75mm. Standard Gridfinity uses 3.75mm.</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
                <Input
                  id="plate_corner_radius"
                  type="number"
                  step="0.01"
                  min="0"
                  max="3.75"
                  value={parameters.plate_corner_radius === 0 ? '' : parameters.plate_corner_radius}
                  onChange={(e) => {
                    handleNumberChange(e.target.value, (num) => {
                      updateParameter('plate_corner_radius', num);
                    });
                  }}
                  className={getFieldError('plate_corner_radius') ? 'border-destructive' : ''}
                />
                {getFieldError('plate_corner_radius') && (
                  <p className="text-xs text-destructive">{getFieldError('plate_corner_radius')}</p>
                )}
              </div>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t">
              <h4 className="font-medium">Outer Dimensions (Optional)</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="outer_Width">Outer Width (42mm Units)</Label>
                  <Input
                    id="outer_Width"
                    type="number"
                    step="0.5"
                    min="0"
                    value={parameters.outer_Width[0] === 0 ? '' : parameters.outer_Width[0]}
                    onChange={(e) => {
                      handleNumberChange(e.target.value, (num) => {
                        updateParameter('outer_Width', [num, parameters.outer_Width[1]]);
                      });
                    }}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="outer_Depth">Outer Depth (42mm Units)</Label>
                  <Input
                    id="outer_Depth"
                    type="number"
                    step="0.5"
                    min="0"
                    value={parameters.outer_Depth[0] === 0 ? '' : parameters.outer_Depth[0]}
                    onChange={(e) => {
                      handleNumberChange(e.target.value, (num) => {
                        updateParameter('outer_Depth', [num, parameters.outer_Depth[1]]);
                      });
                    }}
                  />
                  <p className="text-xs text-muted-foreground">
                    {((parameters.outer_Depth[0] || 0) * 42 + (parameters.outer_Depth[1] || 0)).toFixed(1)}mm
                  </p>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="outer_Height">Outer Height (mm)</Label>
                <Input
                  id="outer_Height"
                  type="number"
                  step="0.1"
                  min="0"
                  value={parameters.outer_Height === 0 ? '' : parameters.outer_Height}
                  onChange={(e) => {
                    handleNumberChange(e.target.value, (num) => {
                      updateParameter('outer_Height', num);
                    });
                  }}
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="drawer" className="space-y-4 mt-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="drawer_sizing_enabled">Enable Drawer Sizing</Label>
                  <p className="text-sm text-muted-foreground">
                    Define your drawer size to calculate optimal grid fit
                  </p>
                </div>
                <Switch
                  id="drawer_sizing_enabled"
                  checked={parameters.drawer_sizing_enabled}
                  onCheckedChange={(checked) => {
                    // Batch all updates into a single call to avoid state conflicts
                    if (checked) {
                      // When enabling drawer sizing, set defaults: inches unit and center grid
                      onParametersChange({
                        ...parameters,
                        drawer_sizing_enabled: true,
                        drawer_size_unit: 'inches',
                        center_in_drawer: true,
                      });
                    } else {
                      updateParameter('drawer_sizing_enabled', false);
                    }
                  }}
                />
              </div>

              {parameters.drawer_sizing_enabled && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="drawer_size_unit">Unit</Label>
                    <Select
                      value={parameters.drawer_size_unit}
                      onValueChange={(value: 'mm' | 'inches') =>
                        updateParameter('drawer_size_unit', value)
                      }
                    >
                      <SelectTrigger id="drawer_size_unit">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="mm">Millimeters (mm)</SelectItem>
                        <SelectItem value="inches">Inches</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="drawer_width">Drawer Width ({parameters.drawer_size_unit})</Label>
                      <Input
                        id="drawer_width"
                        type="number"
                        step="0.1"
                        min="0"
                        value={parameters.drawer_width === 0 ? '' : parameters.drawer_width}
                        onChange={(e) => {
                          handleNumberChange(e.target.value, (num) => {
                            updateParameter('drawer_width', num);
                          });
                        }}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="drawer_depth">Drawer Depth ({parameters.drawer_size_unit})</Label>
                      <Input
                        id="drawer_depth"
                        type="number"
                        step="0.1"
                        min="0"
                        value={parameters.drawer_depth === 0 ? '' : parameters.drawer_depth}
                        onChange={(e) => {
                          handleNumberChange(e.target.value, (num) => {
                            updateParameter('drawer_depth', num);
                          });
                        }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t">
                    <div className="space-y-0.5">
                      <Label htmlFor="center_in_drawer">Center Grid in Drawer</Label>
                      <p className="text-sm text-muted-foreground">
                        Add thicker border to center the grid in the drawer. When enabled, uses only full grid units (no half-grid).
                      </p>
                    </div>
                    <Switch
                      id="center_in_drawer"
                      checked={parameters.center_in_drawer}
                      onCheckedChange={(checked) => updateParameter('center_in_drawer', checked)}
                    />
                  </div>

                  {parameters.center_in_drawer && (
                    <div className="flex items-center justify-between pt-2 border-t">
                      <div className="space-y-0.5">
                        <Label htmlFor="move_remainder_to_top">Move Remainder to Top</Label>
                        <p className="text-sm text-muted-foreground">
                          Place all depth remainder space at the top instead of centering. Only applies to depth measurement.
                        </p>
                      </div>
                      <Switch
                        id="move_remainder_to_top"
                        checked={parameters.move_remainder_to_top}
                        onCheckedChange={(checked) => updateParameter('move_remainder_to_top', checked)}
                      />
                    </div>
                  )}

                  {drawerCalculation && (
                    <div className="space-y-4 pt-4 border-t">
                      <div className="flex items-center gap-2">
                        <Lightbulb className="h-4 w-4 text-yellow-500" />
                        <h4 className="font-medium">Fit Analysis</h4>
                      </div>

                      <div className="space-y-2 text-sm">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-muted-foreground">Full Grid Units (Width)</p>
                            <p className="font-medium">{drawerCalculation.fullGridUnitsWidth} units</p>
                            <p className="text-xs text-muted-foreground">
                              Remaining: {drawerCalculation.remainingWidthMM.toFixed(1)}mm
                            </p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Full Grid Units (Depth)</p>
                            <p className="font-medium">{drawerCalculation.fullGridUnitsDepth} units</p>
                            <p className="text-xs text-muted-foreground">
                              Remaining: {drawerCalculation.remainingDepthMM.toFixed(1)}mm
                            </p>
                          </div>
                        </div>

                        {!parameters.center_in_drawer && (drawerCalculation.suggestedHalfGridWidth || drawerCalculation.suggestedHalfGridDepth) && (
                          <Alert className="bg-blue-50 border-blue-200">
                            <Lightbulb className="h-4 w-4 text-blue-600" />
                            <AlertDescription className="text-blue-900">
                              <p className="font-medium mb-2">Half-Grid Unit Suggestions:</p>
                              <p className="text-xs text-blue-700 mb-2">
                                (Only shown when "Center Grid in Drawer" is disabled)
                              </p>
                              <ul className="list-disc list-inside space-y-1">
                                {drawerCalculation.suggestedHalfGridWidth && (
                                  <li>
                                    Width: Use {drawerCalculation.suggestedWidth[0]} units 
                                    (adds 0.5 unit = 21mm to fill space)
                                  </li>
                                )}
                                {drawerCalculation.suggestedHalfGridDepth && (
                                  <li>
                                    Depth: Use {drawerCalculation.suggestedDepth[0]} units 
                                    (adds 0.5 unit = 21mm to fill space)
                                  </li>
                                )}
                              </ul>
                              <Button
                                onClick={applyDrawerSuggestions}
                                size="sm"
                                className="mt-2"
                              >
                                Apply Suggestions
                              </Button>
                            </AlertDescription>
                          </Alert>
                        )}

                        {/* Half-Grid Position Controls - Show when half-grid units are present */}
                        {parameters.drawer_sizing_enabled && (
                          <>
                            {/* Check if current Width has a half unit */}
                            {(() => {
                              // Check if Width or Depth has a half unit
                              // Half unit can be: [5.5, 0] (fractional grid units) or [5, 21] (21mm = half grid unit)
                              const HALF_GRID_MM = 21;
                              const hasHalfWidth = parameters.Width[0] % 1 !== 0 || parameters.Width[1] === HALF_GRID_MM;
                              const hasHalfDepth = parameters.Depth[0] % 1 !== 0 || parameters.Depth[1] === HALF_GRID_MM;
                              
                              if (!hasHalfWidth && !hasHalfDepth) return null;
                              
                              return (
                                <div className="space-y-3 pt-2 border-t">
                                  <Label className="text-sm font-semibold">Half-Grid Position</Label>
                                  <p className="text-xs text-muted-foreground">
                                    Choose where to place half-size rows/columns
                                  </p>
                                  <div className="grid grid-cols-2 gap-4">
                                    {hasHalfWidth && (
                                      <div className="space-y-2">
                                        <Label htmlFor="half_grid_position_width" className="text-xs">
                                          Width Half-Grid Position
                                        </Label>
                                        <Select
                                          value={parameters.half_grid_position_width}
                                          onValueChange={(value: 'left' | 'right') =>
                                            updateParameter('half_grid_position_width', value)
                                          }
                                        >
                                          <SelectTrigger id="half_grid_position_width">
                                            <SelectValue />
                                          </SelectTrigger>
                                          <SelectContent>
                                            <SelectItem value="left">Left</SelectItem>
                                            <SelectItem value="right">Right</SelectItem>
                                          </SelectContent>
                                        </Select>
                                      </div>
                                    )}
                                    {hasHalfDepth && (
                                      <div className="space-y-2">
                                        <Label htmlFor="half_grid_position_depth" className="text-xs">
                                          Depth Half-Grid Position
                                        </Label>
                                        <Select
                                          value={parameters.half_grid_position_depth}
                                          onValueChange={(value: 'top' | 'bottom') =>
                                            updateParameter('half_grid_position_depth', value)
                                          }
                                        >
                                          <SelectTrigger id="half_grid_position_depth">
                                            <SelectValue />
                                          </SelectTrigger>
                                          <SelectContent>
                                            <SelectItem value="bottom">Bottom</SelectItem>
                                            <SelectItem value="top">Top</SelectItem>
                                          </SelectContent>
                                        </Select>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              );
                            })()}
                          </>
                        )}

                        {parameters.center_in_drawer && drawerCalculation && (
                          <Alert className="bg-green-50 border-green-200">
                            <Info className="h-4 w-4 text-green-600" />
                            <AlertDescription className="text-green-900">
                              <p className="font-medium mb-1">Centering Configuration:</p>
                              <div className="text-sm space-y-1">
                                <p>
                                  <strong>Grid Size:</strong> {drawerCalculation.suggestedWidth[0]} × {drawerCalculation.suggestedDepth[0]} units
                                </p>
                                <p>
                                  <strong>Outer Frame:</strong> {drawerCalculation.outerWidthGrid.toFixed(2)} × {drawerCalculation.outerDepthGrid.toFixed(2)} units
                                </p>
                                <p>
                                  <strong>Border:</strong> {drawerCalculation.centeredBorderWidth.toFixed(1)}mm (width) × {drawerCalculation.centeredBorderDepth.toFixed(1)}mm (depth)
                                </p>
                                <p className="text-xs text-green-700 mt-2">
                                  The grid will be centered within the drawer with a border frame filling the remaining space.
                                </p>
                              </div>
                            </AlertDescription>
                          </Alert>
                        )}

                        {!drawerCalculation.suggestedHalfGridWidth && 
                         !drawerCalculation.suggestedHalfGridDepth && 
                         drawerCalculation.remainingWidthMM > 0 && 
                         drawerCalculation.remainingDepthMM > 0 && (
                          <Alert>
                            <Info className="h-4 w-4" />
                            <AlertDescription>
                              <p className="text-sm">
                                Remaining space is less than half a grid unit (21mm). 
                                Consider enabling centering to add a border.
                              </p>
                            </AlertDescription>
                          </Alert>
                        )}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </TabsContent>

          <TabsContent value="base" className="space-y-4 mt-4">
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="magnets">
                <AccordionTrigger>Magnets</AccordionTrigger>
                <AccordionContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="Enable_Magnets">Enable Magnets</Label>
                      <p className="text-sm text-muted-foreground">
                        Add magnet slots to the base plate corners
                      </p>
                    </div>
                    <Switch
                      id="Enable_Magnets"
                      checked={parameters.Enable_Magnets}
                      onCheckedChange={(checked) => updateParameter('Enable_Magnets', checked)}
                    />
                  </div>

                  {parameters.Enable_Magnets && (
                    <div className="space-y-4 ml-6">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="Magnet_Size_diameter">Magnet Diameter (mm)</Label>
                          <Input
                            id="Magnet_Size_diameter"
                            type="number"
                            step="0.1"
                            min="0"
                            value={parameters.Magnet_Size[0]}
                            onChange={(e) =>
                              updateParameter('Magnet_Size', [
                                parseFloat(e.target.value) || 0,
                                parameters.Magnet_Size[1],
                              ])
                            }
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="Magnet_Size_height">Magnet Height (mm)</Label>
                          <Input
                            id="Magnet_Size_height"
                            type="number"
                            step="0.1"
                            min="0"
                            value={parameters.Magnet_Size[1]}
                            onChange={(e) =>
                              updateParameter('Magnet_Size', [
                                parameters.Magnet_Size[0],
                                parseFloat(e.target.value) || 0,
                              ])
                            }
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="Magnet_Z_Offset">Magnet Z Offset (mm)</Label>
                          <Input
                            id="Magnet_Z_Offset"
                            type="number"
                            step="0.1"
                            value={parameters.Magnet_Z_Offset}
                            onChange={(e) =>
                              updateParameter('Magnet_Z_Offset', parseFloat(e.target.value) || 0)
                            }
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="Magnet_Top_Cover">Magnet Top Cover (mm)</Label>
                          <Input
                            id="Magnet_Top_Cover"
                            type="number"
                            step="0.1"
                            min="0"
                            value={parameters.Magnet_Top_Cover}
                            onChange={(e) =>
                              updateParameter('Magnet_Top_Cover', parseFloat(e.target.value) || 0)
                            }
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="screws">
                <AccordionTrigger>Screws</AccordionTrigger>
                <AccordionContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="Corner_Screw_Enabled">Corner Screws</Label>
                      <p className="text-sm text-muted-foreground">
                        Enable screws in the bin corners
                      </p>
                    </div>
                    <Switch
                      id="Corner_Screw_Enabled"
                      checked={parameters.Corner_Screw_Enabled}
                      onCheckedChange={(checked) => updateParameter('Corner_Screw_Enabled', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="Center_Screw_Enabled">Center Screw</Label>
                      <p className="text-sm text-muted-foreground">
                        Enable hold down screw in the center
                      </p>
                    </div>
                    <Switch
                      id="Center_Screw_Enabled"
                      checked={parameters.Center_Screw_Enabled}
                      onCheckedChange={(checked) => updateParameter('Center_Screw_Enabled', checked)}
                    />
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="weight">
                <AccordionTrigger>Weight</AccordionTrigger>
                <AccordionContent>
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="Enable_Weight">Enable Weight Cavity</Label>
                      <p className="text-sm text-muted-foreground">
                        Enable cavity to place frame weights
                      </p>
                    </div>
                    <Switch
                      id="Enable_Weight"
                      checked={parameters.Enable_Weight}
                      onCheckedChange={(checked) => updateParameter('Enable_Weight', checked)}
                    />
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </TabsContent>

          <TabsContent value="connectors" className="space-y-4 mt-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="Connector_Clip_Enabled">Connector Clips</Label>
                  <p className="text-sm text-muted-foreground">
                    Enable connector clips for joining plates
                  </p>
                </div>
                <Switch
                  id="Connector_Clip_Enabled"
                  checked={parameters.Connector_Clip_Enabled}
                  onCheckedChange={(checked) => updateParameter('Connector_Clip_Enabled', checked)}
                />
              </div>

              {parameters.Connector_Clip_Enabled && (
                <div className="grid grid-cols-2 gap-4 ml-6">
                  <div className="space-y-2">
                    <Label htmlFor="Connector_Clip_Size">Clip Size (mm)</Label>
                    <Input
                      id="Connector_Clip_Size"
                      type="number"
                      step="0.1"
                      min="0"
                      value={parameters.Connector_Clip_Size}
                      onChange={(e) =>
                        updateParameter('Connector_Clip_Size', parseFloat(e.target.value) || 0)
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="Connector_Clip_Tolerance">Clip Tolerance (mm)</Label>
                    <Input
                      id="Connector_Clip_Tolerance"
                      type="number"
                      step="0.01"
                      min="0"
                      value={parameters.Connector_Clip_Tolerance}
                      onChange={(e) =>
                        updateParameter('Connector_Clip_Tolerance', parseFloat(e.target.value) || 0)
                      }
                    />
                  </div>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}


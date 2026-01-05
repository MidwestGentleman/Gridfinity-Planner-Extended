'use client';

import { useMemo } from 'react';
import {
  ModelType,
  ModelParameters,
  BasicCupParameters,
  BaseplateParameters,
  TrayParameters,
  ItemHolderParameters,
  DrawersParameters,
  SilverwareParameters,
} from '@/lib/types';
import { MODEL_TYPES } from '@/lib/models';
import { validateParameters, ValidationError } from '@/lib/validation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
import { AlertCircle, Info } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

import BaseplateForm from './BaseplateForm';
import TrayForm from './TrayForm';
import ItemHolderForm from './ItemHolderForm';
import DrawersForm from './DrawersForm';
import SilverwareForm from './SilverwareForm';

interface ParameterFormProps {
  modelType: ModelType;
  parameters: ModelParameters;
  onParametersChange: (params: ModelParameters) => void;
}

export default function ParameterForm({
  modelType,
  parameters,
  onParametersChange,
}: ParameterFormProps) {
  // Compute validation errors using useMemo (only for basic_cup)
  const validationErrors = useMemo<ValidationError[]>(() => {
    if (modelType === 'basic_cup') {
      return validateParameters(modelType, parameters);
    }
    return [];
  }, [parameters, modelType]);

  // Route to appropriate form component
  if (modelType === 'baseplate') {
    return (
      <BaseplateForm
        parameters={parameters as BaseplateParameters}
        onParametersChange={(params) => onParametersChange(params)}
      />
    );
  }

  if (modelType === 'tray') {
    return (
      <TrayForm
        parameters={parameters as TrayParameters}
        onParametersChange={(params) => onParametersChange(params)}
      />
    );
  }

  if (modelType === 'item_holder') {
    return (
      <ItemHolderForm
        parameters={parameters as ItemHolderParameters}
        onParametersChange={(params) => onParametersChange(params)}
      />
    );
  }

  if (modelType === 'drawers') {
    return (
      <DrawersForm
        parameters={parameters as DrawersParameters}
        onParametersChange={(params) => onParametersChange(params)}
      />
    );
  }

  if (modelType === 'silverware') {
    return (
      <SilverwareForm
        parameters={parameters as SilverwareParameters}
        onParametersChange={(params) => onParametersChange(params)}
      />
    );
  }

  // Handle Basic Cup (default case)
  if (modelType === 'basic_cup') {
    // Type guard to ensure we have BasicCupParameters
    if (!('width' in parameters)) {
      return (
        <Card>
          <CardHeader>
            <CardTitle>Parameters</CardTitle>
            <CardDescription>Invalid parameters for Basic Cup</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Please select Basic Cup model type.
            </p>
          </CardContent>
        </Card>
      );
    }

    const cupParams = parameters as BasicCupParameters;

    const updateParameter = <K extends keyof BasicCupParameters>(
      key: K,
      value: BasicCupParameters[K]
    ) => {
      onParametersChange({ ...cupParams, [key]: value } as ModelParameters);
    };

    const getFieldError = (fieldName: string): string | undefined => {
      return validationErrors.find((e) => e.field === fieldName)?.message;
    };

    const hasErrors = validationErrors.length > 0;

    return (
      <Card>
        <CardHeader>
          <CardTitle>Parameters</CardTitle>
          <CardDescription>Configure your Gridfinity Basic Cup</CardDescription>
        </CardHeader>
        <CardContent>
          {hasErrors && (
            <Alert variant="destructive" className="mb-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Please fix {validationErrors.length} validation error
                {validationErrors.length > 1 ? 's' : ''} before generating.
              </AlertDescription>
            </Alert>
          )}
          <Tabs defaultValue="dimensions" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="dimensions">Dimensions</TabsTrigger>
              <TabsTrigger value="base">Base</TabsTrigger>
              <TabsTrigger value="lip">Lip</TabsTrigger>
              <TabsTrigger value="advanced">Advanced</TabsTrigger>
            </TabsList>

            <TabsContent value="dimensions" className="space-y-4 mt-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Label htmlFor="width">Width (42mm Units)</Label>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger>
                          <Info className="h-3 w-3 text-muted-foreground" />
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>
                            Width in Gridfinity units. 1 unit = 42mm. Minimum
                            0.5 units.
                          </p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                  <Input
                    id="width"
                    type="number"
                    step="0.5"
                    min="0.5"
                    value={cupParams.width[0]}
                    onChange={(e) =>
                      updateParameter('width', [
                        parseFloat(e.target.value) || 0,
                        cupParams.width[1],
                      ])
                    }
                    className={
                      getFieldError('width') ? 'border-destructive' : ''
                    }
                  />
                  {getFieldError('width') && (
                    <p className="text-xs text-destructive">
                      {getFieldError('width')}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    {(
                      (cupParams.width[0] || 0) * 42 +
                      (cupParams.width[1] || 0)
                    ).toFixed(1)}
                    mm
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="depth">Depth (42mm Units)</Label>
                  <Input
                    id="depth"
                    type="number"
                    step="0.5"
                    min="0.5"
                    value={cupParams.depth[0]}
                    onChange={(e) =>
                      updateParameter('depth', [
                        parseFloat(e.target.value) || 0,
                        cupParams.depth[1],
                      ])
                    }
                  />
                  <p className="text-xs text-muted-foreground">
                    {(
                      (cupParams.depth[0] || 0) * 42 +
                      (cupParams.depth[1] || 0)
                    ).toFixed(1)}
                    mm
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="height">Height (7mm Units)</Label>
                  <Input
                    id="height"
                    type="number"
                    step="0.5"
                    min="1"
                    value={cupParams.height[0]}
                    onChange={(e) =>
                      updateParameter('height', [
                        parseFloat(e.target.value) || 0,
                        cupParams.height[1],
                      ])
                    }
                  />
                  <p className="text-xs text-muted-foreground">
                    {(
                      (cupParams.height[0] || 0) * 7 +
                      (cupParams.height[1] || 0)
                    ).toFixed(1)}
                    mm
                  </p>
                </div>
              </div>

              <div className="space-y-4 pt-4 border-t">
                <div className="space-y-2">
                  <Label htmlFor="filled_in">Fill Mode</Label>
                  <Select
                    value={cupParams.filled_in}
                    onValueChange={(
                      value: 'disabled' | 'enabled' | 'enabledfilllip'
                    ) => updateParameter('filled_in', value)}
                  >
                    <SelectTrigger id="filled_in">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="disabled">
                        Disabled (Hollow)
                      </SelectItem>
                      <SelectItem value="enabled">Enabled (Solid)</SelectItem>
                      <SelectItem value="enabledfilllip">
                        Enabled with Lip (Solid)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    Fill the entire bin as a solid block
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Label htmlFor="wall_thickness">
                        Wall Thickness (mm)
                      </Label>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger>
                            <Info className="h-3 w-3 text-muted-foreground" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>
                              Wall thickness in mm. Use 0 for automatic (based
                              on height). Recommended: 0.95-1.6mm
                            </p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <Input
                      id="wall_thickness"
                      type="number"
                      step="0.01"
                      min="0"
                      max="5"
                      value={cupParams.wall_thickness}
                      onChange={(e) =>
                        updateParameter(
                          'wall_thickness',
                          parseFloat(e.target.value) || 0
                        )
                      }
                      className={
                        getFieldError('wall_thickness')
                          ? 'border-destructive'
                          : ''
                      }
                    />
                    {getFieldError('wall_thickness') && (
                      <p className="text-xs text-destructive">
                        {getFieldError('wall_thickness')}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      0 = auto (based on height)
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="headroom">Headroom (mm)</Label>
                    <Input
                      id="headroom"
                      type="number"
                      step="0.1"
                      min="0"
                      value={cupParams.headroom}
                      onChange={(e) =>
                        updateParameter(
                          'headroom',
                          parseFloat(e.target.value) || 0
                        )
                      }
                    />
                    <p className="text-xs text-muted-foreground">
                      Reduces top size for better stacking
                    </p>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="base" className="space-y-4 mt-4">
              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="magnets">
                  <AccordionTrigger>Magnets</AccordionTrigger>
                  <AccordionContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label htmlFor="enable_magnets">Enable Magnets</Label>
                        <p className="text-sm text-muted-foreground">
                          Add magnet slots to the base corners
                        </p>
                      </div>
                      <Switch
                        id="enable_magnets"
                        checked={cupParams.enable_magnets}
                        onCheckedChange={(checked) =>
                          updateParameter('enable_magnets', checked)
                        }
                      />
                    </div>

                    {cupParams.enable_magnets && (
                      <div className="space-y-4 ml-6">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="magnet_diameter">
                              Magnet Diameter (mm)
                            </Label>
                            <Input
                              id="magnet_diameter"
                              type="number"
                              step="0.1"
                              min="0"
                              max="20"
                              value={cupParams.magnet_size[0]}
                              onChange={(e) =>
                                updateParameter('magnet_size', [
                                  parseFloat(e.target.value) || 0,
                                  cupParams.magnet_size[1],
                                ])
                              }
                              className={
                                getFieldError('magnet_size')
                                  ? 'border-destructive'
                                  : ''
                              }
                            />
                            {getFieldError('magnet_size') && (
                              <p className="text-xs text-destructive">
                                {getFieldError('magnet_size')}
                              </p>
                            )}
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="magnet_height">
                              Magnet Height (mm)
                            </Label>
                            <Input
                              id="magnet_height"
                              type="number"
                              step="0.1"
                              min="0"
                              value={cupParams.magnet_size[1]}
                              onChange={(e) =>
                                updateParameter('magnet_size', [
                                  cupParams.magnet_size[0],
                                  parseFloat(e.target.value) || 0,
                                ])
                              }
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="magnet_easy_release">
                            Magnet Easy Release
                          </Label>
                          <Select
                            value={cupParams.magnet_easy_release}
                            onValueChange={(
                              value: 'off' | 'auto' | 'inner' | 'outer'
                            ) => updateParameter('magnet_easy_release', value)}
                          >
                            <SelectTrigger id="magnet_easy_release">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="off">Off</SelectItem>
                              <SelectItem value="auto">Auto</SelectItem>
                              <SelectItem value="inner">Inner</SelectItem>
                              <SelectItem value="outer">Outer</SelectItem>
                            </SelectContent>
                          </Select>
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
                        <Label htmlFor="enable_screws">Enable Screws</Label>
                        <p className="text-sm text-muted-foreground">
                          Add screw holes to the base corners
                        </p>
                      </div>
                      <Switch
                        id="enable_screws"
                        checked={cupParams.enable_screws}
                        onCheckedChange={(checked) =>
                          updateParameter('enable_screws', checked)
                        }
                      />
                    </div>

                    {cupParams.enable_screws && (
                      <div className="grid grid-cols-2 gap-4 ml-6">
                        <div className="space-y-2">
                          <Label htmlFor="screw_diameter">
                            Screw Diameter (mm)
                          </Label>
                          <Input
                            id="screw_diameter"
                            type="number"
                            step="0.1"
                            min="0"
                            value={cupParams.screw_size[0]}
                            onChange={(e) =>
                              updateParameter('screw_size', [
                                parseFloat(e.target.value) || 0,
                                cupParams.screw_size[1],
                              ])
                            }
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="screw_height">
                            Screw Height (mm)
                          </Label>
                          <Input
                            id="screw_height"
                            type="number"
                            step="0.1"
                            min="0"
                            value={cupParams.screw_size[1]}
                            onChange={(e) =>
                              updateParameter('screw_size', [
                                cupParams.screw_size[0],
                                parseFloat(e.target.value) || 0,
                              ])
                            }
                          />
                        </div>
                      </div>
                    )}
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="floor">
                  <AccordionTrigger>Floor Options</AccordionTrigger>
                  <AccordionContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="floor_thickness">
                        Floor Thickness (mm)
                      </Label>
                      <Input
                        id="floor_thickness"
                        type="number"
                        step="0.1"
                        min="0"
                        value={cupParams.floor_thickness}
                        onChange={(e) =>
                          updateParameter(
                            'floor_thickness',
                            parseFloat(e.target.value) || 0
                          )
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="efficient_floor">Efficient Floor</Label>
                      <Select
                        value={cupParams.efficient_floor}
                        onValueChange={(
                          value: 'off' | 'on' | 'rounded' | 'smooth'
                        ) => updateParameter('efficient_floor', value)}
                      >
                        <SelectTrigger id="efficient_floor">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="off">Off (Flat Floor)</SelectItem>
                          <SelectItem value="on">
                            On (Material Saving)
                          </SelectItem>
                          <SelectItem value="rounded">Rounded</SelectItem>
                          <SelectItem value="smooth">Smooth</SelectItem>
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-muted-foreground">
                        Saves material but floor is not flat
                      </p>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label htmlFor="half_pitch">Half Pitch</Label>
                        <p className="text-sm text-muted-foreground">
                          Subdivide bottom pads to allow half-cell offsets
                        </p>
                      </div>
                      <Switch
                        id="half_pitch"
                        checked={cupParams.half_pitch}
                        onCheckedChange={(checked) =>
                          updateParameter('half_pitch', checked)
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="flat_base">Flat Base</Label>
                      <Select
                        value={cupParams.flat_base}
                        onValueChange={(
                          value: 'off' | 'gridfinity' | 'rounded'
                        ) => updateParameter('flat_base', value)}
                      >
                        <SelectTrigger id="flat_base">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="off">
                            Off (Standard Grid)
                          </SelectItem>
                          <SelectItem value="gridfinity">
                            Gridfinity Stackable
                          </SelectItem>
                          <SelectItem value="rounded">Rounded</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </TabsContent>

            <TabsContent value="lip" className="space-y-4 mt-4">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="lip_style">Lip Style</Label>
                  <Select
                    value={cupParams.lip_style}
                    onValueChange={(
                      value:
                        | 'normal'
                        | 'reduced'
                        | 'reduced_double'
                        | 'minimum'
                        | 'none'
                    ) => updateParameter('lip_style', value)}
                  >
                    <SelectTrigger id="lip_style">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="normal">Normal</SelectItem>
                      <SelectItem value="reduced">Reduced</SelectItem>
                      <SelectItem value="reduced_double">
                        Reduced Double
                      </SelectItem>
                      <SelectItem value="minimum">Minimum</SelectItem>
                      <SelectItem value="none">None (Not Stackable)</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    Controls the stacking lip style
                  </p>
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="lip_top_notches">Top Notches</Label>
                    <p className="text-sm text-muted-foreground">
                      Add notches to prevent sliding
                    </p>
                  </div>
                  <Switch
                    id="lip_top_notches"
                    checked={cupParams.lip_top_notches}
                    onCheckedChange={(checked) =>
                      updateParameter('lip_top_notches', checked)
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="lip_clip_position">Lip Clip Position</Label>
                  <Select
                    value={cupParams.lip_clip_position}
                    onValueChange={(
                      value:
                        | 'disabled'
                        | 'intersection'
                        | 'center_wall'
                        | 'both'
                    ) => updateParameter('lip_clip_position', value)}
                  >
                    <SelectTrigger id="lip_clip_position">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="disabled">Disabled</SelectItem>
                      <SelectItem value="intersection">Intersection</SelectItem>
                      <SelectItem value="center_wall">Center Wall</SelectItem>
                      <SelectItem value="both">Both</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="advanced" className="space-y-4 mt-4">
              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="subdivisions">
                  <AccordionTrigger>Subdivisions</AccordionTrigger>
                  <AccordionContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="vertical_chambers">
                          Vertical Chambers
                        </Label>
                        <Input
                          id="vertical_chambers"
                          type="number"
                          min="1"
                          value={cupParams.vertical_chambers}
                          onChange={(e) =>
                            updateParameter(
                              'vertical_chambers',
                              parseInt(e.target.value) || 1
                            )
                          }
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="horizontal_chambers">
                          Horizontal Chambers
                        </Label>
                        <Input
                          id="horizontal_chambers"
                          type="number"
                          min="1"
                          value={cupParams.horizontal_chambers}
                          onChange={(e) =>
                            updateParameter(
                              'horizontal_chambers',
                              parseInt(e.target.value) || 1
                            )
                          }
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="chamber_wall_bottom">
                          Chamber Wall Bottom (mm)
                        </Label>
                        <Input
                          id="chamber_wall_bottom"
                          type="number"
                          step="0.1"
                          min="0"
                          value={cupParams.chamber_wall_thickness[0]}
                          onChange={(e) =>
                            updateParameter('chamber_wall_thickness', [
                              parseFloat(e.target.value) || 0,
                              cupParams.chamber_wall_thickness[1],
                            ])
                          }
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="chamber_wall_top">
                          Chamber Wall Top (mm)
                        </Label>
                        <Input
                          id="chamber_wall_top"
                          type="number"
                          step="0.1"
                          min="0"
                          value={cupParams.chamber_wall_thickness[1]}
                          onChange={(e) =>
                            updateParameter('chamber_wall_thickness', [
                              cupParams.chamber_wall_thickness[0],
                              parseFloat(e.target.value) || 0,
                            ])
                          }
                        />
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="labels">
                  <AccordionTrigger>Labels</AccordionTrigger>
                  <AccordionContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="label_style">Label Style</Label>
                      <Select
                        value={cupParams.label_style}
                        onValueChange={(
                          value:
                            | 'disabled'
                            | 'normal'
                            | 'gflabel'
                            | 'pred'
                            | 'cullenect'
                            | 'cullenect_legacy'
                        ) => updateParameter('label_style', value)}
                      >
                        <SelectTrigger id="label_style">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="disabled">Disabled</SelectItem>
                          <SelectItem value="normal">Normal</SelectItem>
                          <SelectItem value="gflabel">GF Label</SelectItem>
                          <SelectItem value="pred">Pred</SelectItem>
                          <SelectItem value="cullenect">
                            Cullenect V2
                          </SelectItem>
                          <SelectItem value="cullenect_legacy">
                            Cullenect V1
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    {cupParams.label_style !== 'disabled' && (
                      <>
                        <div className="space-y-2">
                          <Label htmlFor="label_position">Label Position</Label>
                          <Select
                            value={cupParams.label_position}
                            onValueChange={(
                              value:
                                | 'left'
                                | 'right'
                                | 'center'
                                | 'leftchamber'
                                | 'rightchamber'
                                | 'centerchamber'
                            ) => updateParameter('label_position', value)}
                          >
                            <SelectTrigger id="label_position">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="left">Left</SelectItem>
                              <SelectItem value="right">Right</SelectItem>
                              <SelectItem value="center">Center</SelectItem>
                              <SelectItem value="leftchamber">
                                Left Chamber
                              </SelectItem>
                              <SelectItem value="rightchamber">
                                Right Chamber
                              </SelectItem>
                              <SelectItem value="centerchamber">
                                Center Chamber
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="pt-4 border-t space-y-4">
                          <h5 className="font-medium">
                            Advanced Label Options
                          </h5>

                          <div className="space-y-2">
                            <Label>Label Size</Label>
                            <p className="text-xs text-muted-foreground mb-2">
                              Width in GF units, Depth/Height in mm, Radius in
                              mm
                            </p>
                            <div className="grid grid-cols-4 gap-2">
                              <div className="space-y-1">
                                <Label
                                  htmlFor="label_size_width"
                                  className="text-xs"
                                >
                                  Width (GF)
                                </Label>
                                <Input
                                  id="label_size_width"
                                  type="number"
                                  step="0.1"
                                  value={cupParams.label_size[0]}
                                  onChange={(e) => {
                                    const newSize = [
                                      ...cupParams.label_size,
                                    ] as [number, number, number, number];
                                    newSize[0] =
                                      parseFloat(e.target.value) || 0;
                                    updateParameter('label_size', newSize);
                                  }}
                                />
                              </div>
                              <div className="space-y-1">
                                <Label
                                  htmlFor="label_size_depth"
                                  className="text-xs"
                                >
                                  Depth (mm)
                                </Label>
                                <Input
                                  id="label_size_depth"
                                  type="number"
                                  step="0.1"
                                  value={cupParams.label_size[1]}
                                  onChange={(e) => {
                                    const newSize = [
                                      ...cupParams.label_size,
                                    ] as [number, number, number, number];
                                    newSize[1] =
                                      parseFloat(e.target.value) || 14;
                                    updateParameter('label_size', newSize);
                                  }}
                                />
                              </div>
                              <div className="space-y-1">
                                <Label
                                  htmlFor="label_size_height"
                                  className="text-xs"
                                >
                                  Height (mm)
                                </Label>
                                <Input
                                  id="label_size_height"
                                  type="number"
                                  step="0.1"
                                  value={cupParams.label_size[2]}
                                  onChange={(e) => {
                                    const newSize = [
                                      ...cupParams.label_size,
                                    ] as [number, number, number, number];
                                    newSize[2] =
                                      parseFloat(e.target.value) || 0;
                                    updateParameter('label_size', newSize);
                                  }}
                                />
                              </div>
                              <div className="space-y-1">
                                <Label
                                  htmlFor="label_size_radius"
                                  className="text-xs"
                                >
                                  Radius (mm)
                                </Label>
                                <Input
                                  id="label_size_radius"
                                  type="number"
                                  step="0.01"
                                  value={cupParams.label_size[3]}
                                  onChange={(e) => {
                                    const newSize = [
                                      ...cupParams.label_size,
                                    ] as [number, number, number, number];
                                    newSize[3] =
                                      parseFloat(e.target.value) || 0.6;
                                    updateParameter('label_size', newSize);
                                  }}
                                />
                              </div>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <Label>Label Relief (mm)</Label>
                            <div className="grid grid-cols-4 gap-2">
                              <div className="space-y-1">
                                <Label
                                  htmlFor="label_relief_width"
                                  className="text-xs"
                                >
                                  Width
                                </Label>
                                <Input
                                  id="label_relief_width"
                                  type="number"
                                  step="0.1"
                                  value={cupParams.label_relief[0]}
                                  onChange={(e) => {
                                    const newRelief = [
                                      ...cupParams.label_relief,
                                    ] as [number, number, number, number];
                                    newRelief[0] =
                                      parseFloat(e.target.value) || 0;
                                    updateParameter('label_relief', newRelief);
                                  }}
                                />
                              </div>
                              <div className="space-y-1">
                                <Label
                                  htmlFor="label_relief_depth"
                                  className="text-xs"
                                >
                                  Depth
                                </Label>
                                <Input
                                  id="label_relief_depth"
                                  type="number"
                                  step="0.1"
                                  value={cupParams.label_relief[1]}
                                  onChange={(e) => {
                                    const newRelief = [
                                      ...cupParams.label_relief,
                                    ] as [number, number, number, number];
                                    newRelief[1] =
                                      parseFloat(e.target.value) || 0;
                                    updateParameter('label_relief', newRelief);
                                  }}
                                />
                              </div>
                              <div className="space-y-1">
                                <Label
                                  htmlFor="label_relief_height"
                                  className="text-xs"
                                >
                                  Height
                                </Label>
                                <Input
                                  id="label_relief_height"
                                  type="number"
                                  step="0.1"
                                  value={cupParams.label_relief[2]}
                                  onChange={(e) => {
                                    const newRelief = [
                                      ...cupParams.label_relief,
                                    ] as [number, number, number, number];
                                    newRelief[2] =
                                      parseFloat(e.target.value) || 0;
                                    updateParameter('label_relief', newRelief);
                                  }}
                                />
                              </div>
                              <div className="space-y-1">
                                <Label
                                  htmlFor="label_relief_radius"
                                  className="text-xs"
                                >
                                  Radius
                                </Label>
                                <Input
                                  id="label_relief_radius"
                                  type="number"
                                  step="0.01"
                                  value={cupParams.label_relief[3]}
                                  onChange={(e) => {
                                    const newRelief = [
                                      ...cupParams.label_relief,
                                    ] as [number, number, number, number];
                                    newRelief[3] =
                                      parseFloat(e.target.value) || 0.6;
                                    updateParameter('label_relief', newRelief);
                                  }}
                                />
                              </div>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <Label>Label Walls</Label>
                            <p className="text-xs text-muted-foreground mb-2">
                              0 = disabled, 1 = enabled
                            </p>
                            <div className="grid grid-cols-4 gap-2">
                              <div className="space-y-1">
                                <Label
                                  htmlFor="label_wall_front"
                                  className="text-xs"
                                >
                                  Front
                                </Label>
                                <Input
                                  id="label_wall_front"
                                  type="number"
                                  min="0"
                                  max="1"
                                  step="1"
                                  value={cupParams.label_walls[0]}
                                  onChange={(e) => {
                                    const newWalls = [
                                      ...cupParams.label_walls,
                                    ] as [number, number, number, number];
                                    newWalls[0] = parseInt(e.target.value) || 0;
                                    updateParameter('label_walls', newWalls);
                                  }}
                                />
                              </div>
                              <div className="space-y-1">
                                <Label
                                  htmlFor="label_wall_back"
                                  className="text-xs"
                                >
                                  Back
                                </Label>
                                <Input
                                  id="label_wall_back"
                                  type="number"
                                  min="0"
                                  max="1"
                                  step="1"
                                  value={cupParams.label_walls[1]}
                                  onChange={(e) => {
                                    const newWalls = [
                                      ...cupParams.label_walls,
                                    ] as [number, number, number, number];
                                    newWalls[1] = parseInt(e.target.value) || 0;
                                    updateParameter('label_walls', newWalls);
                                  }}
                                />
                              </div>
                              <div className="space-y-1">
                                <Label
                                  htmlFor="label_wall_left"
                                  className="text-xs"
                                >
                                  Left
                                </Label>
                                <Input
                                  id="label_wall_left"
                                  type="number"
                                  min="0"
                                  max="1"
                                  step="1"
                                  value={cupParams.label_walls[2]}
                                  onChange={(e) => {
                                    const newWalls = [
                                      ...cupParams.label_walls,
                                    ] as [number, number, number, number];
                                    newWalls[2] = parseInt(e.target.value) || 0;
                                    updateParameter('label_walls', newWalls);
                                  }}
                                />
                              </div>
                              <div className="space-y-1">
                                <Label
                                  htmlFor="label_wall_right"
                                  className="text-xs"
                                >
                                  Right
                                </Label>
                                <Input
                                  id="label_wall_right"
                                  type="number"
                                  min="0"
                                  max="1"
                                  step="1"
                                  value={cupParams.label_walls[3]}
                                  onChange={(e) => {
                                    const newWalls = [
                                      ...cupParams.label_walls,
                                    ] as [number, number, number, number];
                                    newWalls[3] = parseInt(e.target.value) || 0;
                                    updateParameter('label_walls', newWalls);
                                  }}
                                />
                              </div>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="label_dividers">
                              Labels on Dividers
                            </Label>
                            <Select
                              value={cupParams.label_dividers}
                              onValueChange={(
                                value:
                                  | 'disabled'
                                  | 'horizontal'
                                  | 'vertical'
                                  | 'both'
                              ) => updateParameter('label_dividers', value)}
                            >
                              <SelectTrigger id="label_dividers">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="disabled">
                                  Disabled
                                </SelectItem>
                                <SelectItem value="horizontal">
                                  Horizontal Only
                                </SelectItem>
                                <SelectItem value="vertical">
                                  Vertical Only
                                </SelectItem>
                                <SelectItem value="both">Both</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      </>
                    )}
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="wall-cutout">
                  <AccordionTrigger>Wall Cutout</AccordionTrigger>
                  <AccordionContent className="space-y-6">
                    {/* Vertical Cutouts */}
                    <div className="space-y-4 p-4 border rounded-md">
                      <h4 className="font-semibold">Vertical Cutouts</h4>
                      <div className="space-y-2">
                        <Label htmlFor="wallcutout_vertical">
                          Vertical Cutout Mode
                        </Label>
                        <Select
                          value={cupParams.wallcutout_vertical}
                          onValueChange={(
                            value:
                              | 'disabled'
                              | 'enabled'
                              | 'inneronly'
                              | 'wallsonly'
                              | 'frontonly'
                              | 'backonly'
                          ) => updateParameter('wallcutout_vertical', value)}
                        >
                          <SelectTrigger id="wallcutout_vertical">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="disabled">Disabled</SelectItem>
                            <SelectItem value="enabled">
                              Enabled (All Walls)
                            </SelectItem>
                            <SelectItem value="inneronly">
                              Inner Walls Only
                            </SelectItem>
                            <SelectItem value="wallsonly">
                              Outer Walls Only
                            </SelectItem>
                            <SelectItem value="frontonly">
                              Front Only
                            </SelectItem>
                            <SelectItem value="backonly">Back Only</SelectItem>
                          </SelectContent>
                        </Select>
                        <p className="text-xs text-muted-foreground">
                          Creates cutouts in vertical walls for easier access
                        </p>
                      </div>

                      {cupParams.wallcutout_vertical !== 'disabled' && (
                        <div className="space-y-4 pt-2 border-t">
                          <div className="space-y-2">
                            <Label>Position on Each Wall</Label>
                            <p className="text-xs text-muted-foreground mb-2">
                              -0.5 = disabled, Positive = GF units, Negative =
                              ratio (e.g., -2 = 1/2 width)
                            </p>
                            <div className="grid grid-cols-4 gap-2">
                              <div className="space-y-1">
                                <Label
                                  htmlFor="wallcutout_vertical_pos_front"
                                  className="text-xs"
                                >
                                  Front
                                </Label>
                                <Input
                                  id="wallcutout_vertical_pos_front"
                                  type="number"
                                  step="0.01"
                                  value={
                                    cupParams.wallcutout_vertical_position[0]
                                  }
                                  onChange={(e) => {
                                    const newPos = [
                                      ...cupParams.wallcutout_vertical_position,
                                    ] as [number, number, number, number];
                                    newPos[0] =
                                      parseFloat(e.target.value) || -0.5;
                                    updateParameter(
                                      'wallcutout_vertical_position',
                                      newPos
                                    );
                                  }}
                                />
                              </div>
                              <div className="space-y-1">
                                <Label
                                  htmlFor="wallcutout_vertical_pos_back"
                                  className="text-xs"
                                >
                                  Back
                                </Label>
                                <Input
                                  id="wallcutout_vertical_pos_back"
                                  type="number"
                                  step="0.01"
                                  value={
                                    cupParams.wallcutout_vertical_position[1]
                                  }
                                  onChange={(e) => {
                                    const newPos = [
                                      ...cupParams.wallcutout_vertical_position,
                                    ] as [number, number, number, number];
                                    newPos[1] =
                                      parseFloat(e.target.value) || -0.5;
                                    updateParameter(
                                      'wallcutout_vertical_position',
                                      newPos
                                    );
                                  }}
                                />
                              </div>
                              <div className="space-y-1">
                                <Label
                                  htmlFor="wallcutout_vertical_pos_left"
                                  className="text-xs"
                                >
                                  Left
                                </Label>
                                <Input
                                  id="wallcutout_vertical_pos_left"
                                  type="number"
                                  step="0.01"
                                  value={
                                    cupParams.wallcutout_vertical_position[2]
                                  }
                                  onChange={(e) => {
                                    const newPos = [
                                      ...cupParams.wallcutout_vertical_position,
                                    ] as [number, number, number, number];
                                    newPos[2] =
                                      parseFloat(e.target.value) || -0.5;
                                    updateParameter(
                                      'wallcutout_vertical_position',
                                      newPos
                                    );
                                  }}
                                />
                              </div>
                              <div className="space-y-1">
                                <Label
                                  htmlFor="wallcutout_vertical_pos_right"
                                  className="text-xs"
                                >
                                  Right
                                </Label>
                                <Input
                                  id="wallcutout_vertical_pos_right"
                                  type="number"
                                  step="0.01"
                                  value={
                                    cupParams.wallcutout_vertical_position[3]
                                  }
                                  onChange={(e) => {
                                    const newPos = [
                                      ...cupParams.wallcutout_vertical_position,
                                    ] as [number, number, number, number];
                                    newPos[3] =
                                      parseFloat(e.target.value) || -0.5;
                                    updateParameter(
                                      'wallcutout_vertical_position',
                                      newPos
                                    );
                                  }}
                                />
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="wallcutout_vertical_width">
                                Width (mm)
                              </Label>
                              <Input
                                id="wallcutout_vertical_width"
                                type="number"
                                step="0.1"
                                min="0"
                                value={cupParams.wallcutout_vertical_width}
                                onChange={(e) =>
                                  updateParameter(
                                    'wallcutout_vertical_width',
                                    parseFloat(e.target.value) || 0
                                  )
                                }
                              />
                              <p className="text-xs text-muted-foreground">
                                0 = default (binwidth/2)
                              </p>
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="wallcutout_vertical_angle">
                                Angle (degrees)
                              </Label>
                              <Input
                                id="wallcutout_vertical_angle"
                                type="number"
                                step="1"
                                min="0"
                                max="90"
                                value={cupParams.wallcutout_vertical_angle}
                                onChange={(e) =>
                                  updateParameter(
                                    'wallcutout_vertical_angle',
                                    parseFloat(e.target.value) || 70
                                  )
                                }
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="wallcutout_vertical_height">
                                Height
                              </Label>
                              <Input
                                id="wallcutout_vertical_height"
                                type="number"
                                step="0.1"
                                value={cupParams.wallcutout_vertical_height}
                                onChange={(e) =>
                                  updateParameter(
                                    'wallcutout_vertical_height',
                                    parseFloat(e.target.value) || 0
                                  )
                                }
                              />
                              <p className="text-xs text-muted-foreground">
                                0 = binHeight, -1 = floor, Positive = depth from
                                top, Negative = ratio
                              </p>
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="wallcutout_vertical_corner_radius">
                                Corner Radius (mm)
                              </Label>
                              <Input
                                id="wallcutout_vertical_corner_radius"
                                type="number"
                                step="0.1"
                                min="0"
                                value={
                                  cupParams.wallcutout_vertical_corner_radius
                                }
                                onChange={(e) =>
                                  updateParameter(
                                    'wallcutout_vertical_corner_radius',
                                    parseFloat(e.target.value) || 5
                                  )
                                }
                              />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Horizontal Cutouts */}
                    <div className="space-y-4 p-4 border rounded-md">
                      <h4 className="font-semibold">Horizontal Cutouts</h4>
                      <div className="space-y-2">
                        <Label htmlFor="wallcutout_horizontal">
                          Horizontal Cutout Mode
                        </Label>
                        <Select
                          value={cupParams.wallcutout_horizontal}
                          onValueChange={(
                            value:
                              | 'disabled'
                              | 'enabled'
                              | 'inneronly'
                              | 'wallsonly'
                              | 'leftonly'
                              | 'rightonly'
                          ) => updateParameter('wallcutout_horizontal', value)}
                        >
                          <SelectTrigger id="wallcutout_horizontal">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="disabled">Disabled</SelectItem>
                            <SelectItem value="enabled">
                              Enabled (All Walls)
                            </SelectItem>
                            <SelectItem value="inneronly">
                              Inner Walls Only
                            </SelectItem>
                            <SelectItem value="wallsonly">
                              Outer Walls Only
                            </SelectItem>
                            <SelectItem value="leftonly">Left Only</SelectItem>
                            <SelectItem value="rightonly">
                              Right Only
                            </SelectItem>
                          </SelectContent>
                        </Select>
                        <p className="text-xs text-muted-foreground">
                          Creates cutouts in horizontal walls for easier access
                        </p>
                      </div>

                      {cupParams.wallcutout_horizontal !== 'disabled' && (
                        <div className="space-y-4 pt-2 border-t">
                          <div className="space-y-2">
                            <Label>Position on Each Wall</Label>
                            <p className="text-xs text-muted-foreground mb-2">
                              -0.5 = disabled, Positive = GF units, Negative =
                              ratio
                            </p>
                            <div className="grid grid-cols-4 gap-2">
                              <div className="space-y-1">
                                <Label
                                  htmlFor="wallcutout_horizontal_pos_front"
                                  className="text-xs"
                                >
                                  Front
                                </Label>
                                <Input
                                  id="wallcutout_horizontal_pos_front"
                                  type="number"
                                  step="0.01"
                                  value={
                                    cupParams.wallcutout_horizontal_position[0]
                                  }
                                  onChange={(e) => {
                                    const newPos = [
                                      ...cupParams.wallcutout_horizontal_position,
                                    ] as [number, number, number, number];
                                    newPos[0] =
                                      parseFloat(e.target.value) || -0.5;
                                    updateParameter(
                                      'wallcutout_horizontal_position',
                                      newPos
                                    );
                                  }}
                                />
                              </div>
                              <div className="space-y-1">
                                <Label
                                  htmlFor="wallcutout_horizontal_pos_back"
                                  className="text-xs"
                                >
                                  Back
                                </Label>
                                <Input
                                  id="wallcutout_horizontal_pos_back"
                                  type="number"
                                  step="0.01"
                                  value={
                                    cupParams.wallcutout_horizontal_position[1]
                                  }
                                  onChange={(e) => {
                                    const newPos = [
                                      ...cupParams.wallcutout_horizontal_position,
                                    ] as [number, number, number, number];
                                    newPos[1] =
                                      parseFloat(e.target.value) || -0.5;
                                    updateParameter(
                                      'wallcutout_horizontal_position',
                                      newPos
                                    );
                                  }}
                                />
                              </div>
                              <div className="space-y-1">
                                <Label
                                  htmlFor="wallcutout_horizontal_pos_left"
                                  className="text-xs"
                                >
                                  Left
                                </Label>
                                <Input
                                  id="wallcutout_horizontal_pos_left"
                                  type="number"
                                  step="0.01"
                                  value={
                                    cupParams.wallcutout_horizontal_position[2]
                                  }
                                  onChange={(e) => {
                                    const newPos = [
                                      ...cupParams.wallcutout_horizontal_position,
                                    ] as [number, number, number, number];
                                    newPos[2] =
                                      parseFloat(e.target.value) || -0.5;
                                    updateParameter(
                                      'wallcutout_horizontal_position',
                                      newPos
                                    );
                                  }}
                                />
                              </div>
                              <div className="space-y-1">
                                <Label
                                  htmlFor="wallcutout_horizontal_pos_right"
                                  className="text-xs"
                                >
                                  Right
                                </Label>
                                <Input
                                  id="wallcutout_horizontal_pos_right"
                                  type="number"
                                  step="0.01"
                                  value={
                                    cupParams.wallcutout_horizontal_position[3]
                                  }
                                  onChange={(e) => {
                                    const newPos = [
                                      ...cupParams.wallcutout_horizontal_position,
                                    ] as [number, number, number, number];
                                    newPos[3] =
                                      parseFloat(e.target.value) || -0.5;
                                    updateParameter(
                                      'wallcutout_horizontal_position',
                                      newPos
                                    );
                                  }}
                                />
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="wallcutout_horizontal_width">
                                Width (mm)
                              </Label>
                              <Input
                                id="wallcutout_horizontal_width"
                                type="number"
                                step="0.1"
                                min="0"
                                value={cupParams.wallcutout_horizontal_width}
                                onChange={(e) =>
                                  updateParameter(
                                    'wallcutout_horizontal_width',
                                    parseFloat(e.target.value) || 0
                                  )
                                }
                              />
                              <p className="text-xs text-muted-foreground">
                                0 = default (binwidth/2)
                              </p>
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="wallcutout_horizontal_angle">
                                Angle (degrees)
                              </Label>
                              <Input
                                id="wallcutout_horizontal_angle"
                                type="number"
                                step="1"
                                min="0"
                                max="90"
                                value={cupParams.wallcutout_horizontal_angle}
                                onChange={(e) =>
                                  updateParameter(
                                    'wallcutout_horizontal_angle',
                                    parseFloat(e.target.value) || 70
                                  )
                                }
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="wallcutout_horizontal_height">
                                Height
                              </Label>
                              <Input
                                id="wallcutout_horizontal_height"
                                type="number"
                                step="0.1"
                                value={cupParams.wallcutout_horizontal_height}
                                onChange={(e) =>
                                  updateParameter(
                                    'wallcutout_horizontal_height',
                                    parseFloat(e.target.value) || 0
                                  )
                                }
                              />
                              <p className="text-xs text-muted-foreground">
                                0 = binHeight
                              </p>
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="wallcutout_horizontal_corner_radius">
                                Corner Radius (mm)
                              </Label>
                              <Input
                                id="wallcutout_horizontal_corner_radius"
                                type="number"
                                step="0.1"
                                min="0"
                                value={
                                  cupParams.wallcutout_horizontal_corner_radius
                                }
                                onChange={(e) =>
                                  updateParameter(
                                    'wallcutout_horizontal_corner_radius',
                                    parseFloat(e.target.value) || 5
                                  )
                                }
                              />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="wall-pattern">
                  <AccordionTrigger>Wall Pattern</AccordionTrigger>
                  <AccordionContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label htmlFor="wallpattern_enabled">
                          Enable Wall Pattern
                        </Label>
                        <p className="text-sm text-muted-foreground">
                          Add decorative patterns to walls (hexagonal, grid,
                          voronoi, brick, etc.)
                        </p>
                      </div>
                      <Switch
                        id="wallpattern_enabled"
                        checked={cupParams.wallpattern_enabled}
                        onCheckedChange={(checked) =>
                          updateParameter('wallpattern_enabled', checked)
                        }
                      />
                    </div>

                    {cupParams.wallpattern_enabled && (
                      <div className="space-y-4 pt-4 border-t">
                        <div className="space-y-2">
                          <Label htmlFor="wallpattern_style">
                            Pattern Style
                          </Label>
                          <Select
                            value={cupParams.wallpattern_style}
                            onValueChange={(
                              value:
                                | 'hexgrid'
                                | 'grid'
                                | 'voronoi'
                                | 'voronoigrid'
                                | 'voronoihexgrid'
                                | 'brick'
                                | 'brickoffset'
                            ) => updateParameter('wallpattern_style', value)}
                          >
                            <SelectTrigger id="wallpattern_style">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="hexgrid">
                                Hexagonal Grid
                              </SelectItem>
                              <SelectItem value="grid">Square Grid</SelectItem>
                              <SelectItem value="voronoi">Voronoi</SelectItem>
                              <SelectItem value="voronoigrid">
                                Voronoi Grid
                              </SelectItem>
                              <SelectItem value="voronoihexgrid">
                                Voronoi Hex Grid
                              </SelectItem>
                              <SelectItem value="brick">Brick</SelectItem>
                              <SelectItem value="brickoffset">
                                Brick Offset
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2">
                          <Label>Walls to Pattern</Label>
                          <p className="text-xs text-muted-foreground mb-2">
                            Enable pattern on specific walls (0 = disabled, 1 =
                            enabled)
                          </p>
                          <div className="grid grid-cols-4 gap-2">
                            <div className="space-y-1">
                              <Label
                                htmlFor="wallpattern_wall_front"
                                className="text-xs"
                              >
                                Front
                              </Label>
                              <Input
                                id="wallpattern_wall_front"
                                type="number"
                                min="0"
                                max="1"
                                step="1"
                                value={cupParams.wallpattern_walls[0]}
                                onChange={(e) => {
                                  const newWalls = [
                                    ...cupParams.wallpattern_walls,
                                  ] as [number, number, number, number];
                                  newWalls[0] = parseInt(e.target.value) || 0;
                                  updateParameter(
                                    'wallpattern_walls',
                                    newWalls
                                  );
                                }}
                              />
                            </div>
                            <div className="space-y-1">
                              <Label
                                htmlFor="wallpattern_wall_back"
                                className="text-xs"
                              >
                                Back
                              </Label>
                              <Input
                                id="wallpattern_wall_back"
                                type="number"
                                min="0"
                                max="1"
                                step="1"
                                value={cupParams.wallpattern_walls[1]}
                                onChange={(e) => {
                                  const newWalls = [
                                    ...cupParams.wallpattern_walls,
                                  ] as [number, number, number, number];
                                  newWalls[1] = parseInt(e.target.value) || 0;
                                  updateParameter(
                                    'wallpattern_walls',
                                    newWalls
                                  );
                                }}
                              />
                            </div>
                            <div className="space-y-1">
                              <Label
                                htmlFor="wallpattern_wall_left"
                                className="text-xs"
                              >
                                Left
                              </Label>
                              <Input
                                id="wallpattern_wall_left"
                                type="number"
                                min="0"
                                max="1"
                                step="1"
                                value={cupParams.wallpattern_walls[2]}
                                onChange={(e) => {
                                  const newWalls = [
                                    ...cupParams.wallpattern_walls,
                                  ] as [number, number, number, number];
                                  newWalls[2] = parseInt(e.target.value) || 0;
                                  updateParameter(
                                    'wallpattern_walls',
                                    newWalls
                                  );
                                }}
                              />
                            </div>
                            <div className="space-y-1">
                              <Label
                                htmlFor="wallpattern_wall_right"
                                className="text-xs"
                              >
                                Right
                              </Label>
                              <Input
                                id="wallpattern_wall_right"
                                type="number"
                                min="0"
                                max="1"
                                step="1"
                                value={cupParams.wallpattern_walls[3]}
                                onChange={(e) => {
                                  const newWalls = [
                                    ...cupParams.wallpattern_walls,
                                  ] as [number, number, number, number];
                                  newWalls[3] = parseInt(e.target.value) || 0;
                                  updateParameter(
                                    'wallpattern_walls',
                                    newWalls
                                  );
                                }}
                              />
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="wallpattern_strength">
                              Pattern Strength
                            </Label>
                            <Input
                              id="wallpattern_strength"
                              type="number"
                              step="0.1"
                              min="0"
                              value={cupParams.wallpattern_strength}
                              onChange={(e) =>
                                updateParameter(
                                  'wallpattern_strength',
                                  parseFloat(e.target.value) || 2
                                )
                              }
                            />
                            <p className="text-xs text-muted-foreground">
                              Spacing between pattern elements
                            </p>
                          </div>
                          <div className="space-y-2">
                            <div className="flex items-center space-x-2">
                              <Switch
                                id="wallpattern_rotate_grid"
                                checked={cupParams.wallpattern_rotate_grid}
                                onCheckedChange={(checked) =>
                                  updateParameter(
                                    'wallpattern_rotate_grid',
                                    checked
                                  )
                                }
                              />
                              <Label htmlFor="wallpattern_rotate_grid">
                                Rotate Grid
                              </Label>
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="wallpattern_cell_width">
                              Cell Width (mm)
                            </Label>
                            <Input
                              id="wallpattern_cell_width"
                              type="number"
                              step="0.1"
                              min="0.1"
                              value={cupParams.wallpattern_cell_size[0]}
                              onChange={(e) =>
                                updateParameter('wallpattern_cell_size', [
                                  parseFloat(e.target.value) || 10,
                                  cupParams.wallpattern_cell_size[1],
                                ])
                              }
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="wallpattern_cell_depth">
                              Cell Depth (mm)
                            </Label>
                            <Input
                              id="wallpattern_cell_depth"
                              type="number"
                              step="0.1"
                              min="0.1"
                              value={cupParams.wallpattern_cell_size[1]}
                              onChange={(e) =>
                                updateParameter('wallpattern_cell_size', [
                                  cupParams.wallpattern_cell_size[0],
                                  parseFloat(e.target.value) || 10,
                                ])
                              }
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="wallpattern_dividers_enabled">
                            Pattern on Dividers
                          </Label>
                          <Select
                            value={cupParams.wallpattern_dividers_enabled}
                            onValueChange={(
                              value:
                                | 'disabled'
                                | 'horizontal'
                                | 'vertical'
                                | 'both'
                            ) =>
                              updateParameter(
                                'wallpattern_dividers_enabled',
                                value
                              )
                            }
                          >
                            <SelectTrigger id="wallpattern_dividers_enabled">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="disabled">Disabled</SelectItem>
                              <SelectItem value="horizontal">
                                Horizontal Only
                              </SelectItem>
                              <SelectItem value="vertical">
                                Vertical Only
                              </SelectItem>
                              <SelectItem value="both">Both</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="wallpattern_hole_sides">
                              Hole Sides
                            </Label>
                            <Select
                              value={cupParams.wallpattern_hole_sides.toString()}
                              onValueChange={(value) =>
                                updateParameter(
                                  'wallpattern_hole_sides',
                                  parseInt(value) || 6
                                )
                              }
                            >
                              <SelectTrigger id="wallpattern_hole_sides">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="4">4 (Square)</SelectItem>
                                <SelectItem value="6">6 (Hex)</SelectItem>
                                <SelectItem value="8">8 (Octagon)</SelectItem>
                                <SelectItem value="64">64 (Circle)</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="wallpattern_hole_radius">
                              Hole Corner Radius (mm)
                            </Label>
                            <Input
                              id="wallpattern_hole_radius"
                              type="number"
                              step="0.1"
                              min="0"
                              value={cupParams.wallpattern_hole_radius}
                              onChange={(e) =>
                                updateParameter(
                                  'wallpattern_hole_radius',
                                  parseFloat(e.target.value) || 0.5
                                )
                              }
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="wallpattern_fill">
                            Pattern Fill Mode
                          </Label>
                          <Select
                            value={cupParams.wallpattern_fill}
                            onValueChange={(
                              value:
                                | 'none'
                                | 'space'
                                | 'crop'
                                | 'crophorizontal'
                                | 'cropvertical'
                                | 'crophorizontal_spacevertical'
                                | 'cropvertical_spacehorizontal'
                                | 'spacevertical'
                                | 'spacehorizontal'
                            ) => updateParameter('wallpattern_fill', value)}
                          >
                            <SelectTrigger id="wallpattern_fill">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="none">None</SelectItem>
                              <SelectItem value="space">Space</SelectItem>
                              <SelectItem value="crop">Crop</SelectItem>
                              <SelectItem value="crophorizontal">
                                Crop Horizontal
                              </SelectItem>
                              <SelectItem value="cropvertical">
                                Crop Vertical
                              </SelectItem>
                              <SelectItem value="crophorizontal_spacevertical">
                                Crop H, Space V
                              </SelectItem>
                              <SelectItem value="cropvertical_spacehorizontal">
                                Crop V, Space H
                              </SelectItem>
                              <SelectItem value="spacevertical">
                                Space Vertical
                              </SelectItem>
                              <SelectItem value="spacehorizontal">
                                Space Horizontal
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="wallpattern_border">
                              Border (mm)
                            </Label>
                            <Input
                              id="wallpattern_border"
                              type="number"
                              step="0.1"
                              min="0"
                              value={cupParams.wallpattern_border}
                              onChange={(e) =>
                                updateParameter(
                                  'wallpattern_border',
                                  parseFloat(e.target.value) || 0
                                )
                              }
                            />
                            <p className="text-xs text-muted-foreground">
                              0 = wall thickness
                            </p>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="wallpattern_depth">
                              Pattern Depth (mm)
                            </Label>
                            <Input
                              id="wallpattern_depth"
                              type="number"
                              step="0.1"
                              min="0"
                              value={cupParams.wallpattern_depth}
                              onChange={(e) =>
                                updateParameter(
                                  'wallpattern_depth',
                                  parseFloat(e.target.value) || 0
                                )
                              }
                            />
                            <p className="text-xs text-muted-foreground">
                              0 = wall width
                            </p>
                          </div>
                        </div>

                        {/* Advanced Pattern Options */}
                        <div className="pt-4 border-t">
                          <h5 className="font-medium mb-3">
                            Advanced Pattern Options
                          </h5>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="wallpattern_pattern_grid_chamfer">
                                Grid Chamfer (mm)
                              </Label>
                              <Input
                                id="wallpattern_pattern_grid_chamfer"
                                type="number"
                                step="0.1"
                                min="0"
                                value={
                                  cupParams.wallpattern_pattern_grid_chamfer
                                }
                                onChange={(e) =>
                                  updateParameter(
                                    'wallpattern_pattern_grid_chamfer',
                                    parseFloat(e.target.value) || 0
                                  )
                                }
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="wallpattern_pattern_voronoi_noise">
                                Voronoi Noise
                              </Label>
                              <Input
                                id="wallpattern_pattern_voronoi_noise"
                                type="number"
                                step="0.01"
                                min="0"
                                max="1"
                                value={
                                  cupParams.wallpattern_pattern_voronoi_noise
                                }
                                onChange={(e) =>
                                  updateParameter(
                                    'wallpattern_pattern_voronoi_noise',
                                    parseFloat(e.target.value) || 0.75
                                  )
                                }
                              />
                              <p className="text-xs text-muted-foreground">
                                For Voronoi patterns only
                              </p>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-4 mt-4">
                            <div className="space-y-2">
                              <Label htmlFor="wallpattern_pattern_brick_weight">
                                Brick Weight
                              </Label>
                              <Input
                                id="wallpattern_pattern_brick_weight"
                                type="number"
                                step="1"
                                min="1"
                                value={
                                  cupParams.wallpattern_pattern_brick_weight
                                }
                                onChange={(e) =>
                                  updateParameter(
                                    'wallpattern_pattern_brick_weight',
                                    parseInt(e.target.value) || 5
                                  )
                                }
                              />
                              <p className="text-xs text-muted-foreground">
                                For brick patterns only
                              </p>
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="wallpattern_pattern_quality">
                                Pattern Quality
                              </Label>
                              <Input
                                id="wallpattern_pattern_quality"
                                type="number"
                                step="0.1"
                                min="0.1"
                                max="2"
                                value={cupParams.wallpattern_pattern_quality}
                                onChange={(e) =>
                                  updateParameter(
                                    'wallpattern_pattern_quality',
                                    parseFloat(e.target.value) || 0.4
                                  )
                                }
                              />
                              <p className="text-xs text-muted-foreground">
                                Lower = higher quality (more detail)
                              </p>
                            </div>
                          </div>
                          <div className="mt-4">
                            <div className="flex items-center space-x-2">
                              <Switch
                                id="wallpattern_colored"
                                checked={
                                  cupParams.wallpattern_colored === 'enabled'
                                }
                                onCheckedChange={(checked) =>
                                  updateParameter(
                                    'wallpattern_colored',
                                    checked ? 'enabled' : 'disabled'
                                  )
                                }
                              />
                              <Label htmlFor="wallpattern_colored">
                                Colored Pattern (Preview Only)
                              </Label>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="finger-slide">
                  <AccordionTrigger>Finger Slide</AccordionTrigger>
                  <AccordionContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="fingerslide">Finger Slide Style</Label>
                      <Select
                        value={cupParams.fingerslide}
                        onValueChange={(
                          value: 'none' | 'rounded' | 'chamfered'
                        ) => updateParameter('fingerslide', value)}
                      >
                        <SelectTrigger id="fingerslide">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">None</SelectItem>
                          <SelectItem value="rounded">Rounded</SelectItem>
                          <SelectItem value="chamfered">Chamfered</SelectItem>
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-muted-foreground">
                        Adds larger corner fillets for easier finger access to
                        bins
                      </p>
                    </div>

                    {cupParams.fingerslide !== 'none' && (
                      <div className="space-y-4 pt-2 border-t">
                        <div className="space-y-2">
                          <Label htmlFor="fingerslide_radius">
                            Corner Fillet Radius
                          </Label>
                          <Input
                            id="fingerslide_radius"
                            type="number"
                            step="0.1"
                            value={cupParams.fingerslide_radius}
                            onChange={(e) =>
                              updateParameter(
                                'fingerslide_radius',
                                parseFloat(e.target.value) || -3
                              )
                            }
                          />
                          <p className="text-xs text-muted-foreground">
                            &gt;1 = radius in mm, &lt;0 = dimension/abs(n)
                            (e.g., -3 = 1/3 of width)
                          </p>
                        </div>

                        <div className="space-y-2">
                          <Label>Walls to Apply</Label>
                          <p className="text-xs text-muted-foreground mb-2">
                            0 = disabled, 1 = enabled using radius, &gt;1 =
                            override radius
                          </p>
                          <div className="grid grid-cols-4 gap-2">
                            <div className="space-y-1">
                              <Label
                                htmlFor="fingerslide_wall_front"
                                className="text-xs"
                              >
                                Front
                              </Label>
                              <Input
                                id="fingerslide_wall_front"
                                type="number"
                                min="0"
                                step="1"
                                value={cupParams.fingerslide_walls[0]}
                                onChange={(e) => {
                                  const newWalls = [
                                    ...cupParams.fingerslide_walls,
                                  ] as [number, number, number, number];
                                  newWalls[0] = parseFloat(e.target.value) || 0;
                                  updateParameter(
                                    'fingerslide_walls',
                                    newWalls
                                  );
                                }}
                              />
                            </div>
                            <div className="space-y-1">
                              <Label
                                htmlFor="fingerslide_wall_back"
                                className="text-xs"
                              >
                                Back
                              </Label>
                              <Input
                                id="fingerslide_wall_back"
                                type="number"
                                min="0"
                                step="1"
                                value={cupParams.fingerslide_walls[1]}
                                onChange={(e) => {
                                  const newWalls = [
                                    ...cupParams.fingerslide_walls,
                                  ] as [number, number, number, number];
                                  newWalls[1] = parseFloat(e.target.value) || 0;
                                  updateParameter(
                                    'fingerslide_walls',
                                    newWalls
                                  );
                                }}
                              />
                            </div>
                            <div className="space-y-1">
                              <Label
                                htmlFor="fingerslide_wall_left"
                                className="text-xs"
                              >
                                Left
                              </Label>
                              <Input
                                id="fingerslide_wall_left"
                                type="number"
                                min="0"
                                step="1"
                                value={cupParams.fingerslide_walls[2]}
                                onChange={(e) => {
                                  const newWalls = [
                                    ...cupParams.fingerslide_walls,
                                  ] as [number, number, number, number];
                                  newWalls[2] = parseFloat(e.target.value) || 0;
                                  updateParameter(
                                    'fingerslide_walls',
                                    newWalls
                                  );
                                }}
                              />
                            </div>
                            <div className="space-y-1">
                              <Label
                                htmlFor="fingerslide_wall_right"
                                className="text-xs"
                              >
                                Right
                              </Label>
                              <Input
                                id="fingerslide_wall_right"
                                type="number"
                                min="0"
                                step="1"
                                value={cupParams.fingerslide_walls[3]}
                                onChange={(e) => {
                                  const newWalls = [
                                    ...cupParams.fingerslide_walls,
                                  ] as [number, number, number, number];
                                  newWalls[3] = parseFloat(e.target.value) || 0;
                                  updateParameter(
                                    'fingerslide_walls',
                                    newWalls
                                  );
                                }}
                              />
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center space-x-2">
                          <Switch
                            id="fingerslide_lip_aligned"
                            checked={cupParams.fingerslide_lip_aligned}
                            onCheckedChange={(checked) =>
                              updateParameter(
                                'fingerslide_lip_aligned',
                                checked
                              )
                            }
                          />
                          <Label htmlFor="fingerslide_lip_aligned">
                            Align with Lip
                          </Label>
                        </div>
                      </div>
                    )}
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="tapered-corner">
                  <AccordionTrigger>Tapered Corner</AccordionTrigger>
                  <AccordionContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="tapered_corner">
                        Tapered Corner Style
                      </Label>
                      <Select
                        value={cupParams.tapered_corner}
                        onValueChange={(
                          value: 'none' | 'rounded' | 'chamfered'
                        ) => updateParameter('tapered_corner', value)}
                      >
                        <SelectTrigger id="tapered_corner">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">None</SelectItem>
                          <SelectItem value="rounded">Rounded</SelectItem>
                          <SelectItem value="chamfered">Chamfered</SelectItem>
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-muted-foreground">
                        Adds tapered corners to the bin for easier access
                      </p>
                    </div>

                    {cupParams.tapered_corner !== 'none' && (
                      <div className="space-y-4 pt-2 border-t">
                        <div className="space-y-2">
                          <Label htmlFor="tapered_corner_size">
                            Corner Size (mm)
                          </Label>
                          <Input
                            id="tapered_corner_size"
                            type="number"
                            step="0.1"
                            min="0.1"
                            value={cupParams.tapered_corner_size}
                            onChange={(e) =>
                              updateParameter(
                                'tapered_corner_size',
                                parseFloat(e.target.value) || 10
                              )
                            }
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="tapered_setback">Setback (mm)</Label>
                          <Input
                            id="tapered_setback"
                            type="number"
                            step="0.1"
                            value={cupParams.tapered_setback}
                            onChange={(e) =>
                              updateParameter(
                                'tapered_setback',
                                parseFloat(e.target.value) || -1
                              )
                            }
                          />
                          <p className="text-xs text-muted-foreground">
                            -1 = default (gridfinity_corner_radius/2)
                          </p>
                        </div>
                      </div>
                    )}
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="sliding-lid">
                  <AccordionTrigger>Sliding Lid</AccordionTrigger>
                  <AccordionContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label htmlFor="sliding_lid_enabled">
                          Enable Sliding Lid
                        </Label>
                        <p className="text-sm text-muted-foreground">
                          Add a sliding lid to the bin
                        </p>
                      </div>
                      <Switch
                        id="sliding_lid_enabled"
                        checked={cupParams.sliding_lid_enabled}
                        onCheckedChange={(checked) =>
                          updateParameter('sliding_lid_enabled', checked)
                        }
                      />
                    </div>

                    {cupParams.sliding_lid_enabled && (
                      <div className="space-y-4 pt-4 border-t">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="sliding_lid_thickness">
                              Lid Thickness (mm)
                            </Label>
                            <Input
                              id="sliding_lid_thickness"
                              type="number"
                              step="0.1"
                              min="0"
                              value={cupParams.sliding_lid_thickness}
                              onChange={(e) =>
                                updateParameter(
                                  'sliding_lid_thickness',
                                  parseFloat(e.target.value) || 0
                                )
                              }
                            />
                            <p className="text-xs text-muted-foreground">
                              0 = wall_thickness * 2
                            </p>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="sliding_clearance">
                              Clearance (mm)
                            </Label>
                            <Input
                              id="sliding_clearance"
                              type="number"
                              step="0.01"
                              min="0"
                              value={cupParams.sliding_clearance}
                              onChange={(e) =>
                                updateParameter(
                                  'sliding_clearance',
                                  parseFloat(e.target.value) || 0.1
                                )
                              }
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="sliding_min_wallThickness">
                              Min Wall Thickness (mm)
                            </Label>
                            <Input
                              id="sliding_min_wallThickness"
                              type="number"
                              step="0.1"
                              min="0"
                              value={cupParams.sliding_min_wallThickness}
                              onChange={(e) =>
                                updateParameter(
                                  'sliding_min_wallThickness',
                                  parseFloat(e.target.value) || 0
                                )
                              }
                            />
                            <p className="text-xs text-muted-foreground">
                              0 = wall_thickness/2
                            </p>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="sliding_min_support">
                              Min Support (mm)
                            </Label>
                            <Input
                              id="sliding_min_support"
                              type="number"
                              step="0.1"
                              min="0"
                              value={cupParams.sliding_min_support}
                              onChange={(e) =>
                                updateParameter(
                                  'sliding_min_support',
                                  parseFloat(e.target.value) || 0
                                )
                              }
                            />
                            <p className="text-xs text-muted-foreground">
                              0 = default_sliding_lid_thickness/2
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center space-x-2">
                          <Switch
                            id="sliding_lid_lip_enabled"
                            checked={cupParams.sliding_lid_lip_enabled}
                            onCheckedChange={(checked) =>
                              updateParameter(
                                'sliding_lid_lip_enabled',
                                checked
                              )
                            }
                          />
                          <Label htmlFor="sliding_lid_lip_enabled">
                            Enable Lid Lip
                          </Label>
                        </div>
                      </div>
                    )}
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="floor-pattern">
                  <AccordionTrigger>Floor Pattern</AccordionTrigger>
                  <AccordionContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label htmlFor="floorpattern_enabled">
                          Enable Floor Pattern
                        </Label>
                        <p className="text-sm text-muted-foreground">
                          Add decorative patterns to the floor
                        </p>
                      </div>
                      <Switch
                        id="floorpattern_enabled"
                        checked={cupParams.floorpattern_enabled}
                        onCheckedChange={(checked) =>
                          updateParameter('floorpattern_enabled', checked)
                        }
                      />
                    </div>

                    {cupParams.floorpattern_enabled && (
                      <div className="space-y-4 pt-4 border-t">
                        <div className="space-y-2">
                          <Label htmlFor="floorpattern_style">
                            Pattern Style
                          </Label>
                          <Select
                            value={cupParams.floorpattern_style}
                            onValueChange={(
                              value:
                                | 'hexgrid'
                                | 'grid'
                                | 'voronoi'
                                | 'voronoigrid'
                                | 'voronoihexgrid'
                                | 'brick'
                                | 'brickoffset'
                            ) => updateParameter('floorpattern_style', value)}
                          >
                            <SelectTrigger id="floorpattern_style">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="hexgrid">
                                Hexagonal Grid
                              </SelectItem>
                              <SelectItem value="grid">Square Grid</SelectItem>
                              <SelectItem value="voronoi">Voronoi</SelectItem>
                              <SelectItem value="voronoigrid">
                                Voronoi Grid
                              </SelectItem>
                              <SelectItem value="voronoihexgrid">
                                Voronoi Hex Grid
                              </SelectItem>
                              <SelectItem value="brick">Brick</SelectItem>
                              <SelectItem value="brickoffset">
                                Brick Offset
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="floorpattern_strength">
                              Pattern Strength
                            </Label>
                            <Input
                              id="floorpattern_strength"
                              type="number"
                              step="0.1"
                              min="0"
                              value={cupParams.floorpattern_strength}
                              onChange={(e) =>
                                updateParameter(
                                  'floorpattern_strength',
                                  parseFloat(e.target.value) || 2
                                )
                              }
                            />
                          </div>
                          <div className="space-y-2">
                            <div className="flex items-center space-x-2">
                              <Switch
                                id="floorpattern_rotate_grid"
                                checked={cupParams.floorpattern_rotate_grid}
                                onCheckedChange={(checked) =>
                                  updateParameter(
                                    'floorpattern_rotate_grid',
                                    checked
                                  )
                                }
                              />
                              <Label htmlFor="floorpattern_rotate_grid">
                                Rotate Grid
                              </Label>
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="floorpattern_cell_width">
                              Cell Width (mm)
                            </Label>
                            <Input
                              id="floorpattern_cell_width"
                              type="number"
                              step="0.1"
                              min="0.1"
                              value={cupParams.floorpattern_cell_size[0]}
                              onChange={(e) =>
                                updateParameter('floorpattern_cell_size', [
                                  parseFloat(e.target.value) || 10,
                                  cupParams.floorpattern_cell_size[1],
                                ])
                              }
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="floorpattern_cell_depth">
                              Cell Depth (mm)
                            </Label>
                            <Input
                              id="floorpattern_cell_depth"
                              type="number"
                              step="0.1"
                              min="0.1"
                              value={cupParams.floorpattern_cell_size[1]}
                              onChange={(e) =>
                                updateParameter('floorpattern_cell_size', [
                                  cupParams.floorpattern_cell_size[0],
                                  parseFloat(e.target.value) || 10,
                                ])
                              }
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="floorpattern_hole_sides">
                              Hole Sides
                            </Label>
                            <Select
                              value={cupParams.floorpattern_hole_sides.toString()}
                              onValueChange={(value) =>
                                updateParameter(
                                  'floorpattern_hole_sides',
                                  parseInt(value) || 6
                                )
                              }
                            >
                              <SelectTrigger id="floorpattern_hole_sides">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="4">4 (Square)</SelectItem>
                                <SelectItem value="6">6 (Hex)</SelectItem>
                                <SelectItem value="8">8 (Octagon)</SelectItem>
                                <SelectItem value="64">64 (Circle)</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="floorpattern_hole_radius">
                              Hole Corner Radius (mm)
                            </Label>
                            <Input
                              id="floorpattern_hole_radius"
                              type="number"
                              step="0.1"
                              min="0"
                              value={cupParams.floorpattern_hole_radius}
                              onChange={(e) =>
                                updateParameter(
                                  'floorpattern_hole_radius',
                                  parseFloat(e.target.value) || 0.5
                                )
                              }
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="floorpattern_fill">
                            Pattern Fill Mode
                          </Label>
                          <Select
                            value={cupParams.floorpattern_fill}
                            onValueChange={(
                              value:
                                | 'none'
                                | 'space'
                                | 'crop'
                                | 'crophorizontal'
                                | 'cropvertical'
                                | 'crophorizontal_spacevertical'
                                | 'cropvertical_spacehorizontal'
                                | 'spacevertical'
                                | 'spacehorizontal'
                            ) => updateParameter('floorpattern_fill', value)}
                          >
                            <SelectTrigger id="floorpattern_fill">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="none">None</SelectItem>
                              <SelectItem value="space">Space</SelectItem>
                              <SelectItem value="crop">Crop</SelectItem>
                              <SelectItem value="crophorizontal">
                                Crop Horizontal
                              </SelectItem>
                              <SelectItem value="cropvertical">
                                Crop Vertical
                              </SelectItem>
                              <SelectItem value="crophorizontal_spacevertical">
                                Crop H, Space V
                              </SelectItem>
                              <SelectItem value="cropvertical_spacehorizontal">
                                Crop V, Space H
                              </SelectItem>
                              <SelectItem value="spacevertical">
                                Space Vertical
                              </SelectItem>
                              <SelectItem value="spacehorizontal">
                                Space Horizontal
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="floorpattern_border">
                              Border (mm)
                            </Label>
                            <Input
                              id="floorpattern_border"
                              type="number"
                              step="0.1"
                              min="0"
                              value={cupParams.floorpattern_border}
                              onChange={(e) =>
                                updateParameter(
                                  'floorpattern_border',
                                  parseFloat(e.target.value) || 0
                                )
                              }
                            />
                            <p className="text-xs text-muted-foreground">
                              0 = wall thickness
                            </p>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="floorpattern_depth">
                              Pattern Depth (mm)
                            </Label>
                            <Input
                              id="floorpattern_depth"
                              type="number"
                              step="0.1"
                              min="0"
                              value={cupParams.floorpattern_depth}
                              onChange={(e) =>
                                updateParameter(
                                  'floorpattern_depth',
                                  parseFloat(e.target.value) || 0
                                )
                              }
                            />
                            <p className="text-xs text-muted-foreground">
                              0 = wall width
                            </p>
                          </div>
                        </div>

                        {/* Advanced Floor Pattern Options */}
                        <div className="pt-4 border-t">
                          <h5 className="font-medium mb-3">
                            Advanced Pattern Options
                          </h5>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="floorpattern_pattern_grid_chamfer">
                                Grid Chamfer (mm)
                              </Label>
                              <Input
                                id="floorpattern_pattern_grid_chamfer"
                                type="number"
                                step="0.1"
                                min="0"
                                value={
                                  cupParams.floorpattern_pattern_grid_chamfer
                                }
                                onChange={(e) =>
                                  updateParameter(
                                    'floorpattern_pattern_grid_chamfer',
                                    parseFloat(e.target.value) || 0
                                  )
                                }
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="floorpattern_pattern_voronoi_noise">
                                Voronoi Noise
                              </Label>
                              <Input
                                id="floorpattern_pattern_voronoi_noise"
                                type="number"
                                step="0.01"
                                min="0"
                                max="1"
                                value={
                                  cupParams.floorpattern_pattern_voronoi_noise
                                }
                                onChange={(e) =>
                                  updateParameter(
                                    'floorpattern_pattern_voronoi_noise',
                                    parseFloat(e.target.value) || 0.75
                                  )
                                }
                              />
                              <p className="text-xs text-muted-foreground">
                                For Voronoi patterns only
                              </p>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-4 mt-4">
                            <div className="space-y-2">
                              <Label htmlFor="floorpattern_pattern_brick_weight">
                                Brick Weight
                              </Label>
                              <Input
                                id="floorpattern_pattern_brick_weight"
                                type="number"
                                step="1"
                                min="1"
                                value={
                                  cupParams.floorpattern_pattern_brick_weight
                                }
                                onChange={(e) =>
                                  updateParameter(
                                    'floorpattern_pattern_brick_weight',
                                    parseInt(e.target.value) || 5
                                  )
                                }
                              />
                              <p className="text-xs text-muted-foreground">
                                For brick patterns only
                              </p>
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="floorpattern_pattern_quality">
                                Pattern Quality
                              </Label>
                              <Input
                                id="floorpattern_pattern_quality"
                                type="number"
                                step="0.1"
                                min="0.1"
                                max="2"
                                value={cupParams.floorpattern_pattern_quality}
                                onChange={(e) =>
                                  updateParameter(
                                    'floorpattern_pattern_quality',
                                    parseFloat(e.target.value) || 0.4
                                  )
                                }
                              />
                              <p className="text-xs text-muted-foreground">
                                Lower = higher quality (more detail)
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="extendable">
                  <AccordionTrigger>Extendable</AccordionTrigger>
                  <AccordionContent className="space-y-4">
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="extension_x_enabled">X Extension</Label>
                        <Select
                          value={cupParams.extension_x_enabled}
                          onValueChange={(
                            value: 'disabled' | 'front' | 'back'
                          ) => updateParameter('extension_x_enabled', value)}
                        >
                          <SelectTrigger id="extension_x_enabled">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="disabled">Disabled</SelectItem>
                            <SelectItem value="front">Front</SelectItem>
                            <SelectItem value="back">Back</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {cupParams.extension_x_enabled !== 'disabled' && (
                        <div className="space-y-2 pl-4 border-l-2">
                          <Label htmlFor="extension_x_position">
                            X Position (0-1)
                          </Label>
                          <Input
                            id="extension_x_position"
                            type="number"
                            step="0.01"
                            min="0"
                            max="1"
                            value={cupParams.extension_x_position}
                            onChange={(e) =>
                              updateParameter(
                                'extension_x_position',
                                parseFloat(e.target.value) || 0.5
                              )
                            }
                          />
                          <p className="text-xs text-muted-foreground">
                            Position ratio along X axis
                          </p>
                        </div>
                      )}

                      <div className="space-y-2">
                        <Label htmlFor="extension_y_enabled">Y Extension</Label>
                        <Select
                          value={cupParams.extension_y_enabled}
                          onValueChange={(
                            value: 'disabled' | 'front' | 'back'
                          ) => updateParameter('extension_y_enabled', value)}
                        >
                          <SelectTrigger id="extension_y_enabled">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="disabled">Disabled</SelectItem>
                            <SelectItem value="front">Front</SelectItem>
                            <SelectItem value="back">Back</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {cupParams.extension_y_enabled !== 'disabled' && (
                        <div className="space-y-2 pl-4 border-l-2">
                          <Label htmlFor="extension_y_position">
                            Y Position (0-1)
                          </Label>
                          <Input
                            id="extension_y_position"
                            type="number"
                            step="0.01"
                            min="0"
                            max="1"
                            value={cupParams.extension_y_position}
                            onChange={(e) =>
                              updateParameter(
                                'extension_y_position',
                                parseFloat(e.target.value) || 0.5
                              )
                            }
                          />
                          <p className="text-xs text-muted-foreground">
                            Position ratio along Y axis
                          </p>
                        </div>
                      )}

                      {(cupParams.extension_x_enabled !== 'disabled' ||
                        cupParams.extension_y_enabled !== 'disabled') && (
                        <div className="pt-4 border-t space-y-4">
                          <div className="flex items-center space-x-2">
                            <Switch
                              id="extension_tabs_enabled"
                              checked={cupParams.extension_tabs_enabled}
                              onCheckedChange={(checked) =>
                                updateParameter(
                                  'extension_tabs_enabled',
                                  checked
                                )
                              }
                            />
                            <Label htmlFor="extension_tabs_enabled">
                              Enable Tabs
                            </Label>
                          </div>

                          {cupParams.extension_tabs_enabled && (
                            <div className="space-y-2 pl-4 border-l-2">
                              <Label>Tab Size</Label>
                              <p className="text-xs text-muted-foreground mb-2">
                                [height, width, thickness, style] - width 0 =
                                height, thickness 0 = 1.4
                              </p>
                              <div className="grid grid-cols-4 gap-2">
                                <div className="space-y-1">
                                  <Label
                                    htmlFor="extension_tab_height"
                                    className="text-xs"
                                  >
                                    Height
                                  </Label>
                                  <Input
                                    id="extension_tab_height"
                                    type="number"
                                    step="0.1"
                                    min="0"
                                    value={cupParams.extension_tab_size[0]}
                                    onChange={(e) => {
                                      const newSize = [
                                        ...cupParams.extension_tab_size,
                                      ] as [number, number, number, number];
                                      newSize[0] =
                                        parseFloat(e.target.value) || 10;
                                      updateParameter(
                                        'extension_tab_size',
                                        newSize
                                      );
                                    }}
                                  />
                                </div>
                                <div className="space-y-1">
                                  <Label
                                    htmlFor="extension_tab_width"
                                    className="text-xs"
                                  >
                                    Width
                                  </Label>
                                  <Input
                                    id="extension_tab_width"
                                    type="number"
                                    step="0.1"
                                    min="0"
                                    value={cupParams.extension_tab_size[1]}
                                    onChange={(e) => {
                                      const newSize = [
                                        ...cupParams.extension_tab_size,
                                      ] as [number, number, number, number];
                                      newSize[1] =
                                        parseFloat(e.target.value) || 0;
                                      updateParameter(
                                        'extension_tab_size',
                                        newSize
                                      );
                                    }}
                                  />
                                </div>
                                <div className="space-y-1">
                                  <Label
                                    htmlFor="extension_tab_thickness"
                                    className="text-xs"
                                  >
                                    Thickness
                                  </Label>
                                  <Input
                                    id="extension_tab_thickness"
                                    type="number"
                                    step="0.1"
                                    min="0"
                                    value={cupParams.extension_tab_size[2]}
                                    onChange={(e) => {
                                      const newSize = [
                                        ...cupParams.extension_tab_size,
                                      ] as [number, number, number, number];
                                      newSize[2] =
                                        parseFloat(e.target.value) || 0;
                                      updateParameter(
                                        'extension_tab_size',
                                        newSize
                                      );
                                    }}
                                  />
                                </div>
                                <div className="space-y-1">
                                  <Label
                                    htmlFor="extension_tab_style"
                                    className="text-xs"
                                  >
                                    Style
                                  </Label>
                                  <Input
                                    id="extension_tab_style"
                                    type="number"
                                    step="1"
                                    min="0"
                                    max="2"
                                    value={cupParams.extension_tab_size[3]}
                                    onChange={(e) => {
                                      const newSize = [
                                        ...cupParams.extension_tab_size,
                                      ] as [number, number, number, number];
                                      newSize[3] =
                                        parseInt(e.target.value) || 0;
                                      updateParameter(
                                        'extension_tab_size',
                                        newSize
                                      );
                                    }}
                                  />
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="bottom-text">
                  <AccordionTrigger>Bottom Text</AccordionTrigger>
                  <AccordionContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label htmlFor="text_1">Add Bin Size to Bottom</Label>
                        <p className="text-sm text-muted-foreground">
                          Automatically add bin dimensions to the bottom
                        </p>
                      </div>
                      <Switch
                        id="text_1"
                        checked={cupParams.text_1}
                        onCheckedChange={(checked) =>
                          updateParameter('text_1', checked)
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label htmlFor="text_2">Add Custom Text</Label>
                        <p className="text-sm text-muted-foreground">
                          Add free-form text to the bottom (date, serial, etc.)
                        </p>
                      </div>
                      <Switch
                        id="text_2"
                        checked={cupParams.text_2}
                        onCheckedChange={(checked) =>
                          updateParameter('text_2', checked)
                        }
                      />
                    </div>

                    {(cupParams.text_1 || cupParams.text_2) && (
                      <div className="space-y-4 pt-4 border-t">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="text_size">Font Size (mm)</Label>
                            <Input
                              id="text_size"
                              type="number"
                              step="0.1"
                              min="0"
                              value={cupParams.text_size}
                              onChange={(e) =>
                                updateParameter(
                                  'text_size',
                                  parseFloat(e.target.value) || 0
                                )
                              }
                            />
                            <p className="text-xs text-muted-foreground">
                              0 = auto size
                            </p>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="text_depth">Text Depth (mm)</Label>
                            <Input
                              id="text_depth"
                              type="number"
                              step="0.01"
                              min="0"
                              value={cupParams.text_depth}
                              onChange={(e) =>
                                updateParameter(
                                  'text_depth',
                                  parseFloat(e.target.value) || 0.3
                                )
                              }
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="text_offset_x">
                              Text Offset X (mm)
                            </Label>
                            <Input
                              id="text_offset_x"
                              type="number"
                              step="0.1"
                              value={cupParams.text_offset[0]}
                              onChange={(e) => {
                                const newOffset = [
                                  ...cupParams.text_offset,
                                ] as [number, number];
                                newOffset[0] = parseFloat(e.target.value) || 0;
                                updateParameter('text_offset', newOffset);
                              }}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="text_offset_y">
                              Text Offset Y (mm)
                            </Label>
                            <Input
                              id="text_offset_y"
                              type="number"
                              step="0.1"
                              value={cupParams.text_offset[1]}
                              onChange={(e) => {
                                const newOffset = [
                                  ...cupParams.text_offset,
                                ] as [number, number];
                                newOffset[1] = parseFloat(e.target.value) || 0;
                                updateParameter('text_offset', newOffset);
                              }}
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="text_font">Font</Label>
                          <Select
                            value={cupParams.text_font}
                            onValueChange={(
                              value: 'Aldo' | 'B612' | 'Open Sans' | 'Ubuntu'
                            ) => updateParameter('text_font', value)}
                          >
                            <SelectTrigger id="text_font">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Aldo">Aldo</SelectItem>
                              <SelectItem value="B612">B612</SelectItem>
                              <SelectItem value="Open Sans">
                                Open Sans
                              </SelectItem>
                              <SelectItem value="Ubuntu">Ubuntu</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        {cupParams.text_2 && (
                          <div className="space-y-2">
                            <Label htmlFor="text_2_text">Custom Text</Label>
                            <Input
                              id="text_2_text"
                              type="text"
                              value={cupParams.text_2_text}
                              onChange={(e) =>
                                updateParameter('text_2_text', e.target.value)
                              }
                              placeholder="Gridfinity Extended"
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    );
  }

  // Fallback for unknown model types
  const modelInfo = MODEL_TYPES[modelType as ModelType];
  return (
    <Card>
      <CardHeader>
        <CardTitle>Parameters</CardTitle>
        <CardDescription>
          Parameter configuration for {modelInfo?.name || 'Unknown Model'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">
          Parameter configuration for this model type is coming soon!
        </p>
      </CardContent>
    </Card>
  );
}

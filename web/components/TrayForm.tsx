'use client';

import { useState, useEffect } from 'react';
import { TrayParameters } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Info } from 'lucide-react';

interface TrayFormProps {
  parameters: TrayParameters;
  onParametersChange: (params: TrayParameters) => void;
}

export default function TrayForm({
  parameters,
  onParametersChange,
}: TrayFormProps) {
  const updateParameter = <K extends keyof TrayParameters>(
    key: K,
    value: TrayParameters[K]
  ) => {
    onParametersChange({ ...parameters, [key]: value });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Parameters</CardTitle>
        <CardDescription>Configure your Gridfinity Tray</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="dimensions" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="dimensions">Dimensions</TabsTrigger>
            <TabsTrigger value="tray">Tray Options</TabsTrigger>
            <TabsTrigger value="base">Base</TabsTrigger>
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
                        <p>Width in Gridfinity units. 1 unit = 42mm</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
                <Input
                  id="width"
                  type="number"
                  step="0.5"
                  min="0.5"
                  value={parameters.width[0]}
                  onChange={(e) =>
                    updateParameter('width', [parseFloat(e.target.value) || 0, parameters.width[1]])
                  }
                />
                <p className="text-xs text-muted-foreground">
                  {((parameters.width[0] || 0) * 42 + (parameters.width[1] || 0)).toFixed(1)}mm
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="depth">Depth (42mm Units)</Label>
                <Input
                  id="depth"
                  type="number"
                  step="0.5"
                  min="0.5"
                  value={parameters.depth[0]}
                  onChange={(e) =>
                    updateParameter('depth', [parseFloat(e.target.value) || 0, parameters.depth[1]])
                  }
                />
                <p className="text-xs text-muted-foreground">
                  {((parameters.depth[0] || 0) * 42 + (parameters.depth[1] || 0)).toFixed(1)}mm
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="height">Height (7mm Units)</Label>
                <Input
                  id="height"
                  type="number"
                  step="0.5"
                  min="1"
                  value={parameters.height[0]}
                  onChange={(e) =>
                    updateParameter('height', [parseFloat(e.target.value) || 0, parameters.height[1]])
                  }
                />
                <p className="text-xs text-muted-foreground">
                  {((parameters.height[0] || 0) * 7 + (parameters.height[1] || 0)).toFixed(1)}mm
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-4 border-t">
              <div className="space-y-2">
                <Label htmlFor="wall_thickness">Wall Thickness (mm)</Label>
                <Input
                  id="wall_thickness"
                  type="number"
                  step="0.01"
                  min="0"
                  value={parameters.wall_thickness}
                  onChange={(e) =>
                    updateParameter('wall_thickness', parseFloat(e.target.value) || 0)
                  }
                />
                <p className="text-xs text-muted-foreground">0 = auto</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="headroom">Headroom (mm)</Label>
                <Input
                  id="headroom"
                  type="number"
                  step="0.1"
                  min="0"
                  value={parameters.headroom}
                  onChange={(e) =>
                    updateParameter('headroom', parseFloat(e.target.value) || 0)
                  }
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="tray" className="space-y-4 mt-4">
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="tray_corner_radius">Corner Radius (mm)</Label>
                  <Input
                    id="tray_corner_radius"
                    type="number"
                    step="0.1"
                    min="0"
                    value={parameters.tray_corner_radius}
                    onChange={(e) =>
                      updateParameter('tray_corner_radius', parseFloat(e.target.value) || 0)
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tray_spacing">Spacing (mm)</Label>
                  <Input
                    id="tray_spacing"
                    type="number"
                    step="0.1"
                    min="0"
                    value={parameters.tray_spacing}
                    onChange={(e) =>
                      updateParameter('tray_spacing', parseFloat(e.target.value) || 0)
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="tray_vertical_compartments">Vertical Compartments</Label>
                  <Input
                    id="tray_vertical_compartments"
                    type="number"
                    min="1"
                    value={parameters.tray_vertical_compartments}
                    onChange={(e) =>
                      updateParameter('tray_vertical_compartments', parseInt(e.target.value) || 1)
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tray_horizontal_compartments">Horizontal Compartments</Label>
                  <Input
                    id="tray_horizontal_compartments"
                    type="number"
                    min="1"
                    value={parameters.tray_horizontal_compartments}
                    onChange={(e) =>
                      updateParameter('tray_horizontal_compartments', parseInt(e.target.value) || 1)
                    }
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="tray_custom_compartments">Custom Compartments</Label>
                <Input
                  id="tray_custom_compartments"
                  type="text"
                  value={parameters.tray_custom_compartments}
                  onChange={(e) =>
                    updateParameter('tray_custom_compartments', e.target.value)
                  }
                  placeholder="0,0,2,1|2,0,2,1,2,5"
                />
                <p className="text-xs text-muted-foreground">
                  Format: xpos,ypos,xsize,ysize,radius,depth (pipe-separated)
                </p>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="base" className="space-y-4 mt-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="enable_magnets">Enable Magnets</Label>
                  <p className="text-sm text-muted-foreground">
                    Add magnet slots to the base
                  </p>
                </div>
                <Switch
                  id="enable_magnets"
                  checked={parameters.enable_magnets}
                  onCheckedChange={(checked) => updateParameter('enable_magnets', checked)}
                />
              </div>

              {parameters.enable_magnets && (
                <div className="grid grid-cols-2 gap-4 ml-6">
                  <div className="space-y-2">
                    <Label htmlFor="magnet_diameter">Magnet Diameter (mm)</Label>
                    <Input
                      id="magnet_diameter"
                      type="number"
                      step="0.1"
                      min="0"
                      value={parameters.magnet_size[0]}
                      onChange={(e) =>
                        updateParameter('magnet_size', [
                          parseFloat(e.target.value) || 0,
                          parameters.magnet_size[1],
                        ])
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="magnet_height">Magnet Height (mm)</Label>
                    <Input
                      id="magnet_height"
                      type="number"
                      step="0.1"
                      min="0"
                      value={parameters.magnet_size[1]}
                      onChange={(e) =>
                        updateParameter('magnet_size', [
                          parameters.magnet_size[0],
                          parseFloat(e.target.value) || 0,
                        ])
                      }
                    />
                  </div>
                </div>
              )}
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="half_pitch">Half Pitch</Label>
                  <p className="text-sm text-muted-foreground">
                    Subdivide bottom pads to allow half-cell offsets
                  </p>
                </div>
                <Switch
                  id="half_pitch"
                  checked={parameters.half_pitch}
                  onCheckedChange={(checked) =>
                    updateParameter('half_pitch', checked)
                  }
                />
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}


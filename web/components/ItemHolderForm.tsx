'use client';

import { ItemHolderParameters } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';

interface ItemHolderFormProps {
  parameters: ItemHolderParameters;
  onParametersChange: (params: ItemHolderParameters) => void;
}

export default function ItemHolderForm({
  parameters,
  onParametersChange,
}: ItemHolderFormProps) {
  const updateParameter = <K extends keyof ItemHolderParameters>(
    key: K,
    value: ItemHolderParameters[K]
  ) => {
    onParametersChange({ ...parameters, [key]: value });
  };

  const isCustom = (value: string) => value === 'custom';

  return (
    <Card>
      <CardHeader>
        <CardTitle>Parameters</CardTitle>
        <CardDescription>Configure your Gridfinity Item Holder</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="dimensions" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="dimensions">Dimensions</TabsTrigger>
            <TabsTrigger value="item">Item</TabsTrigger>
            <TabsTrigger value="layout">Layout</TabsTrigger>
            <TabsTrigger value="base">Base</TabsTrigger>
          </TabsList>

          <TabsContent value="dimensions" className="space-y-4 mt-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="width">Width (42mm Units)</Label>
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
          </TabsContent>

          <TabsContent value="item" className="space-y-4 mt-4">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="itemholder_known_tools">Known Tools</Label>
                <Select
                  value={parameters.itemholder_known_tools}
                  onValueChange={(value) => updateParameter('itemholder_known_tools', value)}
                >
                  <SelectTrigger id="itemholder_known_tools">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="custom">Custom</SelectItem>
                    <SelectItem value="4hexshank">4mm Hex Shank</SelectItem>
                    <SelectItem value="1/4hexshank">1/4 Hex Shank</SelectItem>
                    <SelectItem value="1/4hexshanklong">1/4 Hex Long Shank</SelectItem>
                    <SelectItem value="5/16hexshank">5/16 Hex Shank</SelectItem>
                    <SelectItem value="3/8hexshank">3/8 Hex Shank</SelectItem>
                    <SelectItem value="1/2shank">1/2 inch router bit</SelectItem>
                    <SelectItem value="12shank">12mm router bit</SelectItem>
                    <SelectItem value="10shank">10mm router bit</SelectItem>
                    <SelectItem value="3/8shank">3/8 inch router bit</SelectItem>
                    <SelectItem value="8shank">8mm router bit</SelectItem>
                    <SelectItem value="1/4shank">1/4 inch router bit</SelectItem>
                    <SelectItem value="6shank">6mm router bit</SelectItem>
                    <SelectItem value="1/8shank">1/8 inch Dremel router bit</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {isCustom(parameters.itemholder_known_tools) && (
                <div className="space-y-4 border-t pt-4">
                  <div className="space-y-2">
                    <Label htmlFor="itemholder_hole_base_shape">Hole Base Shape</Label>
                    <Select
                      value={parameters.itemholder_hole_base_shape}
                      onValueChange={(value: 'round' | 'square' | 'halfround' | 'multicard' | 'custom') =>
                        updateParameter('itemholder_hole_base_shape', value)
                      }
                    >
                      <SelectTrigger id="itemholder_hole_base_shape">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="round">Round</SelectItem>
                        <SelectItem value="square">Square</SelectItem>
                        <SelectItem value="halfround">Half Round</SelectItem>
                        <SelectItem value="multicard">Multi Card</SelectItem>
                        <SelectItem value="custom">Custom</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="itemholder_hole_diameter">Hole Diameter (mm)</Label>
                      <Input
                        id="itemholder_hole_diameter"
                        type="number"
                        step="0.1"
                        min="0"
                        value={parameters.itemholder_hole_diameter}
                        onChange={(e) =>
                          updateParameter('itemholder_hole_diameter', parseFloat(e.target.value) || 0)
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="itemholder_hole_sides">Hole Sides</Label>
                      <Input
                        id="itemholder_hole_sides"
                        type="number"
                        min="3"
                        value={parameters.itemholder_hole_sides}
                        onChange={(e) =>
                          updateParameter('itemholder_hole_sides', parseInt(e.target.value) || 4)
                        }
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="itemholder_hole_size_x">Hole Size X (mm)</Label>
                      <Input
                        id="itemholder_hole_size_x"
                        type="number"
                        step="0.1"
                        min="0"
                        value={parameters.itemholder_hole_size[0]}
                        onChange={(e) =>
                          updateParameter('itemholder_hole_size', [
                            parseFloat(e.target.value) || 0,
                            parameters.itemholder_hole_size[1],
                          ])
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="itemholder_hole_size_y">Hole Size Y (mm)</Label>
                      <Input
                        id="itemholder_hole_size_y"
                        type="number"
                        step="0.1"
                        min="0"
                        value={parameters.itemholder_hole_size[1]}
                        onChange={(e) =>
                          updateParameter('itemholder_hole_size', [
                            parameters.itemholder_hole_size[0],
                            parseFloat(e.target.value) || 0,
                          ])
                        }
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4 border-t pt-4">
                <div className="space-y-2">
                  <Label htmlFor="itemholder_hole_clearance">Hole Clearance (mm)</Label>
                  <Input
                    id="itemholder_hole_clearance"
                    type="number"
                    step="0.01"
                    min="0"
                    value={parameters.itemholder_hole_clearance}
                    onChange={(e) =>
                      updateParameter('itemholder_hole_clearance', parseFloat(e.target.value) || 0)
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="itemholder_hole_chamfer">Hole Chamfer (mm)</Label>
                  <Input
                    id="itemholder_hole_chamfer"
                    type="number"
                    step="0.1"
                    min="0"
                    value={parameters.itemholder_hole_chamfer}
                    onChange={(e) =>
                      updateParameter('itemholder_hole_chamfer', parseFloat(e.target.value) || 0)
                    }
                  />
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="layout" className="space-y-4 mt-4">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="itemholder_grid_style">Grid Style</Label>
                <Select
                  value={parameters.itemholder_grid_style}
                  onValueChange={(value: 'square' | 'hex' | 'auto') =>
                    updateParameter('itemholder_grid_style', value)
                  }
                >
                  <SelectTrigger id="itemholder_grid_style">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="square">Square</SelectItem>
                    <SelectItem value="hex">Hex</SelectItem>
                    <SelectItem value="auto">Auto</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="itemholder_hole_spacing">Hole Spacing (mm)</Label>
                  <Input
                    id="itemholder_hole_spacing"
                    type="number"
                    step="0.1"
                    min="0"
                    value={parameters.itemholder_hole_spacing}
                    onChange={(e) =>
                      updateParameter('itemholder_hole_spacing', parseFloat(e.target.value) || 0)
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="itemholder_compartment_spacing">Compartment Spacing (mm)</Label>
                  <Input
                    id="itemholder_compartment_spacing"
                    type="number"
                    step="0.1"
                    min="0"
                    value={parameters.itemholder_compartment_spacing}
                    onChange={(e) =>
                      updateParameter('itemholder_compartment_spacing', parseFloat(e.target.value) || 0)
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="itemholder_hole_gridx">Holes X (0 = auto)</Label>
                  <Input
                    id="itemholder_hole_gridx"
                    type="number"
                    min="0"
                    value={parameters.itemholder_hole_gridx}
                    onChange={(e) =>
                      updateParameter('itemholder_hole_gridx', parseInt(e.target.value) || 0)
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="itemholder_hole_gridy">Holes Y (0 = auto)</Label>
                  <Input
                    id="itemholder_hole_gridy"
                    type="number"
                    min="0"
                    step="0.5"
                    value={parameters.itemholder_hole_gridy}
                    onChange={(e) =>
                      updateParameter('itemholder_hole_gridy', parseFloat(e.target.value) || 0)
                    }
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="itemholder_auto_bin_height">Auto Bin Height</Label>
                <Select
                  value={parameters.itemholder_auto_bin_height}
                  onValueChange={(value: 'enabled' | 'enabled_full' | 'disabled') =>
                    updateParameter('itemholder_auto_bin_height', value)
                  }
                >
                  <SelectTrigger id="itemholder_auto_bin_height">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="enabled">Enabled</SelectItem>
                    <SelectItem value="enabled_full">Enabled Full</SelectItem>
                    <SelectItem value="disabled">Disabled</SelectItem>
                  </SelectContent>
                </Select>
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


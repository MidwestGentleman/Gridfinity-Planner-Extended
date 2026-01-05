'use client';

import { DrawersParameters } from '@/lib/types';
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

interface DrawersFormProps {
  parameters: DrawersParameters;
  onParametersChange: (params: DrawersParameters) => void;
}

export default function DrawersForm({
  parameters,
  onParametersChange,
}: DrawersFormProps) {
  const updateParameter = <K extends keyof DrawersParameters>(
    key: K,
    value: DrawersParameters[K]
  ) => {
    onParametersChange({ ...parameters, [key]: value });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Parameters</CardTitle>
        <CardDescription>Configure your Gridfinity Drawer System</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="drawer" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="drawer">Drawer</TabsTrigger>
            <TabsTrigger value="chest">Chest</TabsTrigger>
            <TabsTrigger value="options">Options</TabsTrigger>
          </TabsList>

          <TabsContent value="drawer" className="space-y-4 mt-4">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="render_choice">Render Choice</Label>
                <Select
                  value={parameters.render_choice}
                  onValueChange={(value: 'everything' | 'onedrawer' | 'drawers' | 'chest') =>
                    updateParameter('render_choice', value)
                  }
                >
                  <SelectTrigger id="render_choice">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="everything">Everything</SelectItem>
                    <SelectItem value="onedrawer">Single Drawer</SelectItem>
                    <SelectItem value="drawers">All Drawers</SelectItem>
                    <SelectItem value="chest">Chest Only</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="drawer_inner_width">Inner Width (42mm Units)</Label>
                  <Input
                    id="drawer_inner_width"
                    type="number"
                    step="0.5"
                    min="1"
                    value={parameters.drawer_inner_width}
                    onChange={(e) =>
                      updateParameter('drawer_inner_width', parseFloat(e.target.value) || 1)
                    }
                  />
                  <p className="text-xs text-muted-foreground">
                    {(parameters.drawer_inner_width * 42).toFixed(1)}mm
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="drawer_inner_depth">Inner Depth (42mm Units)</Label>
                  <Input
                    id="drawer_inner_depth"
                    type="number"
                    step="0.5"
                    min="1"
                    value={parameters.drawer_inner_depth}
                    onChange={(e) =>
                      updateParameter('drawer_inner_depth', parseFloat(e.target.value) || 1)
                    }
                  />
                  <p className="text-xs text-muted-foreground">
                    {(parameters.drawer_inner_depth * 42).toFixed(1)}mm
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="drawer_inner_height">Inner Height (7mm Units)</Label>
                  <Input
                    id="drawer_inner_height"
                    type="number"
                    step="0.5"
                    min="1"
                    value={parameters.drawer_inner_height}
                    onChange={(e) =>
                      updateParameter('drawer_inner_height', parseFloat(e.target.value) || 1)
                    }
                  />
                  <p className="text-xs text-muted-foreground">
                    {(parameters.drawer_inner_height * 7).toFixed(1)}mm
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="drawer_count">Number of Drawers</Label>
                <Input
                  id="drawer_count"
                  type="number"
                  min="1"
                  max="10"
                  value={parameters.drawer_count}
                  onChange={(e) =>
                    updateParameter('drawer_count', parseInt(e.target.value) || 1)
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="drawer_base">Drawer Base</Label>
                <Select
                  value={parameters.drawer_base}
                  onValueChange={(value: 'grid' | 'floor' | 'default') =>
                    updateParameter('drawer_base', value)
                  }
                >
                  <SelectTrigger id="drawer_base">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="grid">Grid Only</SelectItem>
                    <SelectItem value="floor">Floor Only</SelectItem>
                    <SelectItem value="default">Grid and Floor</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="drawer_wall_thickness">Drawer Wall Thickness (mm)</Label>
                <Input
                  id="drawer_wall_thickness"
                  type="number"
                  step="0.1"
                  min="0.5"
                  value={parameters.drawer_wall_thickness}
                  onChange={(e) =>
                    updateParameter('drawer_wall_thickness', parseFloat(e.target.value) || 2)
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="drawer_enable_magnet">Enable Drawer Magnets</Label>
                  <p className="text-sm text-muted-foreground">
                    Add magnets to drawer base
                  </p>
                </div>
                <Switch
                  id="drawer_enable_magnet"
                  checked={parameters.drawer_enable_magnet}
                  onCheckedChange={(checked) => updateParameter('drawer_enable_magnet', checked)}
                />
              </div>

              {parameters.drawer_enable_magnet && (
                <div className="grid grid-cols-2 gap-4 ml-6">
                  <div className="space-y-2">
                    <Label htmlFor="drawer_magnet_diameter">Magnet Diameter (mm)</Label>
                    <Input
                      id="drawer_magnet_diameter"
                      type="number"
                      step="0.1"
                      min="0"
                      value={parameters.drawer_magnet_size[0]}
                      onChange={(e) =>
                        updateParameter('drawer_magnet_size', [
                          parseFloat(e.target.value) || 0,
                          parameters.drawer_magnet_size[1],
                        ])
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="drawer_magnet_height">Magnet Height (mm)</Label>
                    <Input
                      id="drawer_magnet_height"
                      type="number"
                      step="0.1"
                      min="0"
                      value={parameters.drawer_magnet_size[1]}
                      onChange={(e) =>
                        updateParameter('drawer_magnet_size', [
                          parameters.drawer_magnet_size[0],
                          parseFloat(e.target.value) || 0,
                        ])
                      }
                    />
                  </div>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="chest" className="space-y-4 mt-4">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="chest_wall_thickness">Chest Wall Thickness (mm)</Label>
                <Input
                  id="chest_wall_thickness"
                  type="number"
                  step="0.1"
                  min="1"
                  value={parameters.chest_wall_thickness}
                  onChange={(e) =>
                    updateParameter('chest_wall_thickness', parseFloat(e.target.value) || 2)
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="chest_top_style">Chest Top Style</Label>
                <Select
                  value={parameters.chest_top_style}
                  onValueChange={(value: 'none' | 'baseplate' | 'lugs') =>
                    updateParameter('chest_top_style', value)
                  }
                >
                  <SelectTrigger id="chest_top_style">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    <SelectItem value="baseplate">Base Plate</SelectItem>
                    <SelectItem value="lugs">Supportless Feet</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="chest_bottom_grid">Chest Bottom Grid</Label>
                <Select
                  value={parameters.chest_bottom_grid}
                  onValueChange={(value: 'none' | 'grid' | 'lugs') =>
                    updateParameter('chest_bottom_grid', value)
                  }
                >
                  <SelectTrigger id="chest_bottom_grid">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    <SelectItem value="grid">Gridfinity Grid</SelectItem>
                    <SelectItem value="lugs">Supportless Feet</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="options" className="space-y-4 mt-4">
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="drawer_clearance_x">Drawer Clearance X (mm)</Label>
                  <Input
                    id="drawer_clearance_x"
                    type="number"
                    step="0.01"
                    min="0"
                    value={parameters.drawer_clearance[0]}
                    onChange={(e) =>
                      updateParameter('drawer_clearance', [
                        parseFloat(e.target.value) || 0,
                        parameters.drawer_clearance[1],
                        parameters.drawer_clearance[2],
                      ])
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="drawer_clearance_y">Drawer Clearance Y (mm)</Label>
                  <Input
                    id="drawer_clearance_y"
                    type="number"
                    step="0.01"
                    min="0"
                    value={parameters.drawer_clearance[1]}
                    onChange={(e) =>
                      updateParameter('drawer_clearance', [
                        parameters.drawer_clearance[0],
                        parseFloat(e.target.value) || 0,
                        parameters.drawer_clearance[2],
                      ])
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="drawer_clearance_z">Drawer Clearance Z (mm)</Label>
                  <Input
                    id="drawer_clearance_z"
                    type="number"
                    step="0.01"
                    min="0"
                    value={parameters.drawer_clearance[2]}
                    onChange={(e) =>
                      updateParameter('drawer_clearance', [
                        parameters.drawer_clearance[0],
                        parameters.drawer_clearance[1],
                        parseFloat(e.target.value) || 0,
                      ])
                    }
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="handle_vertical_center">Handle Vertical Center</Label>
                  <p className="text-sm text-muted-foreground">
                    Center handle vertically
                  </p>
                </div>
                <Switch
                  id="handle_vertical_center"
                  checked={parameters.handle_vertical_center}
                  onCheckedChange={(checked) => updateParameter('handle_vertical_center', checked)}
                />
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}


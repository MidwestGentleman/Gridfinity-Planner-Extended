'use client';

import { SilverwareParameters } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface SilverwareFormProps {
  parameters: SilverwareParameters;
  onParametersChange: (params: SilverwareParameters) => void;
}

export default function SilverwareForm({ parameters, onParametersChange }: SilverwareFormProps) {
  const updateParameter = <K extends keyof SilverwareParameters>(
    key: K,
    value: SilverwareParameters[K]
  ) => {
    onParametersChange({
      ...parameters,
      [key]: value,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Silverware Configuration</CardTitle>
        <CardDescription>
          Configure your silverware organizer. Width and depth are automatically calculated from utensil sizes.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="utensils" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="utensils">Utensils</TabsTrigger>
            <TabsTrigger value="chamber">Chamber Settings</TabsTrigger>
            <TabsTrigger value="advanced">Advanced</TabsTrigger>
          </TabsList>

          <TabsContent value="utensils" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="number_of_utensils">Number of Utensils</Label>
              <Input
                id="number_of_utensils"
                type="number"
                min="1"
                max="14"
                value={parameters.number_of_utensils}
                onChange={(e) => updateParameter('number_of_utensils', parseInt(e.target.value) || 5)}
              />
              <p className="text-xs text-muted-foreground">
                Number of utensils to include (1-14). Utensils are defined below.
              </p>
            </div>

            <div className="space-y-2">
              <Label>Utensil Margin (mm)</Label>
              <Input
                type="number"
                step="0.1"
                min="0"
                value={parameters.utensil_margin}
                onChange={(e) => updateParameter('utensil_margin', parseFloat(e.target.value) || 5)}
              />
              <p className="text-xs text-muted-foreground">
                Clearance on sides and ends of utensils
              </p>
            </div>

            <div className="space-y-2">
              <Label>Wall Clearance (mm)</Label>
              <Input
                type="number"
                step="0.1"
                min="0"
                value={parameters.silverware_wall_clearance}
                onChange={(e) => updateParameter('silverware_wall_clearance', parseFloat(e.target.value) || 5.7)}
              />
            </div>

            <div className="space-y-4 pt-4 border-t">
              <h4 className="font-medium">Utensil Definitions</h4>
              <p className="text-sm text-muted-foreground mb-4">
                Each utensil is defined as [narrow width, wide width, length, position]. 
                Position determines the order (1 = first, 2 = second, etc.)
              </p>
              <div className="grid grid-cols-2 gap-4">
                {Array.from({ length: parameters.number_of_utensils }, (_, i) => i + 1).map((num) => {
                  const utensilKey = `utensil_${num}` as keyof SilverwareParameters;
                  const utensil = parameters[utensilKey] as [number, number, number, number];
                  return (
                    <div key={num} className="space-y-2 p-3 border rounded">
                      <Label>Utensil {num}</Label>
                      <div className="grid grid-cols-4 gap-2">
                        <div className="space-y-1">
                          <Label htmlFor={`utensil_${num}_narrow`} className="text-xs">Narrow (mm)</Label>
                          <Input
                            id={`utensil_${num}_narrow`}
                            type="number"
                            step="0.1"
                            min="0"
                            value={utensil[0]}
                            onChange={(e) => {
                              const newUtensil = [...utensil] as [number, number, number, number];
                              newUtensil[0] = parseFloat(e.target.value) || 0;
                              updateParameter(utensilKey, newUtensil);
                            }}
                          />
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor={`utensil_${num}_wide`} className="text-xs">Wide (mm)</Label>
                          <Input
                            id={`utensil_${num}_wide`}
                            type="number"
                            step="0.1"
                            min="0"
                            value={utensil[1]}
                            onChange={(e) => {
                              const newUtensil = [...utensil] as [number, number, number, number];
                              newUtensil[1] = parseFloat(e.target.value) || 0;
                              updateParameter(utensilKey, newUtensil);
                            }}
                          />
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor={`utensil_${num}_length`} className="text-xs">Length (mm)</Label>
                          <Input
                            id={`utensil_${num}_length`}
                            type="number"
                            step="0.1"
                            min="0"
                            value={utensil[2]}
                            onChange={(e) => {
                              const newUtensil = [...utensil] as [number, number, number, number];
                              newUtensil[2] = parseFloat(e.target.value) || 0;
                              updateParameter(utensilKey, newUtensil);
                            }}
                          />
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor={`utensil_${num}_position`} className="text-xs">Position</Label>
                          <Input
                            id={`utensil_${num}_position`}
                            type="number"
                            step="1"
                            min="1"
                            value={utensil[3]}
                            onChange={(e) => {
                              const newUtensil = [...utensil] as [number, number, number, number];
                              newUtensil[3] = parseInt(e.target.value) || num;
                              updateParameter(utensilKey, newUtensil);
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="chamber" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="height">Height</Label>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label htmlFor="height_grid" className="text-xs">7mm Units</Label>
                  <Input
                    id="height_grid"
                    type="number"
                    step="0.1"
                    value={parameters.height[0]}
                    onChange={(e) =>
                      updateParameter('height', [parseFloat(e.target.value) || 0, parameters.height[1]])
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="height_mm" className="text-xs">MM Offset</Label>
                  <Input
                    id="height_mm"
                    type="number"
                    step="0.1"
                    value={parameters.height[1]}
                    onChange={(e) =>
                      updateParameter('height', [parameters.height[0], parseFloat(e.target.value) || 0])
                    }
                  />
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                {((parameters.height[0] || 0) * 7 + (parameters.height[1] || 0)).toFixed(1)}mm
              </p>
            </div>

            <div className="space-y-2">
              <Label>Chamber Wall Thickness</Label>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label htmlFor="chamber_wall_bottom" className="text-xs">Bottom (mm)</Label>
                  <Input
                    id="chamber_wall_bottom"
                    type="number"
                    step="0.1"
                    min="0"
                    value={parameters.chamber_wall_thickness[0]}
                    onChange={(e) =>
                      updateParameter('chamber_wall_thickness', [
                        parseFloat(e.target.value) || 4,
                        parameters.chamber_wall_thickness[1],
                      ])
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="chamber_wall_top" className="text-xs">Top (mm or -ratio)</Label>
                  <Input
                    id="chamber_wall_top"
                    type="number"
                    step="0.1"
                    value={parameters.chamber_wall_thickness[1]}
                    onChange={(e) =>
                      updateParameter('chamber_wall_thickness', [
                        parameters.chamber_wall_thickness[0],
                        parseFloat(e.target.value) || -2,
                      ])
                    }
                  />
                  <p className="text-xs text-muted-foreground">Negative = ratio of bottom thickness</p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="chamber_wall_headroom">Chamber Wall Headroom (mm)</Label>
              <Input
                id="chamber_wall_headroom"
                type="number"
                step="0.1"
                value={parameters.chamber_wall_headroom}
                onChange={(e) => updateParameter('chamber_wall_headroom', parseFloat(e.target.value) || 0)}
              />
              <p className="text-xs text-muted-foreground">Reduce the wall height by this amount</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="chamber_wall_top_radius">Chamber Wall Top Radius</Label>
              <Input
                id="chamber_wall_top_radius"
                type="number"
                step="0.1"
                value={parameters.chamber_wall_top_radius}
                onChange={(e) => updateParameter('chamber_wall_top_radius', parseFloat(e.target.value) || -2)}
              />
              <p className="text-xs text-muted-foreground">Negative = ratio of top wall thickness (disabled for bent walls)</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="vertical_separator_bend_angle">Vertical Separator Bend Angle (degrees)</Label>
              <Input
                id="vertical_separator_bend_angle"
                type="number"
                step="1"
                min="0"
                max="90"
                value={parameters.vertical_separator_bend_angle}
                onChange={(e) => updateParameter('vertical_separator_bend_angle', parseFloat(e.target.value) || 45)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="vertical_separator_bend_position">Vertical Separator Bend Position</Label>
              <Input
                id="vertical_separator_bend_position"
                type="number"
                step="0.1"
                value={parameters.vertical_separator_bend_position}
                onChange={(e) => updateParameter('vertical_separator_bend_position', parseFloat(e.target.value) || 0)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="vertical_separator_cut_depth">Vertical Separator Cut Depth</Label>
              <Input
                id="vertical_separator_cut_depth"
                type="number"
                step="0.1"
                min="0"
                value={parameters.vertical_separator_cut_depth}
                onChange={(e) => updateParameter('vertical_separator_cut_depth', parseFloat(e.target.value) || 0)}
              />
            </div>
          </TabsContent>

          <TabsContent value="advanced" className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Silverware shares many advanced parameters with Basic Cup (lip options, base features, labels, patterns, etc.).
              These are configured in the OpenSCAD file but not yet exposed in this UI.
            </p>
            <p className="text-sm text-muted-foreground">
              For now, you can use the default values or modify the generated SCAD file directly.
            </p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}


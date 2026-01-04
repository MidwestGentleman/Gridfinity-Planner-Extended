'use client';

import { useAtomValue, useSetAtom } from 'jotai';
import { layoutSelectedItemAtom, layoutUpdateItemAtom, layoutRemoveItemAtom } from '@/lib/layout-state-separate';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Trash2, RotateCw, Move } from 'lucide-react';
import ParameterForm from '@/components/ParameterForm';

export default function ItemProperties() {
  const selectedItem = useAtomValue(layoutSelectedItemAtom);
  const updateItem = useSetAtom(layoutUpdateItemAtom);
  const removeItem = useSetAtom(layoutRemoveItemAtom);

  if (!selectedItem) {
    return null; // Don't render anything when no item is selected
  }

  const handleParameterChange = (newParams: typeof selectedItem.parameters) => {
    updateItem(selectedItem.id, { parameters: newParams });
  };

  const handlePositionChange = (axis: 'x' | 'y', value: number) => {
    const newPosition: [number, number] = [...selectedItem.position];
    if (axis === 'x') {
      newPosition[0] = Math.max(0, value);
    } else {
      newPosition[1] = Math.max(0, value);
    }
    updateItem(selectedItem.id, { position: newPosition });
  };

  const handleRotationChange = (rotation: 0 | 90 | 180 | 270) => {
    updateItem(selectedItem.id, { rotation });
  };

  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this item?')) {
      removeItem(selectedItem.id);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Item Properties</CardTitle>
            <CardDescription>
              {selectedItem.type.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
            </CardDescription>
          </div>
          <Button variant="destructive" size="sm" onClick={handleDelete}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Position Controls */}
        <div className="space-y-2 p-4 border rounded-md">
          <Label className="text-base font-semibold">Position</Label>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="position-x">X (Grid Units)</Label>
              <Input
                id="position-x"
                type="number"
                min="0"
                value={selectedItem.position[0]}
                onChange={(e) => handlePositionChange('x', parseInt(e.target.value) || 0)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="position-y">Y (Grid Units)</Label>
              <Input
                id="position-y"
                type="number"
                min="0"
                value={selectedItem.position[1]}
                onChange={(e) => handlePositionChange('y', parseInt(e.target.value) || 0)}
              />
            </div>
          </div>
        </div>

        {/* Rotation Controls */}
        <div className="space-y-2 p-4 border rounded-md">
          <Label className="text-base font-semibold">Rotation</Label>
          <div className="grid grid-cols-4 gap-2">
            {([0, 90, 180, 270] as const).map((angle) => (
              <Button
                key={angle}
                variant={selectedItem.rotation === angle ? 'default' : 'outline'}
                size="sm"
                onClick={() => handleRotationChange(angle)}
              >
                <RotateCw className="h-4 w-4 mr-2" />
                {angle}°
              </Button>
            ))}
          </div>
        </div>

        {/* Parameter Form */}
        <div className="pt-4 border-t">
          <ParameterForm
            modelType={selectedItem.type}
            parameters={selectedItem.parameters}
            onParametersChange={handleParameterChange}
          />
        </div>
      </CardContent>
    </Card>
  );
}


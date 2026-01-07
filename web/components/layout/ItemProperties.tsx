'use client';

import { useAtomValue, useSetAtom } from 'jotai';
import { layoutSelectedItemAtom, layoutUpdateItemAtom, layoutRemoveItemAtom, layoutSceneAtom, layoutSelectItemAtom } from '@/lib/layout-state-separate';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Trash2, RotateCw, Move } from 'lucide-react';
import ParameterForm from '@/components/ParameterForm';

export default function ItemProperties() {
  const selectedItem = useAtomValue(layoutSelectedItemAtom);
  const scene = useAtomValue(layoutSceneAtom);
  const updateItem = useSetAtom(layoutUpdateItemAtom);
  const removeItem = useSetAtom(layoutRemoveItemAtom);
  const selectItem = useSetAtom(layoutSelectItemAtom);

  if (!selectedItem) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Items</CardTitle>
          <CardDescription>Select an item to edit or remove</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {scene.items.length === 0 && (
            <p className="text-sm text-muted-foreground">No items added yet.</p>
          )}
          {scene.items.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between rounded-md border px-3 py-2 text-sm"
            >
              <div className="flex flex-col">
                <span className="font-medium">{item.type.replace('_', ' ')}</span>
              </div>
              <div className="flex items-center gap-2">
                <Button size="sm" variant="outline" onClick={() => selectItem(item.id)}>
                  Select
                </Button>
                <Button size="sm" variant="destructive" onClick={() => removeItem(item.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    );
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


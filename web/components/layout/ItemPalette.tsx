'use client';

import { useSetAtom } from 'jotai';
import { layoutAddItemAtom } from '@/lib/layout-state-separate';
import { ModelType, ModelParameters } from '@/lib/types';
import {
  DEFAULT_BASIC_CUP_PARAMS,
  DEFAULT_TRAY_PARAMS,
  DEFAULT_ITEM_HOLDER_PARAMS,
  DEFAULT_DRAWERS_PARAMS,
  DEFAULT_SILVERWARE_PARAMS,
} from '@/lib/models';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Box, Package, Grid3x3, Archive, Utensils } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface ItemTypeDef {
  type: ModelType;
  name: string;
  description: string;
  icon: LucideIcon;
  defaultParams: ModelParameters;
}

const ITEM_TYPES: ItemTypeDef[] = [
  {
    type: 'basic_cup',
    name: 'Basic Cup',
    description: 'Standard Gridfinity bin',
    icon: Box,
    defaultParams: DEFAULT_BASIC_CUP_PARAMS,
  },
  {
    type: 'tray',
    name: 'Tray',
    description: 'Catch-all tray',
    icon: Package,
    defaultParams: DEFAULT_TRAY_PARAMS,
  },
  {
    type: 'item_holder',
    name: 'Item Holder',
    description: 'Customizable item holder',
    icon: Grid3x3,
    defaultParams: DEFAULT_ITEM_HOLDER_PARAMS,
  },
  // {
  //   type: 'drawers',
  //   name: 'Drawers',
  //   description: 'Modular drawer system',
  //   icon: Archive,
  //   defaultParams: DEFAULT_DRAWERS_PARAMS,
  // },
  // {
  //   type: 'silverware',
  //   name: 'Silverware',
  //   description: 'Silverware organizer',
  //   icon: Utensils,
  //   defaultParams: DEFAULT_SILVERWARE_PARAMS,
  // },
];

export default function ItemPalette() {
  const addItem = useSetAtom(layoutAddItemAtom);

  const handleAddItem = (type: ModelType, defaultParams: ModelParameters) => {
    addItem({
      type,
      parameters: defaultParams,
      rotation: 0,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Item Palette</CardTitle>
        <CardDescription>Click to add items to your layout</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        {ITEM_TYPES.map((item) => {
          const Icon = item.icon;
          return (
            <Button
              key={item.type}
              variant="outline"
              className="w-full justify-start"
              onClick={() => handleAddItem(item.type, item.defaultParams)}
            >
              <Icon className="h-5 w-5" />
              <div className="ml-3 text-left">
                <div className="font-medium">{item.name}</div>
                <div className="text-xs text-muted-foreground">{item.description}</div>
              </div>
            </Button>
          );
        })}
      </CardContent>
    </Card>
  );
}


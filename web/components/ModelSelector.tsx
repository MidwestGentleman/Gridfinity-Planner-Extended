'use client';

import { ModelType } from '@/lib/types';
import { MODEL_TYPES } from '@/lib/models';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Box, Grid3x3, Package, Archive, Utensils } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface ModelSelectorProps {
  selectedModel: ModelType;
  onModelChange: (model: ModelType) => void;
}

// Map model types to icons (matching ItemPalette)
const MODEL_ICONS: Record<ModelType, LucideIcon> = {
  basic_cup: Box,
  baseplate: Grid3x3,
  tray: Package,
  item_holder: Grid3x3,
  drawers: Archive,
  silverware: Utensils,
};

export default function ModelSelector({ selectedModel, onModelChange }: ModelSelectorProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Model Type</CardTitle>
        <CardDescription>Select the type of Gridfinity model to create</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        {Object.values(MODEL_TYPES).map((model) => {
          const Icon = MODEL_ICONS[model.id];
          return (
            <Button
              key={model.id}
              variant={selectedModel === model.id ? 'default' : 'outline'}
              className="w-full justify-start h-16 py-3 px-4 !whitespace-normal"
              onClick={() => onModelChange(model.id)}
            >
              <Icon className="h-5 w-5 flex-shrink-0 mt-0.5" />
              <div className="ml-3 text-left flex-1 min-w-0">
                <div className="font-medium whitespace-normal">{model.name}</div>
                <div className="text-xs text-muted-foreground whitespace-normal break-words">{model.description}</div>
              </div>
            </Button>
          );
        })}
      </CardContent>
    </Card>
  );
}

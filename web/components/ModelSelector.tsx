'use client';

import { ModelType } from '@/lib/types';
import { MODEL_TYPES } from '@/lib/models';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface ModelSelectorProps {
  selectedModel: ModelType;
  onModelChange: (model: ModelType) => void;
}

export default function ModelSelector({ selectedModel, onModelChange }: ModelSelectorProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Model Type</CardTitle>
        <CardDescription>Select the type of Gridfinity model to create</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        {Object.values(MODEL_TYPES).map((model) => (
          <Button
            key={model.id}
            variant={selectedModel === model.id ? 'default' : 'outline'}
            className="w-full justify-start"
            onClick={() => onModelChange(model.id)}
          >
            <div className="text-left">
              <div className="font-semibold">{model.name}</div>
              <div className="text-xs text-muted-foreground">{model.description}</div>
            </div>
          </Button>
        ))}
      </CardContent>
    </Card>
  );
}


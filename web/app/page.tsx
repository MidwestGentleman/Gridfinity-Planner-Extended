'use client';

import { useState } from 'react';
import { ModelType, ModelParameters, BasicCupParameters, BaseplateParameters } from '@/lib/types';
import { MODEL_TYPES, DEFAULT_BASIC_CUP_PARAMS, DEFAULT_BASEPLATE_PARAMS, DEFAULT_TRAY_PARAMS, DEFAULT_ITEM_HOLDER_PARAMS, DEFAULT_DRAWERS_PARAMS, DEFAULT_SILVERWARE_PARAMS } from '@/lib/models';
import Link from 'next/link';
import ModelSelector from '@/components/ModelSelector';
import ParameterForm from '@/components/ParameterForm';
import GenerateButton from '@/components/GenerateButton';
import { Button } from '@/components/ui/button';
import { LayoutGrid } from 'lucide-react';

export default function Home() {
  const [selectedModel, setSelectedModel] = useState<ModelType>('basic_cup');
  const [parameters, setParameters] = useState<ModelParameters>(DEFAULT_BASIC_CUP_PARAMS);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleModelChange = (modelType: ModelType) => {
    setSelectedModel(modelType);
    // Reset parameters when model type changes
    switch (modelType) {
      case 'basic_cup':
        setParameters(DEFAULT_BASIC_CUP_PARAMS);
        break;
      case 'baseplate':
        setParameters(DEFAULT_BASEPLATE_PARAMS);
        break;
      case 'tray':
        setParameters(DEFAULT_TRAY_PARAMS);
        break;
      case 'item_holder':
        setParameters(DEFAULT_ITEM_HOLDER_PARAMS);
        break;
      case 'drawers':
        setParameters(DEFAULT_DRAWERS_PARAMS);
        break;
      case 'silverware':
        setParameters(DEFAULT_SILVERWARE_PARAMS);
        break;
      default:
        setParameters(DEFAULT_BASIC_CUP_PARAMS);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <header className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold mb-2">Gridfinity Extended</h1>
              <p className="text-muted-foreground">
                Create custom Gridfinity 3D models for your organization needs
              </p>
            </div>
            <Link href="/layout">
              <Button variant="outline">
                <LayoutGrid className="h-4 w-4 mr-2" />
                Layout Designer
              </Button>
            </Link>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Model Selection */}
          <div className="lg:col-span-1">
            <ModelSelector
              selectedModel={selectedModel}
              onModelChange={handleModelChange}
            />
          </div>

          {/* Parameter Form */}
          <div className="lg:col-span-2">
            <ParameterForm
              modelType={selectedModel}
              parameters={parameters}
              onParametersChange={setParameters}
            />

            <div className="mt-6">
              <GenerateButton
                modelType={selectedModel}
                parameters={parameters}
                isGenerating={isGenerating}
                onGeneratingChange={setIsGenerating}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

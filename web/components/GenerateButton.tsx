'use client';

import { useState } from 'react';
import { ModelType, ModelParameters } from '@/lib/types';
import { validateParameters, hasValidationErrors } from '@/lib/validation';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface GenerateButtonProps {
  modelType: ModelType;
  parameters: ModelParameters;
  isGenerating: boolean;
  onGeneratingChange: (generating: boolean) => void;
}

export default function GenerateButton({
  modelType,
  parameters,
  isGenerating,
  onGeneratingChange,
}: GenerateButtonProps) {
  const handleGenerate = async () => {
    // Validate parameters before generating
    const errors = validateParameters(modelType, parameters);
    if (hasValidationErrors(errors)) {
      toast.error('Validation Failed', {
        description: `Please fix ${errors.length} error${errors.length > 1 ? 's' : ''} before generating.`,
        duration: 5000,
      });
      return;
    }

    onGeneratingChange(true);
    const toastId = toast.loading('Generating STL file...', {
      description: 'This may take a minute',
    });

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          modelType,
          parameters,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        const errorMessage = data.error || 'Failed to generate model';
        const hint = data.hint || '';
        
        toast.error('Generation Failed', {
          id: toastId,
          description: hint || errorMessage,
          duration: 5000,
        });
        return;
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `gridfinity_${modelType}_${Date.now()}.stl`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast.success('STL File Generated!', {
        id: toastId,
        description: 'File download started',
        duration: 3000,
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred';
      toast.error('Generation Failed', {
        id: toastId,
        description: errorMessage,
        duration: 5000,
      });
      console.error('Generation error:', err);
    } finally {
      onGeneratingChange(false);
    }
  };

  const errors = validateParameters(modelType, parameters);
  const hasErrors = hasValidationErrors(errors);

  return (
    <Button
      onClick={handleGenerate}
      disabled={isGenerating || hasErrors}
      size="lg"
      className="w-full"
    >
      {isGenerating ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Generating...
        </>
      ) : (
        'Generate STL File'
      )}
    </Button>
  );
}


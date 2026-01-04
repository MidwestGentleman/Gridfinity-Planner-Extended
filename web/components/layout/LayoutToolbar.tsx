'use client';

import { useAtom, useAtomValue } from 'jotai';
import { layoutViewModeAtom } from '@/lib/layout-state-separate';
import { Button } from '@/components/ui/button';
import { Grid3x3, Box, Eye, Download, Save, Trash2 } from 'lucide-react';

export default function LayoutToolbar() {
  const [viewMode, setViewMode] = useAtom(layoutViewModeAtom);

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium">View:</span>
        <Button
          variant={viewMode === '3d' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setViewMode('3d')}
        >
          <Eye className="h-4 w-4 mr-2" />
          3D
        </Button>
        <Button
          variant={viewMode === 'top' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setViewMode('top')}
        >
          Top
        </Button>
        <Button
          variant={viewMode === 'front' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setViewMode('front')}
        >
          Front
        </Button>
        <Button
          variant={viewMode === 'side' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setViewMode('side')}
        >
          Side
        </Button>
      </div>

      <div className="flex-1" />

      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm">
          <Save className="h-4 w-4 mr-2" />
          Save Scene
        </Button>
        <Button variant="outline" size="sm">
          <Download className="h-4 w-4 mr-2" />
          Export
        </Button>
        <Button variant="outline" size="sm" className="text-destructive">
          <Trash2 className="h-4 w-4 mr-2" />
          Clear
        </Button>
      </div>
    </div>
  );
}


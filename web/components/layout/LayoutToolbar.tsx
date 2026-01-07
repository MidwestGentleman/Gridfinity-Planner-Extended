'use client';

import { Button } from '@/components/ui/button';
import { Download, Save, Trash2 } from 'lucide-react';

export default function LayoutToolbar() {
  return (
    <div className="flex items-center gap-2">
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


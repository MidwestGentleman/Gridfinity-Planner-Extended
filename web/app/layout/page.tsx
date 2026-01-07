'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import LayoutCanvas from '@/components/layout/LayoutCanvas';
import LayoutToolbar from '@/components/layout/LayoutToolbar';
import ItemPalette from '@/components/layout/ItemPalette';
import ItemProperties from '@/components/layout/ItemProperties';
import BaseDimensionsPanel from '@/components/layout/BaseDimensionsPanel';
import GridSummaryPanel from '@/components/layout/GridSummaryPanel';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

export default function LayoutPage() {
  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="border-b px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Single Item
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold">Gridfinity Layout Designer</h1>
              <p className="text-sm text-muted-foreground">
                Design your Gridfinity storage solution with interactive 3D preview
              </p>
            </div>
          </div>
          <LayoutToolbar />
        </div>
      </header>

      {/* Three Column Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar - Base Dimensions */}
        <aside className="w-80 border-r overflow-y-auto p-4 space-y-4">
          <BaseDimensionsPanel />
          <GridSummaryPanel />
        </aside>

        {/* Center - 3D Canvas */}
        <main className="flex-1 relative">
          <Suspense
            fallback={
              <div className="flex items-center justify-center h-full">
                <div className="text-muted-foreground">Loading 3D preview...</div>
              </div>
            }
          >
            <LayoutCanvas />
          </Suspense>
        </main>

        {/* Right Sidebar - Item Palette & Properties */}
        <aside className="w-96 border-l overflow-y-auto p-4 space-y-4">
          <ItemPalette />
          <ItemProperties />
        </aside>
      </div>
    </div>
  );
}


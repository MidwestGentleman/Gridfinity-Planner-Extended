import { useMemo, useEffect } from 'react';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { layoutPlacementsAtom, layoutRecalcPlacementsAtom, layoutSceneAtom, GRID_UNIT_MM, layoutMeasurementUnitAtom } from '@/lib/layout-state-separate';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { X } from 'lucide-react';

type GridCount = { x: number; y: number; count: number };

export default function GridSummaryPanel() {
  const scene = useAtomValue(layoutSceneAtom);
  const [placements] = useAtom(layoutPlacementsAtom);
  const recalc = useSetAtom(layoutRecalcPlacementsAtom);
  const measurementUnit = useAtomValue(layoutMeasurementUnitAtom);

  // Ensure placements are up to date when component mounts
  useEffect(() => {
    recalc();
  }, [recalc, scene.baseplate.gridSize[0], scene.baseplate.gridSize[1], scene.baseplate.maxPrintableGrid]);

  const gridCounts = useMemo(() => {
    const counts: GridCount[] = [];

    placements.placedGrids.forEach((grid) => {
      const [smallerDim, largerDim] = [grid.x, grid.y].sort((a, b) => a - b);
      const existing = counts.find(
        (g) =>
          (g.x === smallerDim && g.y === largerDim) ||
          (g.x === largerDim && g.y === smallerDim),
      );

      if (existing) {
        existing.count++;
      } else {
        counts.push({ x: smallerDim, y: largerDim, count: 1 });
      }
    });

    return counts.sort((a, b) => b.x * b.y - a.x * a.y);
  }, [placements.placedGrids]);

  const spacerSummary = useMemo(() => {
    const horizontalSpaces = placements.freeSpaces
      .filter((space) => space.width > space.height)
      .map((space) => ({
        width: Math.round(space.width * GRID_UNIT_MM),
        height: Math.round(space.height * GRID_UNIT_MM),
      }));

    const verticalSpaces = placements.freeSpaces
      .filter((space) => space.height >= space.width)
      .map((space) => ({
        width: Math.round(space.width * GRID_UNIT_MM),
        height: Math.round(space.height * GRID_UNIT_MM),
      }));

    return { horizontalSpaces, verticalSpaces };
  }, [placements.freeSpaces]);

  const mmToIn = (mm: number) => Math.round((mm / 25.4) * 100) / 100;

  const baseWidthMm = scene.baseplate.baseSizeMm.width;
  const baseDepthMm = scene.baseplate.baseSizeMm.depth;
  const gridWidthMm = scene.baseplate.gridSize[0] * GRID_UNIT_MM;
  const gridDepthMm = scene.baseplate.gridSize[1] * GRID_UNIT_MM;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Grid Summary</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-sm space-y-1">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Base Size:</span>
            <span className="font-medium">
              {measurementUnit === 'mm'
                ? `${baseWidthMm.toFixed(1)} × ${baseDepthMm.toFixed(1)} mm`
                : `${mmToIn(baseWidthMm)} × ${mmToIn(baseDepthMm)} in`}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Grid Size:</span>
            <span className="font-medium">
              {measurementUnit === 'mm'
                ? `${gridWidthMm.toFixed(1)} × ${gridDepthMm.toFixed(1)} mm`
                : `${mmToIn(gridWidthMm)} × ${mmToIn(gridDepthMm)} in`}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Difference:</span>
            <span className="font-medium">
              {measurementUnit === 'mm'
                ? `${(baseWidthMm - gridWidthMm).toFixed(1)} × ${(baseDepthMm - gridDepthMm).toFixed(1)} mm`
                : `${mmToIn(baseWidthMm - gridWidthMm)} × ${mmToIn(baseDepthMm - gridDepthMm)} in`}
            </span>
          </div>
        </div>

        {gridCounts.length > 0 && (
          <div className="space-y-2">
            <div className="grid grid-cols-3 gap-4 text-sm font-medium text-muted-foreground">
              <div>Size</div>
              <div className="text-center">Count</div>
              <div className="text-right">Area</div>
            </div>
            {gridCounts.map((grid, index) => (
              <div
                key={index}
                className="grid grid-cols-3 gap-4 text-sm text-foreground"
              >
                <div>{`${grid.x}x${grid.y}`}</div>
                <div className="text-center">{grid.count}</div>
                <div className="text-right">{`${grid.x * grid.y} units`}</div>
              </div>
            ))}
          </div>
        )}

        {(spacerSummary.horizontalSpaces.length > 0 ||
          spacerSummary.verticalSpaces.length > 0) && (
          <div className="pt-2 space-y-2">
            <h4 className="text-sm font-medium">Required Spacers</h4>
            {spacerSummary.horizontalSpaces.map((space, idx) => (
              <div key={`h-${idx}`} className="grid grid-cols-2 gap-2 text-sm">
                <span>1×</span>
                <span>
                  {measurementUnit === 'mm' ? space.width : mmToIn(space.width)}
                  <X className="inline-block h-3 w-3 mx-1" />
                  {measurementUnit === 'mm' ? space.height : mmToIn(space.height)} {measurementUnit}
                </span>
              </div>
            ))}
            {spacerSummary.verticalSpaces.map((space, idx) => (
              <div key={`v-${idx}`} className="grid grid-cols-2 gap-2 text-sm">
                <span>1×</span>
                <span>
                  {measurementUnit === 'mm' ? space.width : mmToIn(space.width)}
                  <X className="inline-block h-3 w-3 mx-1" />
                  {measurementUnit === 'mm' ? space.height : mmToIn(space.height)} {measurementUnit}
                </span>
              </div>
            ))}
          </div>
        )}

        <div className="pt-2 text-sm font-medium">
          Total grids: {gridCounts.reduce((sum, g) => sum + g.count, 0)} (
          {gridCounts.reduce((sum, g) => sum + g.x * g.y * g.count, 0)} units)
        </div>
      </CardContent>
    </Card>
  );
}


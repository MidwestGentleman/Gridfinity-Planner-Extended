'use client';

import { useMemo } from 'react';
import { useAtomValue } from 'jotai';
import { layoutSceneAtom, GRID_UNIT_MM } from '@/lib/layout-state-separate';
import STLMesh from './STLMesh';

export default function BaseplateSTLMesh() {
  const scene = useAtomValue(layoutSceneAtom);
  const params = scene.baseplate.parameters;
  const { gridSize } = scene.baseplate;

  // Baseplate should start at origin [0, 0, 0] and extend to gridSize
  // OpenSCAD exports baseplate with origin at corner
  // After rotation, if the STL is not centered, we position it so its bottom-left corner is at [0, 0]
  // Baseplate extends from [0, 0] to [gridSize[0] * GRID_UNIT_MM, gridSize[1] * GRID_UNIT_MM]
  // Baseplate height is ~4.65mm, so its top surface is at Y = 4.65mm
  const baseplateWidth = gridSize[0] * GRID_UNIT_MM;
  const baseplateDepth = gridSize[1] * GRID_UNIT_MM;
  const baseplateHeight = 4.65; // mm (gf_baseplate_lower_taper_height + riser + upper_taper)

  // If STL is centered by loader, we need to offset it back
  // If STL is not centered, position it at half its size
  // For now, assume STL is not centered (we disabled centering for baseplate)
  return (
    <STLMesh
      modelType="baseplate"
      parameters={params}
      position={[baseplateWidth / 2, baseplateHeight / 2, baseplateDepth / 2]}
      rotation={[0, 0, 0]}
      color="#475569"
      opacity={1}
      transparent={false}
    />
  );
}


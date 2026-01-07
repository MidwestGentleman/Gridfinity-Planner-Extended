'use client';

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

  // Debug: Log parameters and expected dimensions
  const calculatedWidth = params.Width[0] * GRID_UNIT_MM + params.Width[1];
  const calculatedDepth = params.Depth[0] * GRID_UNIT_MM + params.Depth[1];
  const expectedWidth = gridSize[0] * GRID_UNIT_MM;
  const expectedDepth = gridSize[1] * GRID_UNIT_MM;

  console.log('BaseplateSTLMesh Debug:', {
    gridSize,
    parameters: {
      Width: params.Width,
      Depth: params.Depth,
      WidthInterpretation: `${params.Width[0]} whole units + ${
        params.Width[1]
      }mm = ${params.Width[0] + params.Width[1] / GRID_UNIT_MM} units`,
      DepthInterpretation: `${params.Depth[0]} whole units + ${
        params.Depth[1]
      }mm = ${params.Depth[0] + params.Depth[1] / GRID_UNIT_MM} units`,
    },
    expectedDimensions: {
      width: expectedWidth,
      depth: expectedDepth,
    },
    calculatedFromParams: {
      width: calculatedWidth,
      depth: calculatedDepth,
    },
    match: {
      width: Math.abs(calculatedWidth - expectedWidth) < 0.1,
      depth: Math.abs(calculatedDepth - expectedDepth) < 0.1,
    },
    stlUrl: `/api/preview?modelType=baseplate&parameters=${encodeURIComponent(
      JSON.stringify(params)
    )}`,
  });

  // If STL is centered by loader, we need to offset it back
  // If STL is not centered, position it at half its size
  // For now, assume STL is not centered (we disabled centering for baseplate)
  return (
    <STLMesh
      modelType="baseplate"
      parameters={params}
      position={[baseplateWidth / 2, baseplateHeight / 2, baseplateDepth / 2]}
      rotation={[0, 0, 0]}
      color="#1e6ac9" // Dark grey
      opacity={1}
      transparent={false}
    />
  );
}

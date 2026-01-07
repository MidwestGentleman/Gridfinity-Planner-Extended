'use client';

import { useMemo, useEffect } from 'react';
import { useAtomValue } from 'jotai';
import * as THREE from 'three';
import { layoutSceneAtom, GRID_UNIT_MM } from '@/lib/layout-state-separate';

export default function DrawerPlane() {
  const scene = useAtomValue(layoutSceneAtom);

  const planeData = useMemo(() => {
    const { baseSizeMm, gridSize, maxPrintableGrid } = scene.baseplate;
    if (
      !baseSizeMm.width ||
      !baseSizeMm.depth ||
      baseSizeMm.width <= 0 ||
      baseSizeMm.depth <= 0
    ) {
      return null;
    }

    const drawerWidthMM = baseSizeMm.width;
    const drawerDepthMM = baseSizeMm.depth;

    // Create plane geometry - PlaneGeometry is centered by default
    // To have it start at origin [0, 0] and extend to [width, depth],
    // we position it at [width/2, depth/2]
    const geometry = new THREE.PlaneGeometry(drawerWidthMM, drawerDepthMM);

    // Create material with dark grey appearance
    const material = new THREE.MeshStandardMaterial({
      color: '#e9e9e9', // Dark grey
      opacity: 0.8,
      transparent: true,
      side: THREE.DoubleSide,
      emissive: '#1f2937',
      emissiveIntensity: 0.1,
    });

    // Position the plane at the same origin as the grid (grid starts at 0,0)
    // Since PlaneGeometry is centered, positioning at [width/2, depth/2] makes it
    // extend from [0, 0] to [width, depth]
    // Position below overlay colors (y=0.15) and grid lines (y=0.1) for correct render order
    const position: [number, number, number] = [
      drawerWidthMM / 2, // Center X so plane extends from 0 to width
      -0.25, // Below overlay colors (0.15) and grid lines (0.1) for correct render order
      drawerDepthMM / 2, // Center Z so plane extends from 0 to depth
    ];

    return {
      geometry,
      material,
      position,
      drawerWidthMM,
      drawerDepthMM,
      gridSize,
      maxPrintableGrid,
    };
  }, [
    scene.baseplate.baseSizeMm,
    scene.baseplate.gridSize,
    scene.baseplate.maxPrintableGrid,
  ]);

  // Debug logging
  useEffect(() => {
    if (planeData) {
      console.log('=== Base Plane Debug Info ===');
      console.log('Base Plane Size (mm):', {
        width: planeData.drawerWidthMM,
        depth: planeData.drawerDepthMM,
      });
      console.log('Grid Size (grid units):', {
        width: planeData.gridSize[0],
        depth: planeData.gridSize[1],
      });
      console.log('Grid Size (mm):', {
        width: planeData.gridSize[0] * GRID_UNIT_MM,
        depth: planeData.gridSize[1] * GRID_UNIT_MM,
      });
      console.log('Max Printable Grid (grid units):', {
        width: planeData.maxPrintableGrid[0],
        depth: planeData.maxPrintableGrid[1],
      });
      console.log('Base Plane Position:', planeData.position);
      console.log('Base Plane Extents:', {
        minX: 0,
        maxX: planeData.drawerWidthMM,
        minZ: 0,
        maxZ: planeData.drawerDepthMM,
      });
      console.log('Grid Extents:', {
        minX: 0,
        maxX: planeData.gridSize[0] * GRID_UNIT_MM,
        minZ: 0,
        maxZ: planeData.gridSize[1] * GRID_UNIT_MM,
      });
      console.log('===========================');
    }
  }, [planeData]);

  if (!planeData) {
    return null;
  }

  return (
    <mesh
      geometry={planeData.geometry}
      material={planeData.material}
      position={planeData.position}
      rotation={[-Math.PI / 2, 0, 0]} // Rotate to be horizontal
    >
      {/* Add wireframe edges for better visibility */}
      <lineSegments>
        <edgesGeometry args={[planeData.geometry]} />
        <lineBasicMaterial color="#94a3b8" opacity={0.4} transparent />
      </lineSegments>
    </mesh>
  );
}
